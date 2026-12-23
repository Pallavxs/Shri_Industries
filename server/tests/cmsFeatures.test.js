import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createRequire } from 'module';
import { setupTestDB, clearTestDB, teardownTestDB } from './setup.js';

const require = createRequire(import.meta.url);
const app = require('../src/app');
const User = require('../src/models/User');
const Category = require('../src/models/Category');
const Product = require('../src/models/Product');

describe('Admin Backend Integration: Testimonials, FAQs, Newsletter, Users & Catalog', () => {
  let adminAgent;
  let customerAgent;
  let adminUser;
  let customerUser;

  beforeAll(async () => {
    await setupTestDB();
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@shriindustries.com',
      phone: '9000000001',
      password: 'AdminPassword@123',
      role: 'admin',
      isActive: true,
    });
    customerUser = await User.create({
      name: 'Customer User',
      email: 'customer@shriindustries.com',
      phone: '9000000002',
      password: 'CustomerPassword@123',
      role: 'customer',
      isActive: true,
    });

    adminAgent = request.agent(app);
    await adminAgent.post('/api/v1/auth/login').send({
      email: 'admin@shriindustries.com',
      password: 'AdminPassword@123',
    });

    customerAgent = request.agent(app);
    await customerAgent.post('/api/v1/auth/login').send({
      email: 'customer@shriindustries.com',
      password: 'CustomerPassword@123',
    });
  });

  it('supports full Testimonial CRUD, publish/featured toggles, and public filtering', async () => {
    const createRes = await adminAgent.post('/api/v1/testimonials/admin').send({
      name: 'Ramesh Traders',
      designation: 'Wholesale Partner',
      company: 'Ramesh Enterprises',
      location: 'Bhopal',
      rating: 5,
      message: 'Consistent detergent quality and timely dispatch.',
      isPublished: false,
      isFeatured: false,
      displayOrder: 1,
    });
    expect(createRes.status).toBe(201);
    const id = createRes.body.testimonial._id;

    // Public list must NOT show unpublished testimonial
    const publicBefore = await request(app).get('/api/v1/testimonials');
    expect(publicBefore.status).toBe(200);
    expect(publicBefore.body.testimonials.length).toBe(0);

    // Admin list & get by ID
    const adminList = await adminAgent.get('/api/v1/testimonials/admin');
    expect(adminList.status).toBe(200);
    expect(adminList.body.stats.total).toBe(1);
    expect(adminList.body.stats.draft).toBe(1);

    const getOne = await adminAgent.get(`/api/v1/testimonials/admin/${id}`);
    expect(getOne.status).toBe(200);
    expect(getOne.body.testimonial.designation).toBe('Wholesale Partner');

    // Invalid ID returns 400
    const badId = await adminAgent.get('/api/v1/testimonials/admin/not-an-id');
    expect(badId.status).toBe(400);

    // Customer blocked
    const forbidden = await customerAgent.get('/api/v1/testimonials/admin');
    expect(forbidden.status).toBe(403);

    // Publish & feature toggles
    const statusRes = await adminAgent
      .patch(`/api/v1/testimonials/admin/${id}/status`)
      .send({ isPublished: true });
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.testimonial.isPublished).toBe(true);

    const featRes = await adminAgent
      .patch(`/api/v1/testimonials/admin/${id}/featured`)
      .send({ isFeatured: true });
    expect(featRes.status).toBe(200);
    expect(featRes.body.testimonial.isFeatured).toBe(true);

    // Public now sees published testimonial
    const publicAfter = await request(app).get('/api/v1/testimonials');
    expect(publicAfter.status).toBe(200);
    expect(publicAfter.body.testimonials.length).toBe(1);

    // Delete
    const delRes = await adminAgent.delete(`/api/v1/testimonials/admin/${id}`);
    expect(delRes.status).toBe(200);
  });

  it('supports full FAQ CRUD, status toggle, category filter, and displayOrder sort', async () => {
    const f1 = await adminAgent.post('/api/v1/faqs/admin').send({
      question: 'What sizes are available?',
      answer: '1kg and 2kg pouches.',
      category: 'Products',
      displayOrder: 2,
      isPublished: true,
    });
    expect(f1.status).toBe(201);

    const f2 = await adminAgent.post('/api/v1/faqs/admin').send({
      question: 'How do I become a distributor?',
      answer: 'Submit the distributor enquiry form.',
      category: 'Distribution',
      displayOrder: 1,
      isPublished: true,
    });
    expect(f2.status).toBe(201);

    const fDraft = await adminAgent.post('/api/v1/faqs/admin').send({
      question: 'Draft FAQ',
      answer: 'Not published yet.',
      category: 'Products',
      displayOrder: 3,
      isPublished: false,
    });
    expect(fDraft.status).toBe(201);

    // Public sorted by displayOrder & published only
    const pubAll = await request(app).get('/api/v1/faqs');
    expect(pubAll.status).toBe(200);
    expect(pubAll.body.faqs.length).toBe(2);
    expect(pubAll.body.faqs[0].question).toBe('How do I become a distributor?');

    // Public category filter
    const pubCat = await request(app).get('/api/v1/faqs?category=Products');
    expect(pubCat.status).toBe(200);
    expect(pubCat.body.faqs.length).toBe(1);
    expect(pubCat.body.faqs[0].question).toBe('What sizes are available?');

    // Admin status toggle & delete
    const toggleRes = await adminAgent
      .patch(`/api/v1/faqs/admin/${fDraft.body.faq._id}/status`)
      .send({ isPublished: true });
    expect(toggleRes.status).toBe(200);
    expect(toggleRes.body.faq.isPublished).toBe(true);

    const delRes = await adminAgent.delete(`/api/v1/faqs/admin/${fDraft.body.faq._id}`);
    expect(delRes.status).toBe(200);
  });

  it('supports Newsletter subscribe/unsubscribe, search, stats, status update, delete, and CSV export', async () => {
    const sub1 = await request(app).post('/api/v1/newsletter/subscribe').send({
      email: 'Buyer@Example.com',
      name: 'Anita Verma',
      source: 'website',
    });
    expect(sub1.status).toBe(201);

    // Duplicate subscription handled gracefully
    const dup = await request(app).post('/api/v1/newsletter/subscribe').send({
      email: 'buyer@example.com',
    });
    expect(dup.status).toBe(200);
    expect(dup.body.message).toMatch(/already subscribed/i);

    // Invalid email rejected
    const bad = await request(app).post('/api/v1/newsletter/subscribe').send({
      email: 'not-an-email',
    });
    expect(bad.status).toBe(400);

    // Admin list, search & stats
    const listRes = await adminAgent.get('/api/v1/newsletter/admin');
    expect(listRes.status).toBe(200);
    expect(listRes.body.subscribers.length).toBe(1);

    const searchRes = await adminAgent.get('/api/v1/newsletter/search?q=anita');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.subscribers.length).toBe(1);

    const statsRes = await adminAgent.get('/api/v1/newsletter/stats');
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.stats.subscribed).toBe(1);

    // Public unsubscribe & admin status update
    const unsubRes = await request(app).post('/api/v1/newsletter/unsubscribe').send({
      email: 'buyer@example.com',
    });
    expect(unsubRes.status).toBe(200);

    const id = listRes.body.subscribers[0]._id;
    const reactivate = await adminAgent
      .patch(`/api/v1/newsletter/${id}/status`)
      .send({ status: 'subscribed' });
    expect(reactivate.status).toBe(200);
    expect(reactivate.body.subscriber.status).toBe('subscribed');

    // CSV export
    const exportRes = await adminAgent.get('/api/v1/newsletter/export');
    expect(exportRes.status).toBe(200);
    expect(exportRes.headers['content-type']).toContain('text/csv');
    expect(exportRes.text).toContain('buyer@example.com');

    // Delete
    const delRes = await adminAgent.delete(`/api/v1/newsletter/${id}`);
    expect(delRes.status).toBe(200);
  });

  it('supports User admin search, role/status filters, stats, details, and safe status toggling', async () => {
    const statsRes = await adminAgent.get('/api/v1/users/admin/stats');
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.stats.total).toBe(2);
    expect(statsRes.body.stats.admins).toBe(1);
    expect(statsRes.body.stats.customers).toBe(1);

    const searchRes = await adminAgent.get('/api/v1/users/admin?search=Customer&role=customer&status=active');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.users.length).toBe(1);
    expect(searchRes.body.users[0].password).toBeUndefined();

    const detailRes = await adminAgent.get(`/api/v1/users/admin/${customerUser._id}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.user.email).toBe('customer@shriindustries.com');
    expect(detailRes.body.user.password).toBeUndefined();

    // Prevent self-deactivation
    const selfRes = await adminAgent
      .patch(`/api/v1/users/admin/${adminUser._id}/status`)
      .send({ isActive: false });
    expect(selfRes.status).toBe(400);

    // Deactivate customer
    const deactRes = await adminAgent
      .patch(`/api/v1/users/admin/${customerUser._id}/status`)
      .send({ isActive: false });
    expect(deactRes.status).toBe(200);
    expect(deactRes.body.user.isActive).toBe(false);

    // Customer blocked from user admin endpoint
    const unauth = await customerAgent.get('/api/v1/users/admin');
    expect(unauth.status).toBe(403);
  });

  it('enriches categories with productCount and supports size + featured product filtering', async () => {
    const catActive = await Category.create({
      name: 'Detergent Powder',
      slug: 'detergent-powder',
      description: 'Powders',
    });
    await Category.create({
      name: 'Empty Category',
      slug: 'empty-category',
      description: 'No products',
    });

    await Product.create({
      name: 'LimeLight Detergent Powder',
      slug: 'limelight-detergent-powder',
      shortDescription: 'Bright wash',
      description: 'Full description',
      category: catActive._id,
      sizes: ['1kg', '2kg'],
      isFeatured: true,
      isPublished: true,
    });

    const activeCatsRes = await request(app).get('/api/v1/categories?onlyActive=true');
    expect(activeCatsRes.status).toBe(200);
    expect(activeCatsRes.body.categories.length).toBe(1);
    expect(activeCatsRes.body.categories[0].productCount).toBe(1);

    const prodRes = await request(app).get('/api/v1/products?size=1kg&sort=featured');
    expect(prodRes.status).toBe(200);
    expect(prodRes.body.products.length).toBe(1);
    expect(prodRes.body.products[0].name).toBe('LimeLight Detergent Powder');
  });
});
