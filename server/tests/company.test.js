process.env.JWT_SECRET = 'test_jwt_secret_for_marketpulse_step07';
process.env.JWT_EXPIRES_IN = '1h';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');

const users = [];
const companies = [];

const { User, Company } = require('../src/models');
const authService = require('../src/services/authService');
const app = require('../src/app');

function makeUserId(n) {
  return new mongoose.Types.ObjectId(String(n).padStart(24, '0'));
}

// Seed 4 roles in memory
const adminUser = {
  _id: makeUserId(1),
  name: 'Admin User',
  email: 'admin@test.com',
  role: 'Admin',
  active: true,
};
const managerUser = {
  _id: makeUserId(2),
  name: 'Sales Manager',
  email: 'manager@test.com',
  role: 'Sales Manager',
  active: true,
};
const rep1User = {
  _id: makeUserId(3),
  name: 'Sales Rep 1',
  email: 'rep1@test.com',
  role: 'Sales Representative',
  active: true,
};
const rep2User = {
  _id: makeUserId(4),
  name: 'Sales Rep 2',
  email: 'rep2@test.com',
  role: 'Sales Representative',
  active: true,
};
const marketingUser = {
  _id: makeUserId(5),
  name: 'Marketing Manager',
  email: 'marketing@test.com',
  role: 'Marketing Manager',
  active: true,
};
users.push(adminUser, managerUser, rep1User, rep2User, marketingUser);

User.findById = (id) => {
  const found = users.find((u) => u._id.toString() === id.toString()) || null;
  return {
    select: async () => found,
    then: (resolve, reject) => Promise.resolve(found).then(resolve, reject),
  };
};

function attachPopulate(doc) {
  if (!doc) return null;
  const copy = { ...doc };
  if (copy.assignedTo) {
    const u = users.find((x) => x._id.toString() === copy.assignedTo.toString());
    if (u) copy.assignedTo = { _id: u._id, name: u.name, email: u.email, role: u.role };
  }
  return copy;
}

function matchesFilter(c, filter) {
  if (filter.assignedTo && c.assignedTo?.toString() !== filter.assignedTo.toString()) return false;
  if (filter.status && c.status !== filter.status) return false;
  if (filter.companySize && c.companySize !== filter.companySize) return false;
  if (filter.name?.$regex && !new RegExp(filter.name.$regex, 'i').test(c.name)) return false;
  if (filter.industry?.$regex && !new RegExp(filter.industry.$regex, 'i').test(c.industry || '')) return false;
  if (filter.location?.$regex && !new RegExp(filter.location.$regex, 'i').test(c.location || '')) return false;
  return true;
}

Company.find = (filter = {}) => {
  let list = companies.filter((c) => matchesFilter(c, filter)).map(attachPopulate);
  const chain = {
    populate: () => chain,
    sort: (sortObj) => {
      const [field, dir] = Object.entries(sortObj)[0];
      list.sort((a, b) => ((a[field] ?? 0) > (b[field] ?? 0) ? dir : -dir));
      return chain;
    },
    skip: (n) => {
      list = list.slice(n);
      return chain;
    },
    limit: async (n) => list.slice(0, n),
  };
  return chain;
};

Company.countDocuments = async (filter = {}) => companies.filter((c) => matchesFilter(c, filter)).length;

Company.findById = (id) => {
  const found = companies.find((c) => c._id.toString() === id.toString()) || null;
  return {
    populate: async () => attachPopulate(found),
    then: (resolve, reject) => Promise.resolve(found).then(resolve, reject),
  };
};

Company.create = async (doc) => {
  const now = new Date();
  const created = {
    _id: new mongoose.Types.ObjectId(),
    status: 'Prospect',
    intentScore: 0,
    intentCategory: 'Low',
    assignedTo: null,
    ...doc,
    createdAt: now,
    updatedAt: now,
  };
  companies.push(created);
  return created;
};

