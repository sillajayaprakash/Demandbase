process.env.JWT_SECRET = 'test_jwt_secret_for_marketpulse_step06';
process.env.JWT_EXPIRES_IN = '1h';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');

// In-memory mocked User store
const users = [];
let idCounter = 1;

const { User } = require('../src/models');
const authService = require('../src/services/authService');
const { authenticate, authorize } = require('../src/middleware/authMiddleware');
const app = require('../src/app');

// Mock User Mongoose methods
User.findOne = async (query) => {
  const found = users.find((u) => u.email === query.email);
  return found || null;
};

User.findById = (id) => {
  const found = users.find((u) => u._id === id) || null;
  const result = found
    ? {
        ...found,
        save: async function () {
          const idx = users.findIndex((u) => u._id === this._id);
          if (idx !== -1) users[idx] = { ...this };
        },
      }
    : null;

  return {
    select: async (fields) => {
      if (!result) return null;
      if (fields === '-passwordHash') {
        const copy = { ...result };
        delete copy.passwordHash;
        return copy;
      }
      return result;
    },
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };
};

User.create = async (doc) => {
  const now = new Date();
  const newUser = {
    _id: `user_${idCounter++}`,
    name: doc.name,
    email: doc.email,
    passwordHash: doc.passwordHash,
    role: doc.role || 'Sales Representative',
    active: doc.active !== undefined ? doc.active : true,
    createdAt: now,
    updatedAt: now,
  };
  users.push(newUser);
  return newUser;
};

function request(server, method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: addr.port,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            body: data ? JSON.parse(data) : null,
          });
        });
      }
    );
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

let server;

test.before(() => {
  server = app.listen(0);
});

test.after(() => {
  server.close();
});

test('1. Password hashing and comparison', async () => {
  const hash = await authService.hashPassword('SecretPass123');
  assert.notEqual(hash, 'SecretPass123');
  assert.equal(await authService.comparePassword('SecretPass123', hash), true);
  assert.equal(await authService.comparePassword('WrongPass', hash), false);
});

test('2 & 11. Successful registration normalizes email, ignores role, and excludes passwordHash', async () => {
  const res = await request(server, 'POST', '/api/auth/register', {
    name: 'Alice Rep',
    email: '  Alice@Example.COM ',
    password: 'Password123',
    role: 'Admin',
  });

  assert.equal(res.status, 201);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.user.email, 'alice@example.com');
  assert.equal(res.body.data.user.role, 'Sales Representative');
  assert.equal(res.body.data.user.passwordHash, undefined);
  assert.ok(res.body.data.token);
});

test('3. Duplicate email registration returns 409', async () => {
  const res = await request(server, 'POST', '/api/auth/register', {
    name: 'Alice Duplicate',
    email: 'alice@example.com',
    password: 'Password123',
  });

  assert.equal(res.status, 409);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.code, 'EMAIL_EXISTS');
});

test('4. Successful login returns token and user without passwordHash', async () => {
  const res = await request(server, 'POST', '/api/auth/login', {
    email: 'ALICE@example.com',
    password: 'Password123',
  });

  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.ok(res.body.data.token);
  assert.equal(res.body.data.user.passwordHash, undefined);
});

test('5. Incorrect password returns 401', async () => {
  const res = await request(server, 'POST', '/api/auth/login', {
    email: 'alice@example.com',
    password: 'WrongPassword',
  });

  assert.equal(res.status, 401);
  assert.equal(res.body.error.code, 'INVALID_CREDENTIALS');
});

test('6. Inactive user login rejection returns 403', async () => {
  const hash = await authService.hashPassword('Password123');
  await User.create({
    name: 'Inactive User',
    email: 'inactive@example.com',
    passwordHash: hash,
    role: 'Sales Representative',
    active: false,
  });

  const res = await request(server, 'POST', '/api/auth/login', {
    email: 'inactive@example.com',
    password: 'Password123',
  });

  assert.equal(res.status, 403);
  assert.equal(res.body.error.code, 'ACCOUNT_INACTIVE');
});

test('7 & 11. Valid JWT authentication on /api/auth/me excludes passwordHash', async () => {
  const loginRes = await request(server, 'POST', '/api/auth/login', {
    email: 'alice@example.com',
    password: 'Password123',
  });
  const token = loginRes.body.data.token;

  const meRes = await request(server, 'GET', '/api/auth/me', null, {
    Authorization: `Bearer ${token}`,
  });

  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.data.user.email, 'alice@example.com');
  assert.equal(meRes.body.data.user.passwordHash, undefined);
});

test('8. Invalid and expired JWT rejection returns 401', async () => {
  const invalidRes = await request(server, 'GET', '/api/auth/me', null, {
    Authorization: 'Bearer invalid.token.here',
  });
  assert.equal(invalidRes.status, 401);
  assert.equal(invalidRes.body.error.code, 'INVALID_TOKEN');

  const expiredToken = jwt.sign(
    { sub: 'user_1', role: 'Sales Representative' },
    process.env.JWT_SECRET,
    { expiresIn: -10 }
  );
  const expiredRes = await request(server, 'GET', '/api/auth/me', null, {
    Authorization: `Bearer ${expiredToken}`,
  });
  assert.equal(expiredRes.status, 401);
  assert.equal(expiredRes.body.error.code, 'TOKEN_EXPIRED');
});

test('9. Unauthenticated protected endpoint rejection returns 401', async () => {
  const res = await request(server, 'GET', '/api/auth/me');
  assert.equal(res.status, 401);
});

test('10. Role authorization enforces 403 for Sales Representative and 200 for Admin', async () => {
  const adminOnly = authorize('Admin');

  await new Promise((resolve) => {
    adminOnly({ user: { role: 'Sales Representative' } }, {}, (err) => {
      assert.ok(err);
      assert.equal(err.statusCode, 403);
      assert.equal(err.code, 'FORBIDDEN');
      resolve();
    });
  });

  await new Promise((resolve) => {
    adminOnly({ user: { role: 'Admin' } }, {}, (err) => {
      assert.equal(err, undefined);
      resolve();
    });
  });
});

test('12. Password change behavior updates password and rejects old password', async () => {
  const loginRes = await request(server, 'POST', '/api/auth/login', {
    email: 'alice@example.com',
    password: 'Password123',
  });
  const token = loginRes.body.data.token;

  const changeRes = await request(
    server,
    'PUT',
    '/api/auth/change-password',
    { currentPassword: 'Password123', newPassword: 'NewPassword456' },
    { Authorization: `Bearer ${token}` }
  );
  assert.equal(changeRes.status, 200);

  const oldLogin = await request(server, 'POST', '/api/auth/login', {
    email: 'alice@example.com',
    password: 'Password123',
  });
  assert.equal(oldLogin.status, 401);

  const newLogin = await request(server, 'POST', '/api/auth/login', {
    email: 'alice@example.com',
    password: 'NewPassword456',
  });
  assert.equal(newLogin.status, 200);
});

test('14. Existing health endpoint still works', async () => {
  const res = await request(server, 'GET', '/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
});
