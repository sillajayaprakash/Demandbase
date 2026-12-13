process.env.JWT_SECRET = 'test_jwt_secret_for_marketpulse_step10';
process.env.JWT_EXPIRES_IN = '1h';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');

const users = [];
const companies = [];
const activities = [];

const { User, Company, Activity } = require('../src/models');
const authService = require('../src/services/authService');
const intentScoringService = require('../src/services/intentScoringService');
const app = require('../src/app');

function makeId(n) {
  return new mongoose.Types.ObjectId(String(n).padStart(24, '0'));
}

const adminUser = { _id: makeId(1), name: 'Admin', email: 'admin@test.com', role: 'Admin', active: true };
const rep1User = { _id: makeId(3), name: 'Rep 1', email: 'rep1@test.com', role: 'Sales Representative', active: true };
const rep2User = { _id: makeId(4), name: 'Rep 2', email: 'rep2@test.com', role: 'Sales Representative', active: true };
const marketingUser = { _id: makeId(5), name: 'Marketing', email: 'mkt@test.com', role: 'Marketing Manager', active: true };
users.push(adminUser, rep1User, rep2User, marketingUser);

const company1 = {
  _id: makeId(101),
  name: 'GemCorp',
  industry: 'Jewellery',
  location: 'Mumbai',
  assignedTo: rep1User._id,
  intentScore: 0,
  intentCategory: 'Low',
};
const company2 = {
  _id: makeId(102),
  name: 'GoldMart',
  industry: 'Retail',
  location: 'Delhi',
  assignedTo: rep2User._id,
  intentScore: 0,
  intentCategory: 'Low',
};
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
    lean: async () => found,
    populate: async () => found,
    then: (resolve, reject) => Promise.resolve(found).then(resolve, reject),
  };
};

Company.findByIdAndUpdate = async (id, update) => {
  const found = companies.find((c) => c._id.toString() === id.toString()) || null;
  if (!found) return null;
  Object.assign(found, update);
  return found;
};

Activity.findOne = async (query) => {
  if (query.idempotencyKey) {
    return activities.find((a) => a.idempotencyKey === query.idempotencyKey) || null;
  }
  return null;
};

Activity.create = async (data) => {
  if (data.idempotencyKey && activities.some((a) => a.idempotencyKey === data.idempotencyKey)) {
    const err = new Error('Duplicate');
    err.code = 11000;
    throw err;
  }
  const doc = { _id: new mongoose.Types.ObjectId(), ...data };
  activities.push(doc);
  return doc;
};

