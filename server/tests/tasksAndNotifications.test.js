process.env.JWT_SECRET = 'test_jwt_secret_for_marketpulse_step12';
process.env.JWT_EXPIRES_IN = '1h';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');

const users = [];
const tasks = [];
const notifications = [];

const { User, Task, Notification, Company, Lead } = require('../src/models');
const authService = require('../src/services/authService');
const notificationService = require('../src/services/notificationService');
const app = require('../src/app');

function makeId(n) {
  return new mongoose.Types.ObjectId(String(n).padStart(24, '0'));
}

const adminUser = { _id: makeId(1), name: 'Admin', email: 'admin@test.com', role: 'Admin', active: true };
const managerUser = { _id: makeId(2), name: 'Manager', email: 'mgr@test.com', role: 'Sales Manager', active: true };
const rep1User = { _id: makeId(3), name: 'Rep 1', email: 'rep1@test.com', role: 'Sales Representative', active: true };
const rep2User = { _id: makeId(4), name: 'Rep 2', email: 'rep2@test.com', role: 'Sales Representative', active: true };
const marketingUser = { _id: makeId(5), name: 'Marketing', email: 'mkt@test.com', role: 'Marketing Manager', active: true };
users.push(adminUser, managerUser, rep1User, rep2User, marketingUser);

const companies = [
  { _id: makeId(101), name: 'Rep1Co', assignedTo: rep1User._id },
  { _id: makeId(102), name: 'Rep2Co', assignedTo: rep2User._id },
];
const leads = [
  { _id: makeId(201), companyId: makeId(101), assignedTo: rep1User._id, status: 'New' },
  { _id: makeId(202), companyId: makeId(102), assignedTo: rep2User._id, status: 'New' },
];

Company.findById = async (id) => companies.find((c) => c._id.toString() === id.toString()) || null;
Lead.findById = async (id) => leads.find((l) => l._id.toString() === id.toString()) || null;

User.findById = (id) => {
  const found = users.find((u) => u._id.toString() === id.toString()) || null;
  return {
    select: async () => found,
    then: (resolve, reject) => Promise.resolve(found).then(resolve, reject),
  };
};

Task.updateMany = async (filter, update) => {
  const now = filter.dueDate?.$lt || new Date();
  for (const t of tasks) {
    if (filter.status?.$in?.includes(t.status) && new Date(t.dueDate) < now) {
      t.status = update.$set.status;
    }
  }
};

Task.create = async (data) => {
  const doc = { _id: new mongoose.Types.ObjectId(), ...data, createdAt: new Date() };
  tasks.push(doc);
  return doc;
};

Task.find = (filter = {}) => {
  const matched = tasks.filter((t) => {
    if (filter.assignedTo && String(t.assignedTo) !== String(filter.assignedTo)) return false;
    if (filter.status && t.status !== filter.status) return false;
    return true;
  });
  return {
    populate() {
      return this;
    },
    sort() {
      return this;
    },
    skip() {
      return this;
    },
    limit() {
      return this;
    },
    then: (resolve, reject) => Promise.resolve(matched).then(resolve, reject),
  };
};

Task.countDocuments = async (filter = {}) => {
  const res = await Task.find(filter);
  return res.length;
};

Task.findById = (id) => {
  const found = tasks.find((t) => t._id.toString() === id.toString()) || null;
  return {
    populate() {
      return this;
    },
    then: (resolve, reject) => Promise.resolve(found).then(resolve, reject),
  };
};

Task.findByIdAndUpdate = (id, updates) => {
  const found = tasks.find((t) => t._id.toString() === id.toString()) || null;
  if (found) Object.assign(found, updates);
  return {
    populate() {
      return this;
    },
    then: (resolve, reject) => Promise.resolve(found).then(resolve, reject),
  };
};

Task.findByIdAndDelete = async (id) => {
  const idx = tasks.findIndex((t) => t._id.toString() === id.toString());
  if (idx === -1) return null;
  return tasks.splice(idx, 1)[0];
};

