process.env.JWT_SECRET = 'test_jwt_secret_for_marketpulse_step08';
process.env.JWT_EXPIRES_IN = '1h';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');

const users = [];
const companies = [];
const contacts = [];
const leads = [];

const { User, Company, Contact, Lead } = require('../src/models');
const authService = require('../src/services/authService');
const app = require('../src/app');

function makeId(n) {
  return new mongoose.Types.ObjectId(String(n).padStart(24, '0'));
}

const adminUser = { _id: makeId(1), name: 'Admin', email: 'admin@test.com', role: 'Admin', active: true };
const managerUser = { _id: makeId(2), name: 'Manager', email: 'mgr@test.com', role: 'Sales Manager', active: true };
const rep1User = { _id: makeId(3), name: 'Rep 1', email: 'rep1@test.com', role: 'Sales Representative', active: true };
const rep2User = { _id: makeId(4), name: 'Rep 2', email: 'rep2@test.com', role: 'Sales Representative', active: true };
const marketingUser = { _id: makeId(5), name: 'Marketing', email: 'mkt@test.com', role: 'Marketing Manager', active: true };
const inactiveUser = { _id: makeId(6), name: 'Inactive', email: 'inact@test.com', role: 'Sales Representative', active: false };
users.push(adminUser, managerUser, rep1User, rep2User, marketingUser, inactiveUser);

const company1 = { _id: makeId(101), name: 'GemCorp', industry: 'Jewellery', location: 'Mumbai', assignedTo: rep1User._id };
const company2 = { _id: makeId(102), name: 'GoldMart', industry: 'Retail', location: 'Delhi', assignedTo: rep2User._id };
companies.push(company1, company2);

User.findById = (id) => {
  const found = users.find((u) => u._id.toString() === id.toString()) || null;
  return {
    select: async () => found,
    then: (resolve, reject) => Promise.resolve(found).then(resolve, reject),
  };
};

Company.findById = (id) => {
  const found = companies.find((c) => c._id.toString() === id.toString()) || null;
  return {
    populate: async () => found,
    then: (resolve, reject) => Promise.resolve(found).then(resolve, reject),
  };
};

Company.find = (filter = {}) => {
  const list = companies.filter((c) => !filter.assignedTo || c.assignedTo?.toString() === filter.assignedTo.toString());
  return {
    select: async () => list.map((c) => ({ _id: c._id })),
  };
};

function populateContact(doc) {
  if (!doc) return null;
  const copy = { ...doc };
  const comp = companies.find((c) => c._id.toString() === copy.companyId?.toString());
  if (comp) copy.companyId = comp;
  return copy;
}

Contact.find = (filter = {}) => {
  let list = contacts
    .filter((ct) => {
      if (filter.companyId?.$in) {
        return filter.companyId.$in.some((id) => id.toString() === ct.companyId?.toString());
      }
      if (filter.companyId && ct.companyId?.toString() !== filter.companyId.toString()) return false;
      return true;
    })
    .map(populateContact);
  const chain = {
    populate: () => chain,
    sort: () => chain,
    skip: (n) => {
      list = list.slice(n);
      return chain;
    },
    limit: async (n) => list.slice(0, n),
  };
  return chain;
};

Contact.countDocuments = async () => contacts.length;
Contact.findById = (id) => {
  const found = contacts.find((c) => c._id.toString() === id.toString()) || null;
  return {
    populate: async () => populateContact(found),
    then: (resolve, reject) => Promise.resolve(found).then(resolve, reject),
  };
};
Contact.create = async (doc) => {
  const created = { _id: new mongoose.Types.ObjectId(), ...doc, createdAt: new Date(), updatedAt: new Date() };
  contacts.push(created);
  return created;
};
Contact.findByIdAndUpdate = (id, update) => {
  const idx = contacts.findIndex((c) => c._id.toString() === id.toString());
  if (idx === -1) return { populate: async () => null };
  contacts[idx] = { ...contacts[idx], ...update, updatedAt: new Date() };
  return { populate: async () => populateContact(contacts[idx]) };
};
Contact.findByIdAndDelete = async (id) => {
  const idx = contacts.findIndex((c) => c._id.toString() === id.toString());
  if (idx !== -1) contacts.splice(idx, 1);
};

