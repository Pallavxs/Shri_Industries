import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createRequire } from 'module';
import { setupTestDB, clearTestDB, teardownTestDB } from './setup.js';

const require = createRequire(import.meta.url);
const app = require('../src/app');
const User = require('../src/models/User');
const Contact = require('../src/models/Contact');
const DistributorEnquiry = require('../src/models/DistributorEnquiry');
const Newsletter = require('../src/models/Newsletter');

describe('User Profile Portal APIs (/api/v1/users/me*)', () => {
  let customerAgent;
  let adminAgent;

  beforeAll(async () => {
    await setupTestDB();
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    await User.create({
      name: 'Customer One',
      email: 'customer1@example.com',
      phone: '9876543210',
      password: 'Password@123',
      role: 'customer',
      isActive: true,
    });
    await User.create({
      name: 'Admin User',
      email: 'admin@shriindustries.com',
      phone: '9000000001',
      password: 'AdminPassword@123',
      role: 'admin',
      isActive: true,
    });

    customerAgent = request.agent(app);
    await customerAgent.post('/api/v1/auth/login').send({
      email: 'customer1@example.com',
      password: 'Password@123',
    });

    adminAgent = request.agent(app);
    await adminAgent.post('/api/v1/auth/login').send({
      email: 'admin@shriindustries.com',
      password: 'AdminPassword@123',
    });
  });

  it('requires authentication and updates personal/business profile without allowing role escalation', async () => {
    const unauth = await request(app).get('/api/v1/users/me');
    expect(unauth.status).toBe(401);

    const meRes = await customerAgent.get('/api/v1/users/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe('customer1@example.com');
    expect(meRes.body.user.password).toBeUndefined();

    const updateRes = await customerAgent.patch('/api/v1/users/me').send({
      name: 'Customer Updated',
      phone: '9988776655',
      businessName: 'Verma Traders',
      businessAddress: 'Main Market, Bhopal',
      role: 'admin', // Must be ignored
    });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.user.name).toBe('Customer Updated');
    expect(updateRes.body.user.businessName).toBe('Verma Traders');
    expect(updateRes.body.user.role).toBe('customer');
  });

  it('uploads profile avatar and rejects invalid file types', async () => {
    const pngBuffer = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
      'base64'
    );

    const okRes = await customerAgent
      .patch('/api/v1/users/me/avatar')
      .attach('avatar', pngBuffer, { filename: 'avatar.png', contentType: 'image/png' });
    expect(okRes.status).toBe(200);
    expect(okRes.body.user.avatar.url).toBeTruthy();

    const badRes = await customerAgent
      .patch('/api/v1/users/me/avatar')
      .attach('avatar', Buffer.from('not-an-image'), {
        filename: 'doc.txt',
        contentType: 'text/plain',
      });
    expect(badRes.status).toBe(400);
  });

  it('enforces enquiry ownership and supports search/filter/pagination on /users/me/enquiries', async () => {
    await Contact.create({
      name: 'Customer One',
      email: 'customer1@example.com',
      phone: '9876543210',
      subject: 'Product Enquiry: LimeLight',
      message: 'Need 1kg packs pricing',
      status: 'New',
    });
    await DistributorEnquiry.create({
      fullName: 'Customer One',
      businessName: 'Verma Traders',
      phone: '9876543210',
      email: 'customer1@example.com',
      city: 'Bhopal',
      state: 'MP',
      businessType: 'Wholesaler',
      status: 'Contacted',
    });
    // Another user's enquiry (must NEVER be returned)
    await Contact.create({
      name: 'Other User',
      email: 'other@example.com',
      phone: '9111111111',
      subject: 'Secret Enquiry',
      message: 'Should not leak',
      status: 'New',
    });

    const allMine = await customerAgent.get('/api/v1/users/me/enquiries');
    expect(allMine.status).toBe(200);
    expect(allMine.body.enquiries.length).toBe(2);
    expect(allMine.body.enquiries.some((e) => e.title === 'Secret Enquiry')).toBe(false);

    const filtered = await customerAgent.get('/api/v1/users/me/enquiries?status=Contacted');
    expect(filtered.status).toBe(200);
    expect(filtered.body.enquiries.length).toBe(1);
    expect(filtered.body.enquiries[0].typeKey).toBe('distributor');

    const activityRes = await customerAgent.get('/api/v1/users/me/activity');
    expect(activityRes.status).toBe(200);
    expect(activityRes.body.activities.length).toBeGreaterThanOrEqual(2);
  });

  it('persists notification preferences, syncs newsletter, and handles deactivation requests safely', async () => {
    const prefRes = await customerAgent.patch('/api/v1/users/me/preferences').send({
      enquiryUpdates: true,
      productAnnouncements: true,
      newsletter: true,
      businessUpdates: false,
    });
    expect(prefRes.status).toBe(200);
    expect(prefRes.body.user.notificationPreferences.newsletter).toBe(true);

    const sub = await Newsletter.findOne({ email: 'customer1@example.com' });
    expect(sub).toBeTruthy();
    expect(sub.status).toBe('subscribed');

    const deactRes = await customerAgent
      .post('/api/v1/users/me/deactivation-request')
      .send({ reason: 'No longer needed' });
    expect(deactRes.status).toBe(200);
    expect(deactRes.body.user.deactivationRequested).toBe(true);

    // Admin cannot submit self-deactivation
    const adminDeact = await adminAgent
      .post('/api/v1/users/me/deactivation-request')
      .send({ reason: 'Test' });
    expect(adminDeact.status).toBe(400);
  });
});
