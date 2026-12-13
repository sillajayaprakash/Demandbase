process.env.JWT_SECRET = 'test_jwt_secret_for_marketpulse_step11';
process.env.JWT_EXPIRES_IN = '1h';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');

const users = [];
const companies = [];
const campaigns = [];
const campaignAccounts = [];
const contacts = [];
const activities = [];
const leads = [];

const { User, Company, Campaign, CampaignAccount, Contact, Activity, Lead } = require('../src/models');
const authService = require('../src/services/authService');
const app = require('../src/app');

function makeId(n) {
  return new mongoose.Types.ObjectId(String(n).padStart(24, '0'));
}

const adminUser = { _id: makeId(1), name: 'Admin', email: 'admin@test.com', role: 'Admin', active: true };
const managerUser = { _id: makeId(2), name: 'Manager', email: 'mgr@test.com', role: 'Sales Manager', active: true };
const rep1User = { _id: makeId(3), name: 'Rep 1', email: 'rep1@test.com', role: 'Sales Representative', active: true };
const marketingUser = { _id: makeId(5), name: 'Marketing', email: 'mkt@test.com', role: 'Marketing Manager', active: true };
users.push(adminUser, managerUser, rep1User, marketingUser);

const company1 = {
  _id: makeId(101),
  name: 'GemCorp',
  industry: 'Jewellery',
  location: 'India',
  companySize: 'Medium',
  intentScore: 75,
  intentCategory: 'High',
  status: 'Prospect',
  assignedTo: rep1User._id,
};
const company2 = {
  _id: makeId(102),
  name: 'GoldMart',
  industry: 'Jewellery',
  location: 'India',
  companySize: 'Large',
  intentScore: 65,
  intentCategory: 'Medium',
  status: 'Prospect',
  assignedTo: adminUser._id,
};
const company3 = {
  _id: makeId(103),
  name: 'TechSoft',
  industry: 'Software',
  location: 'USA',
  companySize: 'Small',
  intentScore: 30,
  intentCategory: 'Low',
  status: 'Prospect',
  assignedTo: adminUser._id,
};
companies.push(company1, company2, company3);

contacts.push({ _id: makeId(201), companyId: company1._id, name: 'Alice' });
contacts.push({ _id: makeId(202), companyId: company2._id, name: 'Bob' });
activities.push({ _id: makeId(301), companyId: company1._id, eventType: 'enquiry' });
leads.push({ _id: makeId(401), companyId: company1._id, status: 'Converted' });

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
    then: (resolve, reject) => Promise.resolve(found).then(resolve, reject),
  };
};

Company.find = (filter = {}) => {
  let matched = companies.filter((c) => {
    if (filter._id && filter._id.$in) {
      return filter._id.$in.some((id) => String(id) === String(c._id));
    }
    if (filter.industry instanceof RegExp && !filter.industry.test(c.industry || '')) return false;
    if (filter.location instanceof RegExp && !filter.location.test(c.location || '')) return false;
    if (filter.intentScore && filter.intentScore.$gte !== undefined && (c.intentScore || 0) < filter.intentScore.$gte) {
      return false;
    }
    if (filter.companySize instanceof RegExp && !filter.companySize.test(c.companySize || '')) return false;
    if (filter.assignedTo && String(c.assignedTo) !== String(filter.assignedTo)) return false;
    return true;
  });
  return {
    sort() {
      return this;
    },
    then: (resolve, reject) => Promise.resolve(matched).then(resolve, reject),
  };
};

Campaign.create = async (data) => {
  const doc = { _id: new mongoose.Types.ObjectId(), ...data, createdAt: new Date() };
  campaigns.push(doc);
  return doc;
};