function populateLead(doc) {
  if (!doc) return null;
  const copy = { ...doc };
  const comp = companies.find((c) => c._id.toString() === copy.companyId?.toString());
  if (comp) copy.companyId = comp;
  const ct = contacts.find((c) => c._id.toString() === copy.contactId?.toString());
  if (ct) copy.contactId = ct;
  const u = users.find((x) => x._id.toString() === copy.assignedTo?.toString());
  if (u) copy.assignedTo = { _id: u._id, name: u.name, email: u.email, role: u.role };
  return copy;
}

Lead.find = (filter = {}) => {
  let list = leads
    .filter((l) => {
      if (filter.assignedTo && l.assignedTo?.toString() !== filter.assignedTo.toString()) return false;
      if (filter.status && l.status !== filter.status) return false;
      if (filter.companyId && l.companyId?.toString() !== filter.companyId.toString()) return false;
      return true;
    })
    .map(populateLead);
  const chain = {
    populate: () => chain,
    sort: () => chain,
    skip: (n) => {
      list = list.slice(n);
      return chain;
    },
    limit: async (n) => list.slice(0, n),
  };
  return chain;
};

Lead.countDocuments = async (filter = {}) =>
  leads.filter((l) => {
    if (filter.assignedTo && l.assignedTo?.toString() !== filter.assignedTo.toString()) return false;
    if (filter.status && l.status !== filter.status) return false;
    return true;
  }).length;

Lead.findById = (id) => {
  const found = leads.find((l) => l._id.toString() === id.toString()) || null;
  let populated = false;
  const chain = {
    populate: () => {
      populated = true;
      return chain;
    },
    then: (resolve, reject) =>
      Promise.resolve(populated ? populateLead(found) : found).then(resolve, reject),
  };
  return chain;
};
Lead.create = async (doc) => {
  const created = {
    _id: new mongoose.Types.ObjectId(),
    status: 'New',
    value: 0,
    ...doc,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  leads.push(created);
  return created;
};
Lead.findByIdAndUpdate = (id, update) => {
  const idx = leads.findIndex((l) => l._id.toString() === id.toString());
  if (idx === -1) {
    const chain = { populate: () => chain, then: (r) => Promise.resolve(null).then(r) };
    return chain;
  }
  leads[idx] = { ...leads[idx], ...update, updatedAt: new Date() };
  const chain = {
    populate: () => chain,
    then: (r) => Promise.resolve(populateLead(leads[idx])).then(r),
  };
  return chain;
};
Lead.findByIdAndDelete = async (id) => {
  const idx = leads.findIndex((l) => l._id.toString() === id.toString());
  if (idx !== -1) leads.splice(idx, 1);
};

function request(server, method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const req = http.request(
      { hostname: '127.0.0.1', port: addr.port, path, method, headers },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          resolve({ status: res.statusCode, body: data ? JSON.parse(data) : null });
        });
      }
    );
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

let server;
let adminToken;
let rep1Token;
let rep2Token;
let marketingToken;
let contact1Id;
let contact2Id;
let lead1Id;

test.before(() => {
  server = app.listen(0);
  adminToken = authService.signToken(adminUser);
  rep1Token = authService.signToken(rep1User);
  rep2Token = authService.signToken(rep2User);
  marketingToken = authService.signToken(marketingUser);
});

test.after(() => {
  server.close();
});

test('1. Unauthenticated requests to /api/contacts and /api/leads return 401', async () => {
  const cRes = await request(server, 'GET', '/api/contacts');
  assert.equal(cRes.status, 401);
  const lRes = await request(server, 'GET', '/api/leads');
  assert.equal(lRes.status, 401);
});

