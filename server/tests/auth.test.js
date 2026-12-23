import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { createRequire } from 'module';
import { setupTestDB, clearTestDB, teardownTestDB } from './setup.js';

const require = createRequire(import.meta.url);
const app = require('../src/app');
const User = require('../src/models/User');
const PasswordReset = require('../src/models/PasswordReset');

describe('Authentication & Authorization Lifecycle', () => {
  beforeAll(async () => {
    await setupTestDB();
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  const validCustomer = {
    name: 'Ramesh Kumar',
    email: 'ramesh@example.com',
    phone: '9876543210',
    password: 'Password@123',
    confirmPassword: 'Password@123',
  };

  it('registers a customer, hashes password, sets HTTP-only cookie, and blocks admin escalation', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...validCustomer, role: 'admin' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user.role).toBe('customer');
    expect(res.body.user.password).toBeUndefined();

    const setCookie = res.headers['set-cookie'];
    expect(setCookie).toBeDefined();
    expect(setCookie[0]).toContain('token=');
    expect(setCookie[0]).toContain('HttpOnly');

    const dbUser = await User.findOne({ email: validCustomer.email }).select('+password');
    expect(dbUser.password).not.toBe(validCustomer.password);
    expect(dbUser.role).toBe('customer');
  });

  it('logs in customer, accesses /me and /profile, and rejects invalid profile inputs', async () => {
    await request(app).post('/api/v1/auth/register').send(validCustomer);

    const agent = request.agent(app);
    const loginRes = await agent.post('/api/v1/auth/login').send({
      email: validCustomer.email,
      password: validCustomer.password,
    });
    expect(loginRes.status).toBe(200);

    const meRes = await agent.get('/api/v1/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe(validCustomer.email);

    const badProfile = await agent.patch('/api/v1/auth/profile').send({ name: 'A' });
    expect(badProfile.status).toBe(400);

    const goodProfile = await agent
      .patch('/api/v1/auth/profile')
      .send({ name: 'Ramesh Updated', phone: '9988776655' });
    expect(goodProfile.status).toBe(200);
    expect(goodProfile.body.user.name).toBe('Ramesh Updated');
  });

  it('rejects invalid credentials, expired JWTs, and deactivated accounts', async () => {
    const regRes = await request(app).post('/api/v1/auth/register').send(validCustomer);
    const userId = regRes.body.user.id;

    const badLogin = await request(app).post('/api/v1/auth/login').send({
      email: validCustomer.email,
      password: 'WrongPassword1',
    });
    expect(badLogin.status).toBe(401);

    const expiredToken = jwt.sign({ id: userId, role: 'customer' }, process.env.JWT_SECRET, {
      expiresIn: '-10s',
    });
    const expiredRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', [`token=${expiredToken}`]);
    expect(expiredRes.status).toBe(401);

    await User.findByIdAndUpdate(userId, { isActive: false });
    const inactiveLogin = await request(app).post('/api/v1/auth/login').send({
      email: validCustomer.email,
      password: validCustomer.password,
    });
    expect(inactiveLogin.status).toBe(403);
  });

  it('blocks customers from admin endpoints and allows provisioned admin access', async () => {
    const customerAgent = request.agent(app);
    await customerAgent.post('/api/v1/auth/register').send(validCustomer);

    const forbidden = await customerAgent.get('/api/v1/admin/dashboard');
    expect(forbidden.status).toBe(403);

    await User.create({
      name: 'Admin User',
      email: 'admin@shriindustries.com',
      phone: '9000000001',
      password: 'AdminPassword@123',
      role: 'admin',
      isActive: true,
    });

    const adminAgent = request.agent(app);
    const adminLogin = await adminAgent.post('/api/v1/auth/login').send({
      email: 'admin@shriindustries.com',
      password: 'AdminPassword@123',
    });
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body.user.role).toBe('admin');

    const dashRes = await adminAgent.get('/api/v1/admin/dashboard');
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.stats).toBeDefined();
  });

  it('supports logout, forgot-password, reset-password, and change-password', async () => {
    const regRes = await request(app).post('/api/v1/auth/register').send(validCustomer);
    const userId = regRes.body.user.id;

    // Forgot password stores hashed token
    const forgotRes = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: validCustomer.email });
    expect(forgotRes.status).toBe(200);
    expect(forgotRes.body.resetToken).toBeUndefined(); // Not exposed in NODE_ENV=test

    // Create deterministic reset token to verify reset-password flow
    const rawToken = 'audit-reset-token-123';
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    await PasswordReset.create({
      userId,
      tokenHash,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    const resetRes = await request(app).post('/api/v1/auth/reset-password').send({
      token: rawToken,
      password: 'NewPassword@123',
      confirmPassword: 'NewPassword@123',
    });
    expect(resetRes.status).toBe(200);

    const agent = request.agent(app);
    const loginNew = await agent.post('/api/v1/auth/login').send({
      email: validCustomer.email,
      password: 'NewPassword@123',
    });
    expect(loginNew.status).toBe(200);

    const changeRes = await agent.patch('/api/v1/auth/change-password').send({
      currentPassword: 'NewPassword@123',
      newPassword: 'ChangedPass@456',
      confirmPassword: 'ChangedPass@456',
    });
    expect(changeRes.status).toBe(200);

    const logoutRes = await agent.post('/api/v1/auth/logout');
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.headers['set-cookie'][0]).toContain('token=;');

    const afterLogout = await agent.get('/api/v1/auth/me');
    expect(afterLogout.status).toBe(401);
  });
});
