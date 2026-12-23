import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createRequire } from 'module';
import { setupTestDB, clearTestDB, teardownTestDB } from './setup.js';

const require = createRequire(import.meta.url);
const app = require('../src/app');
const User = require('../src/models/User');

describe('Enquiries, Newsletter, Content & Admin Management', () => {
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
      name: 'Admin User',
      email: 'admin@shriindustries.com',
      phone: '9000000001',
      password: 'AdminPassword@123',
      role: 'admin',
      isActive: true,
    });
    adminAgent = request.agent(app);
    await adminAgent.post('/api/v1/auth/login').send({
      email: 'admin@shriindustries.com',
      password: 'AdminPassword@123',
    });
  });

  it('handles contact enquiries, distributor enquiries, and newsletter subscriptions end-to-end', async () => {
    const contactRes = await request(app).post('/api/v1/contact').send({
      name: 'Priya Sharma',
      email: 'priya@example.com',
      phone: '9876543210',
      subject: 'Bulk Order Enquiry',
      message: 'Looking for 5kg detergent powder packs.',
    });
    expect(contactRes.status).toBe(201);
    const contactId = contactRes.body.contact._id;

    const distRes = await request(app).post('/api/v1/distributor').send({
      fullName: 'Vikram Patel',
      businessName: 'Patel Traders',
      phone: '9898989898',
      email: 'vikram@pateltraders.com',
      city: 'Surat',
      state: 'Gujarat',
      businessType: 'Regional Distributor',
      message: 'Interested in Gujarat region.',
    });
    expect(distRes.status).toBe(201);
    const distId = distRes.body.enquiry._id;

    const news1 = await request(app)
      .post('/api/v1/newsletter/subscribe')
      .send({ email: 'subscriber@example.com' });
    expect(news1.status).toBe(201);

    const newsDup = await request(app)
      .post('/api/v1/newsletter/subscribe')
      .send({ email: 'subscriber@example.com' });
    expect(newsDup.status).toBe(200);

    // Admin updates statuses
    const patchContact = await adminAgent
      .patch(`/api/v1/contact/${contactId}/status`)
      .send({ status: 'In Progress' });
    expect(patchContact.status).toBe(200);
    expect(patchContact.body.contact.status).toBe('In Progress');

    const patchDist = await adminAgent
      .patch(`/api/v1/distributor/${distId}/status`)
      .send({ status: 'Contacted' });
    expect(patchDist.status).toBe(200);
    expect(patchDist.body.enquiry.status).toBe('Contacted');

    // Dashboard stats reflect records
    const dash = await adminAgent.get('/api/v1/admin/dashboard');
    expect(dash.status).toBe(200);
    expect(dash.body.stats.totalContacts).toBe(1);
    expect(dash.body.stats.totalDistributors).toBe(1);
  });

  it('allows admin to manage site content, toggle user status, and blocks self-deactivation', async () => {
    const customer = await User.create({
      name: 'Customer One',
      email: 'cust1@example.com',
      phone: '9111111111',
      password: 'Password@123',
      role: 'customer',
      isActive: true,
    });

    const toggleCust = await adminAgent
      .patch(`/api/v1/admin/users/${customer._id}/status`)
      .send({ isActive: false });
    expect(toggleCust.status).toBe(200);
    expect(toggleCust.body.user.isActive).toBe(false);

    const meRes = await adminAgent.get('/api/v1/auth/me');
    const selfToggle = await adminAgent
      .patch(`/api/v1/admin/users/${meRes.body.user.id}/status`)
      .send({ isActive: false });
    expect(selfToggle.status).toBe(400);

    const contentPatch = await adminAgent.patch('/api/v1/content').send({
      hero: {
        headline: 'Powerful Cleaning. Trusted Quality.',
        subtext: 'Delivering innovative cleaning solutions for a cleaner, brighter tomorrow.',
      },
    });
    expect(contentPatch.status).toBe(200);

    const publicContent = await request(app).get('/api/v1/content');
    expect(publicContent.status).toBe(200);
    expect(publicContent.body.content.hero.headline).toBe('Powerful Cleaning. Trusted Quality.');
  });

  it('returns 200 on health check and 404 on unknown API routes', async () => {
    const health = await request(app).get('/api/v1/health');
    expect(health.status).toBe(200);
    expect(health.body.status).toBe('ok');

    const notFound = await request(app).get('/api/v1/non-existent-endpoint');
    expect(notFound.status).toBe(404);
  });
});
