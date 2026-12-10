process.env.JWT_SECRET = 'test_jwt_secret_for_marketpulse_step09';
process.env.JWT_EXPIRES_IN = '1h';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');

const users = [];
const companies = [];
const activities = [];

const { User, Company, Activity } = require('../src/models');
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
users.push(adminUser, managerUser, rep1User, rep2User, marketingUser);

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

function populateActivity(doc) {
  if (!doc) return null;
  const copy = { ...doc };
  if (copy.companyId) {
    const comp = companies.find((c) => c._id.toString() === copy.companyId.toString());
    if (comp) copy.companyId = comp;
  }
  return copy;
}

Activity.findOne = async (query) => {
  if (query.idempotencyKey) {
    return activities.find((a) => a.idempotencyKey === query.idempotencyKey) || null;
  }
  return null;
};

Activity.create = async (doc) => {
  const created = {
    _id: new mongoose.Types.ObjectId(),
    ...doc,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  activities.push(created);
  return created;
};

Activity.find = (filter = {}) => {
  let list = activities
    .filter((a) => {
      if (filter.companyId?.$in) {
        return filter.companyId.$in.some((id) => id.toString() === a.companyId?.toString());
      }
      if (filter.companyId && a.companyId?.toString() !== filter.companyId.toString()) return false;
      if (filter.eventType && a.eventType !== filter.eventType) return false;
      return true;
    })
    .map(populateActivity);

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

Activity.countDocuments = async (filter = {}) =>
  activities.filter((a) => {
    if (filter.companyId?.$in) {
      return filter.companyId.$in.some((id) => id.toString() === a.companyId?.toString());
    }
    if (filter.companyId && a.companyId?.toString() !== filter.companyId.toString()) return false;
    if (filter.eventType && a.eventType !== filter.eventType) return false;
    return true;
  }).length;

Activity.findById = (id) => {
  const found = activities.find((a) => a._id.toString() === id.toString()) || null;
  return {
    populate: async () => populateActivity(found),
    then: (resolve, reject) => Promise.resolve(found).then(resolve, reject),
  };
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
let activity1Id;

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

test('1. Public tracking rejects invalid eventType, missing visitorId/sessionId, invalid companyId, and nonexistent company', async () => {
  const badEvent = await request(server, 'POST', '/api/activities/track', {
    visitorId: 'vis_1',
    sessionId: 'ses_1',
    eventType: 'unknown_event',
    page: '/demo',
  });
  assert.equal(badEvent.status, 400);

  const missingVisitor = await request(server, 'POST', '/api/activities/track', {
    sessionId: 'ses_1',
    eventType: 'page_view',
    page: '/demo',
  });
  assert.equal(missingVisitor.status, 400);

  const badCompanyId = await request(server, 'POST', '/api/activities/track', {
    visitorId: 'vis_1',
    sessionId: 'ses_1',
    eventType: 'page_view',
    page: '/demo',
    companyId: 'not-an-object-id',
  });
  assert.equal(badCompanyId.status, 400);

  const missingCompany = await request(server, 'POST', '/api/activities/track', {
    visitorId: 'vis_1',
    sessionId: 'ses_1',
    eventType: 'page_view',
    page: '/demo',
    companyId: makeId(999).toString(),
  });
  assert.equal(missingCompany.status, 404);
});

test('2. Public tracking saves valid event and handles duplicate idempotencyKey safely', async () => {
  const res1 = await request(server, 'POST', '/api/activities/track', {
    companyId: company1._id.toString(),
    visitorId: 'vis_1',
    sessionId: 'ses_1',
    eventType: 'pricing_view',
    page: '/demo/pricing',
    idempotencyKey: 'idem_pricing_1',
  });
  assert.equal(res1.status, 201);
  assert.equal(res1.body.data.duplicate, false);
  activity1Id = res1.body.data.activity._id;

  const res2 = await request(server, 'POST', '/api/activities/track', {
    companyId: company1._id.toString(),
    visitorId: 'vis_1',
    sessionId: 'ses_1',
    eventType: 'pricing_view',
    page: '/demo/pricing',
    idempotencyKey: 'idem_pricing_1',
  });
  assert.equal(res2.status, 200);
  assert.equal(res2.body.data.duplicate, true);
});

test('3. Activity history requires authentication', async () => {
  const res = await request(server, 'GET', '/api/activities');
  assert.equal(res.status, 401);
});

test('4. Role-based visibility: Rep2 cannot see Rep1 company activity, Admin and Marketing Manager can', async () => {
  const rep2List = await request(server, 'GET', '/api/activities', null, rep2Token);
  assert.equal(rep2List.status, 200);
  assert.equal(rep2List.body.data.activities.length, 0);

  const rep2Detail = await request(server, 'GET', `/api/activities/${activity1Id}`, null, rep2Token);
  assert.equal(rep2Detail.status, 403);

  const rep1List = await request(server, 'GET', '/api/activities', null, rep1Token);
  assert.equal(rep1List.status, 200);
  assert.equal(rep1List.body.data.activities.length, 1);

  const mktList = await request(server, 'GET', '/api/activities?eventType=pricing_view', null, marketingToken);
  assert.equal(mktList.status, 200);
  assert.equal(mktList.body.data.activities.length, 1);

  const adminDetail = await request(server, 'GET', `/api/activities/${activity1Id}`, null, adminToken);
  assert.equal(adminDetail.status, 200);
});

test('5. Repeat visit is deduplicated per session via rv_<sessionId> idempotencyKey', async () => {
  const res1 = await request(server, 'POST', '/api/activities/track', {
    companyId: company1._id.toString(),
    visitorId: 'vis_returning',
    sessionId: 'ses_repeat_1',
    eventType: 'repeat_visit',
    page: '/demo',
    metadata: { returningVisitor: true },
    idempotencyKey: 'rv_ses_repeat_1',
  });
  assert.equal(res1.status, 201);
  assert.equal(res1.body.data.duplicate, false);

  const res2 = await request(server, 'POST', '/api/activities/track', {
    companyId: company1._id.toString(),
    visitorId: 'vis_returning',
    sessionId: 'ses_repeat_1',
    eventType: 'repeat_visit',
    page: '/demo',
    metadata: { returningVisitor: true },
    idempotencyKey: 'rv_ses_repeat_1',
  });
  assert.equal(res2.status, 200);
  assert.equal(res2.body.data.duplicate, true);
});

test('6. Demo brochure PDF exists and DemoHomePage points to it', () => {
  const pdfPath = path.resolve(__dirname, '../../client/public/aurelia-erp-brochure.pdf');
  assert.equal(fs.existsSync(pdfPath), true);
  const pdfHeader = fs.readFileSync(pdfPath, 'utf8').slice(0, 5);
  assert.equal(pdfHeader, '%PDF-');

  const homePath = path.resolve(__dirname, '../../client/src/demo-website/pages/DemoHomePage.jsx');
  const homeSrc = fs.readFileSync(homePath, 'utf8');
  assert.ok(homeSrc.includes('/aurelia-erp-brochure.pdf'));
});