Notification.findOne = async (filter) => {
  return (
    notifications.find(
      (n) =>
        String(n.recipientId) === String(filter.recipientId) &&
        n.type === filter.type &&
        String(n.relatedEntityId) === String(filter.relatedEntityId) &&
        n.readAt === null
    ) || null
  );
};

Notification.create = async (data) => {
  const doc = {
    _id: new mongoose.Types.ObjectId(),
    ...data,
    readAt: null,
    createdAt: new Date(),
    async save() {
      return this;
    },
  };
  notifications.push(doc);
  return doc;
};

Notification.find = (filter = {}) => {
  const matched = notifications.filter((n) => {
    if (filter.recipientId && String(n.recipientId) !== String(filter.recipientId)) return false;
    if (filter.readAt === null && n.readAt !== null) return false;
    return true;
  });
  return {
    sort() {
      return this;
    },
    skip() {
      return this;
    },
    limit() {
      return this;
    },
    then: (resolve, reject) => Promise.resolve(matched).then(resolve, reject),
  };
};

Notification.countDocuments = async (filter = {}) => {
  const res = await Notification.find(filter);
  return res.length;
};

Notification.findById = async (id) => {
  return notifications.find((n) => n._id.toString() === id.toString()) || null;
};

Notification.updateMany = async (filter, update) => {
  for (const n of notifications) {
    if (String(n.recipientId) === String(filter.recipientId) && n.readAt === null) {
      n.readAt = update.$set.readAt;
    }
  }
};

let server;
let baseUrl;

test.before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

async function request(method, path, body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, json };
}

test('1. Task CRUD, overdue detection, and RBAC restrictions', async () => {
  const rep1Token = authService.signToken(rep1User);
  const rep2Token = authService.signToken(rep2User);
  const mktToken = authService.signToken(marketingUser);
  const adminToken = authService.signToken(adminUser);

  // Marketing Manager cannot create tasks
  const mktCreate = await request(
    'POST',
    '/api/tasks',
    { title: 'Follow up', dueDate: '2026-12-20' },
    mktToken
  );
  assert.equal(mktCreate.status, 403);

  // Rep1 cannot assign task to Rep2
  const repAssignOther = await request(
    'POST',
    '/api/tasks',
    { title: 'Follow up', assignedTo: rep2User._id.toString(), dueDate: '2026-12-20' },
    rep1Token
  );
  assert.equal(repAssignOther.status, 403);

  // Past due date automatically becomes Overdue
  const pastTask = await request(
    'POST',
    '/api/tasks',
    { title: 'Past due call', dueDate: '2020-01-01' },
    rep1Token
  );
  assert.equal(pastTask.status, 201);
  assert.equal(pastTask.json.data.task.status, 'Overdue');
  const taskId = pastTask.json.data.task._id;

  // Rep2 cannot view Rep1 task
  const rep2Get = await request('GET', `/api/tasks/${taskId}`, null, rep2Token);
  assert.equal(rep2Get.status, 403);

  // Rep1 can complete their task
  const rep1Complete = await request('PUT', `/api/tasks/${taskId}`, { status: 'Completed' }, rep1Token);
  assert.equal(rep1Complete.status, 200);
  assert.equal(rep1Complete.json.data.task.status, 'Completed');

  // Admin can delete task
  const adminDel = await request('DELETE', `/api/tasks/${taskId}`, null, adminToken);
  assert.equal(adminDel.status, 200);
});

