const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

process.env.NODE_ENV = process.env.NODE_ENV || 'test';
process.env.MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/developer-tools-test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-that-is-long-enough-123456';
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';
process.env.ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
process.env.ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'change-me-123';

const { requireAdmin } = require('../src/middleware/auth');

function createRes() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
}

test('requireAdmin returns 401 when session cookie is missing', () => {
  const req = { cookies: {} };
  const res = createRes();
  let nextCalled = false;

  requireAdmin(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, { message: 'Authentication required' });
});

test('requireAdmin returns 401 for invalid JWT', () => {
  const req = { cookies: { session: 'invalid-token' } };
  const res = createRes();
  let nextCalled = false;

  requireAdmin(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, { message: 'Invalid or expired session' });
});

test('requireAdmin returns 403 for non-admin role', () => {
  const token = jwt.sign(
    { sub: 'u1', username: 'dev', role: 'user' },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  const req = { cookies: { session: token } };
  const res = createRes();
  let nextCalled = false;

  requireAdmin(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 403);
  assert.deepEqual(res.body, { message: 'Forbidden' });
});

test('requireAdmin allows valid admin token and sets req.user', () => {
  const token = jwt.sign(
    { sub: 'a1', username: 'admin', role: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  const req = { cookies: { session: token } };
  const res = createRes();
  let nextCalled = false;

  requireAdmin(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(res.statusCode, null);
  assert.equal(req.user.username, 'admin');
  assert.equal(req.user.role, 'admin');
});
