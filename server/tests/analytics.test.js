process.env.JWT_SECRET = 'test_jwt_secret_for_marketpulse_step13';
process.env.JWT_EXPIRES_IN = '1h';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');

const users = [];
const companies = [];
const contacts = [];
const leads = [];
const campaigns = [];
const campaignAccounts = [];

const { User, Company, Contact, Lead, Campaign, CampaignAccount } = require('../src/models');
const authService = require('../src/services/authService');
const app = require('../src/app');

function makeId(n) {
  return new mongoose.Types.ObjectId(String(n).padStart(24, '0'));
}

const adminUser = { _id: makeId(1), name: 'Admin', email: 'admin@test.com', role: 'Admin', active: true };
const rep1User = { _id: makeId(3), name: 'Rep 1', email: 'rep1@test.com', role: 'Sales Representative', active: true };
const rep2User = { _id: makeId(4), name: 'Rep 2', email: 'rep2@test.com', role: 'Sales Representative', active: true };
users.push(adminUser, rep1User, rep2User);

User.findById = (id) => {
  const found = users.find((u) => u._id.toString() === id.toString()) || null;
  return {
    select: async () => found,
    then: (resolve, reject) => Promise.resolve(found).then(resolve, reject),
  };
};
User.find = async () => users;
Company.find = async (filter = {}) =>
  companies.filter((c) => !filter.assignedTo || String(c.assignedTo) === String(filter.assignedTo));
Contact.find = async () => contacts;
Lead.find = async (filter = {}) =>
  leads.filter((l) => !filter.assignedTo || String(l.assignedTo) === String(filter.assignedTo));
Campaign.find = async () => campaigns;
CampaignAccount.find = async () => campaignAccounts;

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

async function request(method, path, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, { method, headers });
  const json = await res.json();
  return { status: res.status, json };
}

test('1. Unauthorized access and invalid date ranges return 401 and 400', async () => {
  const unauth = await request('GET', '/api/analytics/dashboard');
  assert.equal(unauth.status, 401);

  const adminToken = authService.signToken(adminUser);
  const badDate = await request('GET', '/api/analytics/dashboard?startDate=not-a-date', adminToken);
  assert.equal(badDate.status, 400);

  const reversed = await request(
    'GET',
    '/api/analytics/dashboard?startDate=2026-05-01&endDate=2026-04-01',
    adminToken
  );
  assert.equal(reversed.status, 400);
});

test('2. Empty dataset returns zeroed KPIs and empty charts/tables safely', async () => {
  companies.length = 0;
  contacts.length = 0;
  leads.length = 0;
  campaigns.length = 0;
  campaignAccounts.length = 0;

  const adminToken = authService.signToken(adminUser);
  const res = await request('GET', '/api/analytics/dashboard', adminToken);
  assert.equal(res.status, 200);
  const { kpis, charts, tables } = res.json.data.analytics;
  assert.equal(kpis.totalCompanies, 0);
  assert.equal(kpis.leadConversionRate, 0);
  assert.equal(kpis.revenuePipeline, 0);
  assert.deepEqual(charts.leadsByStatus, []);
  assert.deepEqual(tables.highIntentCompanies, []);
});

test('3. KPI calculations, charts, campaign performance, and Sales Rep scoping', async () => {
  const now = new Date('2026-06-15T00:00:00Z');
  companies.push(
    { _id: makeId(101), name: 'GemCorp', industry: 'Jewellery', intentScore: 80, intentCategory: 'High', assignedTo: rep1User._id, createdAt: now },
    { _id: makeId(102), name: 'GoldMart', industry: 'Retail', intentScore: 45, intentCategory: 'Medium', assignedTo: rep2User._id, createdAt: now }
  );
  contacts.push(
    { _id: makeId(201), companyId: makeId(101), createdAt: now },
    { _id: makeId(202), companyId: makeId(102), createdAt: now }
  );
  leads.push(
    { _id: makeId(301), companyId: makeId(101), assignedTo: rep1User._id, status: 'Converted', value: 50000, createdAt: now },
    { _id: makeId(302), companyId: makeId(102), assignedTo: rep2User._id, status: 'New', value: 20000, createdAt: now },
    { _id: makeId(303), companyId: makeId(102), assignedTo: rep2User._id, status: 'Lost', value: 10000, createdAt: now }
  );
  campaigns.push({ _id: makeId(401), name: 'Q2 ABM', status: 'Active', createdAt: now });
  campaignAccounts.push({ _id: makeId(501), campaignId: makeId(401), companyId: makeId(101) });

  const adminToken = authService.signToken(adminUser);
  const adminRes = await request('GET', '/api/analytics/dashboard', adminToken);
  assert.equal(adminRes.status, 200);
  const a = adminRes.json.data.analytics;
  assert.equal(a.kpis.totalCompanies, 2);
  assert.equal(a.kpis.totalContacts, 2);
  assert.equal(a.kpis.totalLeads, 3);
  assert.equal(a.kpis.highIntentCompanies, 1);
  assert.equal(a.kpis.activeCampaigns, 1);
  assert.equal(a.kpis.convertedLeads, 1);
  assert.equal(a.kpis.leadConversionRate, 33.3);
  assert.equal(a.kpis.revenuePipeline, 70000);
  assert.equal(a.charts.monthlyLeadGeneration[0].month, '2026-06');
  assert.equal(a.charts.campaignPerformance[0].conversionRate, 100);

  // Sales Rep1 only sees their own company, contact, lead, and rep row
  const rep1Token = authService.signToken(rep1User);
  const repRes = await request('GET', '/api/analytics/dashboard', rep1Token);
  assert.equal(repRes.status, 200);
  const r = repRes.json.data.analytics;
  assert.equal(r.kpis.totalCompanies, 1);
  assert.equal(r.kpis.totalContacts, 1);
  assert.equal(r.kpis.totalLeads, 1);
  assert.equal(r.kpis.revenuePipeline, 50000);
  assert.equal(r.tables.salesRepPerformance.length, 1);
  assert.equal(r.tables.salesRepPerformance[0]._id, rep1User._id.toString());
});

test('4. End-date boundary normalizes YYYY-MM-DD to 23:59:59.999 UTC', async () => {
  companies.length = 0;
  contacts.length = 0;
  leads.length = 0;
  campaigns.length = 0;
  campaignAccounts.length = 0;

  companies.push(
    { _id: makeId(601), name: 'StartOfDay', createdAt: new Date('2026-06-15T00:00:00.000Z') },
    { _id: makeId(602), name: 'MidDay', createdAt: new Date('2026-06-15T14:30:00.000Z') },
    { _id: makeId(603), name: 'EndOfDay', createdAt: new Date('2026-06-15T23:59:59.999Z') },
    { _id: makeId(604), name: 'NextDay', createdAt: new Date('2026-06-16T00:00:00.000Z') }
  );

  const adminToken = authService.signToken(adminUser);
  const res = await request(
    'GET',
    '/api/analytics/dashboard?startDate=2026-06-15&endDate=2026-06-15',
    adminToken
  );
  assert.equal(res.status, 200);
  assert.equal(res.json.data.analytics.kpis.totalCompanies, 3);
});