test('2. Notifications ownership, unread count, mark-as-read, and duplicate prevention', async () => {
  const rep1Token = authService.signToken(rep1User);
  const rep2Token = authService.signToken(rep2User);
  const entityId = makeId(501);

  const first = await notificationService.createNotification({
    recipientId: rep1User._id,
    type: 'high_intent_company',
    title: 'High Intent',
    message: 'GemCorp hit 80',
    relatedEntityType: 'Company',
    relatedEntityId: entityId,
  });
  assert.equal(first.duplicate, false);

  // Duplicate unread notification prevented
  const dup = await notificationService.createNotification({
    recipientId: rep1User._id,
    type: 'high_intent_company',
    title: 'High Intent',
    message: 'GemCorp hit 80',
    relatedEntityType: 'Company',
    relatedEntityId: entityId,
  });
  assert.equal(dup.duplicate, true);

  const listRep1 = await request('GET', '/api/notifications', null, rep1Token);
  assert.equal(listRep1.status, 200);
  assert.equal(listRep1.json.data.unreadCount, 1);
  const notifId = listRep1.json.data.notifications[0]._id;

  // Rep2 cannot mark Rep1's notification as read
  const rep2Read = await request('PATCH', `/api/notifications/${notifId}/read`, null, rep2Token);
  assert.equal(rep2Read.status, 403);

  // Rep1 marks as read
  const rep1Read = await request('PATCH', `/api/notifications/${notifId}/read`, null, rep1Token);
  assert.equal(rep1Read.status, 200);
  assert.ok(rep1Read.json.data.notification.readAt);

  const afterRead = await request('GET', '/api/notifications', null, rep1Token);
  assert.equal(afterRead.json.data.unreadCount, 0);
});

test('3. Completed task within 24h does not notify, Pending task within 24h does notify', async () => {
  notifications.length = 0;
  const rep1Token = authService.signToken(rep1User);
  const soonDate = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();

  const completedRes = await request(
    'POST',
    '/api/tasks',
    { title: 'Already done', dueDate: soonDate, status: 'Completed' },
    rep1Token
  );
  assert.equal(completedRes.status, 201);
  assert.equal(notifications.filter((n) => n.type === 'task_due_soon').length, 0);

  const pendingRes = await request(
    'POST',
    '/api/tasks',
    { title: 'Call soon', dueDate: soonDate, status: 'Pending' },
    rep1Token
  );
  assert.equal(pendingRes.status, 201);
  assert.equal(notifications.filter((n) => n.type === 'task_due_soon').length, 1);
});

test('4. Sales Rep company/lead linking restrictions and Admin/Manager permissions', async () => {
  const rep1Token = authService.signToken(rep1User);
  const adminToken = authService.signToken(adminUser);
  const mgrToken = authService.signToken(managerUser);
  const futureDate = '2027-01-01';

  // Rep1 cannot link to Rep2's company
  const badCo = await request(
    'POST',
    '/api/tasks',
    { title: 'T1', dueDate: futureDate, companyId: makeId(102).toString() },
    rep1Token
  );
  assert.equal(badCo.status, 403);

  // Rep1 cannot link to Rep2's lead
  const badLead = await request(
    'POST',
    '/api/tasks',
    { title: 'T2', dueDate: futureDate, leadId: makeId(202).toString() },
    rep1Token
  );
  assert.equal(badLead.status, 403);

  // Rep1 can link to own company and lead
  const good = await request(
    'POST',
    '/api/tasks',
    { title: 'T3', dueDate: futureDate, companyId: makeId(101).toString(), leadId: makeId(201).toString() },
    rep1Token
  );
  assert.equal(good.status, 201);

  // Mismatched company and lead rejected (400)
  const mismatch = await request(
    'POST',
    '/api/tasks',
    { title: 'T4', dueDate: futureDate, companyId: makeId(101).toString(), leadId: makeId(202).toString() },
    adminToken
  );
  assert.equal(mismatch.status, 400);

  // Admin and Sales Manager can link any matching company/lead
  const mgrGood = await request(
    'POST',
    '/api/tasks',
    { title: 'T5', dueDate: futureDate, companyId: makeId(102).toString(), leadId: makeId(202).toString(), assignedTo: rep2User._id.toString() },
    mgrToken
  );
  assert.equal(mgrGood.status, 201);
});