Campaign.find = (filter = {}) => {
  let matched = campaigns.filter((c) => {
    if (filter.status && c.status !== filter.status) return false;
    if (filter.$or) {
      const ok = filter.$or.some((cond) => cond.name && cond.name.test(c.name));
      if (!ok) return false;
    }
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

Campaign.countDocuments = async (filter = {}) => {
  const res = await Campaign.find(filter);
  return res.length;
};

Campaign.findById = (id) => {
  const found = campaigns.find((c) => c._id.toString() === id.toString()) || null;
  return {
    populate: async () => found,
    then: (resolve, reject) => Promise.resolve(found).then(resolve, reject),
  };
};

Campaign.findByIdAndUpdate = (id, updates) => {
  const found = campaigns.find((c) => c._id.toString() === id.toString()) || null;
  if (found) Object.assign(found, updates);
  return {
    populate: async () => found,
    then: (resolve, reject) => Promise.resolve(found).then(resolve, reject),
  };
};

Campaign.findByIdAndDelete = async (id) => {
  const idx = campaigns.findIndex((c) => c._id.toString() === id.toString());
  if (idx === -1) return null;
  return campaigns.splice(idx, 1)[0];
};

CampaignAccount.find = (filter = {}) => {
  let matched = campaignAccounts
    .filter((ca) => {
      if (filter.campaignId && String(ca.campaignId) !== String(filter.campaignId)) return false;
      if (filter.companyId && filter.companyId.$in) {
        return filter.companyId.$in.some((id) => String(id) === String(ca.companyId));
      }
      return true;
    })
    .map((ca) => ({
      ...ca,
      companyId: companies.find((c) => String(c._id) === String(ca.companyId)) || ca.companyId,
    }));

  return {
    populate: async () => matched,
    then: (resolve, reject) =>
      Promise.resolve(
        campaignAccounts.filter((ca) => {
          if (filter.campaignId && String(ca.campaignId) !== String(filter.campaignId)) return false;
          if (filter.companyId && filter.companyId.$in) {
            return filter.companyId.$in.some((id) => String(id) === String(ca.companyId));
          }
          return true;
        })
      ).then(resolve, reject),
  };
};

CampaignAccount.insertMany = async (docs) => {
  for (const d of docs) {
    campaignAccounts.push({ _id: new mongoose.Types.ObjectId(), ...d });
  }
  return docs;
};

CampaignAccount.findOneAndDelete = async (filter) => {
  const idx = campaignAccounts.findIndex(
    (ca) => String(ca.campaignId) === String(filter.campaignId) && String(ca.companyId) === String(filter.companyId)
  );
  if (idx === -1) return null;
  return campaignAccounts.splice(idx, 1)[0];
};

CampaignAccount.deleteMany = async (filter) => {
  for (let i = campaignAccounts.length - 1; i >= 0; i -= 1) {
    if (String(campaignAccounts[i].campaignId) === String(filter.campaignId)) {
      campaignAccounts.splice(i, 1);
    }
  }
};

Contact.countDocuments = async (filter = {}) => {
  const ids = filter.companyId?.$in || [];
  return contacts.filter((c) => ids.some((id) => String(id) === String(c.companyId))).length;
};

Activity.countDocuments = async (filter = {}) => {
  const ids = filter.companyId?.$in || [];
  return activities.filter(
    (a) => a.eventType === filter.eventType && ids.some((id) => String(id) === String(a.companyId))
  ).length;
};

Lead.countDocuments = async (filter = {}) => {
  const ids = filter.companyId?.$in || [];
  return leads.filter(
    (l) => l.status === filter.status && ids.some((id) => String(id) === String(l.companyId))
  ).length;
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

test('1. Unauthenticated and unauthorized role restrictions on campaigns', async () => {
  const unauth = await request('GET', '/api/campaigns');
  assert.equal(unauth.status, 401);

  const repToken = authService.signToken(rep1User);
  const repCreate = await request(
    'POST',
    '/api/campaigns',
    { name: 'Test', startDate: '2026-01-01', endDate: '2026-02-01' },
    repToken
  );
  assert.equal(repCreate.status, 403);

  const mgrToken = authService.signToken(managerUser);
  const mgrCreate = await request(
    'POST',
    '/api/campaigns',
    { name: 'Test', startDate: '2026-01-01', endDate: '2026-02-01' },
    mgrToken
  );
  assert.equal(mgrCreate.status, 403);
});

test('2. Campaign CRUD, validation, and invalid/missing IDs', async () => {
  const mktToken = authService.signToken(marketingUser);

  const badDate = await request(
    'POST',
    '/api/campaigns',
    { name: 'Bad', startDate: '2026-05-01', endDate: '2026-04-01' },
    mktToken
  );
  assert.equal(badDate.status, 400);

  const created = await request(
    'POST',
    '/api/campaigns',
    {
      name: 'Jewellery ABM Q4',
      description: 'Target high-intent jewellery accounts',
      startDate: '2026-10-01',
      endDate: '2026-12-31',
      status: 'Active',
      targetCriteria: { industry: 'Jewellery', location: 'India', minIntentScore: 60 },
    },
    mktToken
  );
  assert.equal(created.status, 201);
  const campId = created.json.data.campaign._id;

  const listRes = await request('GET', '/api/campaigns?status=Active', null, mktToken);
  assert.equal(listRes.status, 200);
  assert.equal(listRes.json.data.campaigns.length, 1);

  const badId = await request('GET', '/api/campaigns/not-an-id', null, mktToken);
  assert.equal(badId.status, 400);

  const missingId = await request('GET', `/api/campaigns/${makeId(999)}`, null, mktToken);
  assert.equal(missingId.status, 404);

  const updated = await request('PUT', `/api/campaigns/${campId}`, { status: 'Completed' }, mktToken);
  assert.equal(updated.status, 200);
  assert.equal(updated.json.data.campaign.status, 'Completed');
});

test('3. Audience targeting, company association, duplicate prevention, and metrics', async () => {
  const mktToken = authService.signToken(marketingUser);
  const repToken = authService.signToken(rep1User);
  const campId = campaigns[0]._id.toString();

  const preview = await request(
    'POST',
    '/api/campaigns/audience-preview',
    { industry: 'Jewellery', location: 'India', minIntentScore: 60 },
    mktToken
  );
  assert.equal(preview.status, 200);
  assert.equal(preview.json.data.companies.length, 2);

  const add1 = await request(
    'POST',
    `/api/campaigns/${campId}/accounts`,
    { companyIds: [company1._id.toString(), company2._id.toString()] },
    mktToken
  );
  assert.equal(add1.status, 200);
  assert.equal(add1.json.data.addedCount, 2);

  // Duplicate prevention
  const addDup = await request(
    'POST',
    `/api/campaigns/${campId}/accounts`,
    { companyIds: [company1._id.toString()] },
    mktToken
  );
  assert.equal(addDup.status, 200);
  assert.equal(addDup.json.data.addedCount, 0);
  assert.equal(addDup.json.data.skippedCount, 1);

  // Performance metrics for Marketing Manager (2 companies, 2 contacts, 1 enquiry, 1 converted lead, 50% rate)
  const detail = await request('GET', `/api/campaigns/${campId}`, null, mktToken);
  assert.equal(detail.status, 200);
  assert.equal(detail.json.data.metrics.targetedCompanies, 2);
  assert.equal(detail.json.data.metrics.contacts, 2);
  assert.equal(detail.json.data.metrics.enquiries, 1);
  assert.equal(detail.json.data.metrics.convertedLeads, 1);
  assert.equal(detail.json.data.metrics.conversionRate, 50);

  // Sales Rep only sees assigned company (company1)
  const repDetail = await request('GET', `/api/campaigns/${campId}`, null, repToken);
  assert.equal(repDetail.status, 200);
  assert.equal(repDetail.json.data.metrics.targetedCompanies, 1);

  // Remove company and delete campaign
  const removed = await request('DELETE', `/api/campaigns/${campId}/accounts/${company2._id}`, null, mktToken);
  assert.equal(removed.status, 200);

  const deleted = await request('DELETE', `/api/campaigns/${campId}`, null, mktToken);
  assert.equal(deleted.status, 200);
});