test('2. Contact CRUD and missing/invalid company reference rejection', async () => {
  const missingComp = await request(
    server,
    'POST',
    '/api/contacts',
    { firstName: 'Jane', lastName: 'Doe', companyId: makeId(999).toString() },
    adminToken
  );
  assert.equal(missingComp.status, 404);

  const createRes = await request(
    server,
    'POST',
    '/api/contacts',
    { firstName: 'Jane', lastName: 'Doe', email: 'jane@gemcorp.com', companyId: company1._id.toString() },
    rep1Token
  );
  assert.equal(createRes.status, 201);
  contact1Id = createRes.body.data.contact._id;

  const c2Res = await request(
    server,
    'POST',
    '/api/contacts',
    { firstName: 'Bob', lastName: 'Smith', companyId: company2._id.toString() },
    adminToken
  );
  assert.equal(c2Res.status, 201);
  contact2Id = c2Res.body.data.contact._id;
});

test('3. Lead creation rejects mismatched company/contact, invalid assignee, invalid status, and negative value', async () => {
  const mismatch = await request(
    server,
    'POST',
    '/api/leads',
    { title: 'Mismatch Lead', companyId: company1._id.toString(), contactId: contact2Id },
    adminToken
  );
  assert.equal(mismatch.status, 400);

  const inactiveAssignee = await request(
    server,
    'POST',
    '/api/leads',
    { title: 'Inactive Assignee', companyId: company1._id.toString(), assignedTo: inactiveUser._id.toString() },
    adminToken
  );
  assert.equal(inactiveAssignee.status, 400);

  const badStatus = await request(
    server,
    'POST',
    '/api/leads',
    { title: 'Bad Status', companyId: company1._id.toString(), status: 'InvalidStatus' },
    adminToken
  );
  assert.equal(badStatus.status, 400);

  const badValue = await request(
    server,
    'POST',
    '/api/leads',
    { title: 'Neg Value', companyId: company1._id.toString(), value: -50 },
    adminToken
  );
  assert.equal(badValue.status, 400);
});

test('4. Lead CRUD, status patch, and Sales Rep isolation / assignment restrictions', async () => {
  const createRes = await request(
    server,
    'POST',
    '/api/leads',
    {
      title: 'Enterprise ERP Deal',
      companyId: company1._id.toString(),
      contactId: contact1Id,
      value: 50000,
      status: 'New',
    },
    rep1Token
  );
  assert.equal(createRes.status, 201);
  lead1Id = createRes.body.data.lead._id;

  const rep2List = await request(server, 'GET', '/api/leads', null, rep2Token);
  assert.equal(rep2List.status, 200);
  assert.equal(rep2List.body.data.leads.length, 0);

  const rep2Detail = await request(server, 'GET', `/api/leads/${lead1Id}`, null, rep2Token);
  assert.equal(rep2Detail.status, 403);

  const reassignAttempt = await request(
    server,
    'PUT',
    `/api/leads/${lead1Id}`,
    { assignedTo: rep2User._id.toString() },
    rep1Token
  );
  assert.equal(reassignAttempt.status, 403);

  const statusPatch = await request(
    server,
    'PATCH',
    `/api/leads/${lead1Id}/status`,
    { status: 'Qualified' },
    rep1Token
  );
  assert.equal(statusPatch.status, 200);
  assert.equal(statusPatch.body.data.lead.status, 'Qualified');
});

test('5. Marketing Manager has read-only access to contacts and leads', async () => {
  const listLeads = await request(server, 'GET', '/api/leads', null, marketingToken);
  assert.equal(listLeads.status, 200);

  const createLead = await request(
    server,
    'POST',
    '/api/leads',
    { title: 'Blocked', companyId: company1._id.toString() },
    marketingToken
  );
  assert.equal(createLead.status, 403);

  const createContact = await request(
    server,
    'POST',
    '/api/contacts',
    { firstName: 'Blocked', lastName: 'User', companyId: company1._id.toString() },
    marketingToken
  );
  assert.equal(createContact.status, 403);
});