Company.findByIdAndUpdate = (id, update) => {
  const idx = companies.findIndex((c) => c._id.toString() === id.toString());
  if (idx === -1) {
    return { populate: async () => null };
  }
  companies[idx] = { ...companies[idx], ...update, updatedAt: new Date() };
  return { populate: async () => attachPopulate(companies[idx]) };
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
let createdCompanyId;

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

test('1. Unauthenticated request to /api/companies returns 401', async () => {
  const res = await request(server, 'GET', '/api/companies');
  assert.equal(res.status, 401);
});

test('2. Company creation validates required name and invalid status', async () => {
  const missingName = await request(server, 'POST', '/api/companies', { industry: 'Jewellery' }, adminToken);
  assert.equal(missingName.status, 400);

  const badStatus = await request(
    server,
    'POST',
    '/api/companies',
    { name: 'Bad Status Co', status: 'Archived' },
    adminToken
  );
  assert.equal(badStatus.status, 400);
});

test('3. Marketing Manager cannot create a company (403)', async () => {
  const res = await request(server, 'POST', '/api/companies', { name: 'Blocked Co' }, marketingToken);
  assert.equal(res.status, 403);
});

test('4. Admin creates company and Rep1 creates assigned company', async () => {
  const adminRes = await request(
    server,
    'POST',
    '/api/companies',
    {
      name: 'Royal Gems Ltd',
      industry: 'Jewellery',
      location: 'Mumbai',
      companySize: 'Large',
      annualRevenue: 5000000,
      status: 'Prospect',
      assignedTo: rep1User._id.toString(),
    },
    adminToken
  );
  assert.equal(adminRes.status, 201);
  createdCompanyId = adminRes.body.data.company._id;

  const repRes = await request(
    server,
    'POST',
    '/api/companies',
    {
      name: 'Sparkle Retail',
      industry: 'Retail',
      location: 'Delhi',
      companySize: 'Small',
      annualRevenue: 250000,
      status: 'Customer',
    },
    rep1Token
  );
  assert.equal(repRes.status, 201);
  assert.equal(repRes.body.data.company.assignedTo._id.toString(), rep1User._id.toString());
});

test('5. List, search, filter, sort, and pagination work', async () => {
  const res = await request(
    server,
    'GET',
    '/api/companies?search=Royal&status=Prospect&sortBy=annualRevenue&sortOrder=desc&page=1&limit=5',
    null,
    adminToken
  );
  assert.equal(res.status, 200);
  assert.equal(res.body.data.companies.length, 1);
  assert.equal(res.body.data.companies[0].name, 'Royal Gems Ltd');
  assert.equal(res.body.data.pagination.total, 1);
});

test('6. Sales Representative only sees assigned companies and gets 403 on unassigned detail', async () => {
  const rep2List = await request(server, 'GET', '/api/companies', null, rep2Token);
  assert.equal(rep2List.status, 200);
  assert.equal(rep2List.body.data.companies.length, 0);

  const rep2Detail = await request(server, 'GET', `/api/companies/${createdCompanyId}`, null, rep2Token);
  assert.equal(rep2Detail.status, 403);
});

test('7. Admin can update and archive company, while Rep cannot archive', async () => {
  const updateRes = await request(
    server,
    'PUT',
    `/api/companies/${createdCompanyId}`,
    { status: 'Customer' },
    adminToken
  );
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.data.company.status, 'Customer');

  const repArchive = await request(server, 'DELETE', `/api/companies/${createdCompanyId}`, null, rep1Token);
  assert.equal(repArchive.status, 403);

  const adminArchive = await request(server, 'DELETE', `/api/companies/${createdCompanyId}`, null, adminToken);
  assert.equal(adminArchive.status, 200);
  assert.equal(adminArchive.body.data.company.status, 'Inactive');
});

test('8. Strict query filter validation returns 400 for invalid status, companySize, page, limit, minEmployees, maxEmployees', async () => {
  const badStatus = await request(server, 'GET', '/api/companies?status=Archived', null, adminToken);
  assert.equal(badStatus.status, 400);

  const badSize = await request(server, 'GET', '/api/companies?companySize=Enterprise', null, adminToken);
  assert.equal(badSize.status, 400);

  const badPage = await request(server, 'GET', '/api/companies?page=0', null, adminToken);
  assert.equal(badPage.status, 400);

  const badLimit = await request(server, 'GET', '/api/companies?limit=101', null, adminToken);
  assert.equal(badLimit.status, 400);

  const badMinEmp = await request(server, 'GET', '/api/companies?minEmployees=12.5', null, adminToken);
  assert.equal(badMinEmp.status, 400);

  const minExceedsMax = await request(server, 'GET', '/api/companies?minEmployees=50&maxEmployees=10', null, adminToken);
  assert.equal(minExceedsMax.status, 400);
});

test('9. Employee count must be finite non-negative integer and annual revenue must be finite non-negative number', async () => {
  const floatEmp = await request(
    server,
    'POST',
    '/api/companies',
    { name: 'Float Emp Co', employeeCount: 10.5 },
    adminToken
  );
  assert.equal(floatEmp.status, 400);

  const negRev = await request(
    server,
    'POST',
    '/api/companies',
    { name: 'Neg Rev Co', annualRevenue: -100 },
    adminToken
  );
  assert.equal(negRev.status, 400);
});

test('10. Sales Representative cannot assign or reassign companies to other users', async () => {
  const createOther = await request(
    server,
    'POST',
    '/api/companies',
    { name: 'Rep Assign Other', assignedTo: rep2User._id.toString() },
    rep1Token
  );
  assert.equal(createOther.status, 403);

  const rep1List = await request(server, 'GET', '/api/companies', null, rep1Token);
  const rep1CompanyId = rep1List.body.data.companies[0]._id;

  const reassignOther = await request(
    server,
    'PUT',
    `/api/companies/${rep1CompanyId}`,
    { assignedTo: rep2User._id.toString() },
    rep1Token
  );
  assert.equal(reassignOther.status, 403);
});

test('11. Marketing Manager can view all companies but cannot update or archive', async () => {
  const listRes = await request(server, 'GET', '/api/companies', null, marketingToken);
  assert.equal(listRes.status, 200);
  assert.ok(listRes.body.data.companies.length >= 2);

  const updateRes = await request(
    server,
    'PUT',
    `/api/companies/${createdCompanyId}`,
    { name: 'Blocked Update' },
    marketingToken
  );
  assert.equal(updateRes.status, 403);

  const deleteRes = await request(server, 'DELETE', `/api/companies/${createdCompanyId}`, null, marketingToken);
  assert.equal(deleteRes.status, 403);
});