Activity.find = (filter = {}) => {
  const matched = activities.filter((a) => {
    if (filter.companyId && String(a.companyId) !== String(filter.companyId)) return false;
    return true;
  });
  return {
    sort() {
      return this;
    },
    lean: async () => matched,
    then: (resolve, reject) => Promise.resolve(matched).then(resolve, reject),
  };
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

test('1. Scoring weights for each eligible activity type', () => {
  assert.equal(intentScoringService.getActivityWeight({ eventType: 'page_view', page: '/demo' }), 5);
  assert.equal(intentScoringService.getActivityWeight({ eventType: 'page_view', page: '/demo/product' }), 10);
  assert.equal(intentScoringService.getActivityWeight({ eventType: 'pricing_view', page: '/demo/pricing' }), 20);
  assert.equal(intentScoringService.getActivityWeight({ eventType: 'brochure_download', page: '/demo' }), 15);
  assert.equal(intentScoringService.getActivityWeight({ eventType: 'enquiry', page: '/demo/contact' }), 30);
  assert.equal(intentScoringService.getActivityWeight({ eventType: 'repeat_visit', page: '/demo' }), 10);
});

test('2. Unknown events and unknown pages do not contribute points', () => {
  assert.equal(intentScoringService.getActivityWeight({ eventType: 'page_view', page: '/demo/about' }), 0);
  assert.equal(intentScoringService.getActivityWeight({ eventType: 'page_view', page: '/unknown' }), 0);
  assert.equal(intentScoringService.getActivityWeight({ eventType: 'unknown_event', page: '/demo' }), 0);
  assert.equal(intentScoringService.getActivityWeight(null), 0);
});

test('3. Category boundaries: Low (0-39), Medium (40-69), High (70-100)', () => {
  assert.equal(intentScoringService.getIntentCategory(0), 'Low');
  assert.equal(intentScoringService.getIntentCategory(39), 'Low');
  assert.equal(intentScoringService.getIntentCategory(40), 'Medium');
  assert.equal(intentScoringService.getIntentCategory(69), 'Medium');
  assert.equal(intentScoringService.getIntentCategory(70), 'High');
  assert.equal(intentScoringService.getIntentCategory(100), 'High');
});

test('4. Score calculation, deduplication, and normalization cap at 100', () => {
  const sample = [
    { _id: makeId(201), eventType: 'page_view', page: '/demo', idempotencyKey: 'k1' }, // +5
    { _id: makeId(202), eventType: 'page_view', page: '/demo', idempotencyKey: 'k1' }, // duplicate key -> 0
    { _id: makeId(203), eventType: 'page_view', page: '/demo/product' }, // +10
    { _id: makeId(204), eventType: 'pricing_view', page: '/demo/pricing' }, // +20
    { _id: makeId(205), eventType: 'brochure_download', page: '/demo' }, // +15
    { _id: makeId(206), eventType: 'enquiry', page: '/demo/contact' }, // +30
    { _id: makeId(207), eventType: 'repeat_visit', page: '/demo' }, // +10
    { _id: makeId(208), eventType: 'enquiry', page: '/demo/contact' }, // +30 (raw = 120)
  ];

  const result = intentScoringService.calculateIntentFromActivities(sample);
  assert.equal(result.rawScore, 120);
  assert.equal(result.intentScore, 100);
  assert.equal(result.intentCategory, 'High');
  assert.equal(result.eligibleActivityCount, 7);
});

test('5. Company score updates after valid activity and ignores duplicate tracking', async () => {
  activities.length = 0;
  company1.intentScore = 0;
  company1.intentCategory = 'Low';

  const res1 = await request('POST', '/api/activities/track', {
    companyId: company1._id.toString(),
    visitorId: 'v1',
    sessionId: 's1',
    eventType: 'pricing_view',
    page: '/demo/pricing',
    idempotencyKey: 'dup-test-1',
  });
  assert.equal(res1.status, 201);
  assert.equal(company1.intentScore, 20);
  assert.equal(company1.intentCategory, 'Low');

  // Duplicate event should not increase score
  const resDup = await request('POST', '/api/activities/track', {
    companyId: company1._id.toString(),
    visitorId: 'v1',
    sessionId: 's1',
    eventType: 'pricing_view',
    page: '/demo/pricing',
    idempotencyKey: 'dup-test-1',
  });
  assert.equal(resDup.status, 200);
  assert.equal(company1.intentScore, 20);

  // Add enquiry (+30) -> total 50 (Medium)
  const res2 = await request('POST', '/api/activities/track', {
    companyId: company1._id.toString(),
    visitorId: 'v1',
    sessionId: 's1',
    eventType: 'enquiry',
    page: '/demo/contact',
  });
  assert.equal(res2.status, 201);
  assert.equal(company1.intentScore, 50);
  assert.equal(company1.intentCategory, 'Medium');
});

test('6. Access permissions for GET /api/companies/:id/intent', async () => {
  const unauth = await request('GET', `/api/companies/${company1._id}/intent`);
  assert.equal(unauth.status, 401);

  const rep2Token = authService.signToken(rep2User);
  const rep2Res = await request('GET', `/api/companies/${company1._id}/intent`, null, rep2Token);
  assert.equal(rep2Res.status, 403);

  const rep1Token = authService.signToken(rep1User);
  const rep1Res = await request('GET', `/api/companies/${company1._id}/intent`, null, rep1Token);
  assert.equal(rep1Res.status, 200);
  assert.equal(rep1Res.json.data.intent.intentScore, 50);
  assert.equal(rep1Res.json.data.intent.intentCategory, 'Medium');
  assert.ok(Array.isArray(rep1Res.json.data.intent.breakdown));

  const mktToken = authService.signToken(marketingUser);
  const mktRes = await request('GET', `/api/companies/${company1._id}/intent`, null, mktToken);
  assert.equal(mktRes.status, 200);

  const adminToken = authService.signToken(adminUser);
  const adminRes = await request('GET', `/api/companies/${company1._id}/intent`, null, adminToken);
  assert.equal(adminRes.status, 200);
});
