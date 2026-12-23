import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createRequire } from 'module';
import { setupTestDB, clearTestDB, teardownTestDB } from './setup.js';

const require = createRequire(import.meta.url);
const app = require('../src/app');
const User = require('../src/models/User');
const Category = require('../src/models/Category');
const Product = require('../src/models/Product');

describe('CMS, Testimonials, FAQs, Newsletter & Catalog Extensions', () => {
  let adminAgent;
  let customerAgent;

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
    await User.create({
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

  it('moderates public testimonials and restricts admin testimonial routes', async () => {
    // Public feedback submission creates unpublished testimonial
    const submitRes = await request(app).post('/api/v1/testimonials/submit').send({
      name: 'Ramesh Traders',
      customerType: 'Distributor',
      location: 'Bhopal',
      rating: 5,
      message: 'Consistent detergent quality and timely dispatch.',
    });
    expect(submitRes.status).toBe(201);
    expect(submitRes.body.testimonial.isPublished).toBe(false);

    // Public list must NOT show unpublished testimonial
    const publicBefore = await request(app).get('/api/v1/testimonials');
    expect(publicBefore.status).toBe(200);
    expect(publicBefore.body.testimonials.length).toBe(0);

    // Customer cannot access admin testimonials
    const forbiddenRes = await customerAgent.get('/api/v1/testimonials/admin');
    expect(forbiddenRes.status).toBe(403);

    // Admin publishes & features testimonial
    const id = submitRes.body.testimonial._id;
    const publishRes = await adminAgent
      .patch(`/api/v1/testimonials/${id}`)
      .send({ isPublished: true, isFeatured: true });
    expect(publishRes.status).toBe(200);
    expect(publishRes.body.testimonial.isPublished).toBe(true);
    expect(publishRes.body.testimonial.isFeatured).toBe(true);

    // Now visible publicly
    const publicAfter = await request(app).get('/api/v1/testimonials');
    expect(publicAfter.status).toBe(200);
    expect(publicAfter.body.testimonials.length).toBe(1);
    expect(publicAfter.body.testimonials[0].name).toBe('Ramesh Traders');

    // Admin deletes testimonial
    const delRes = await adminAgent.delete(`/api/v1/testimonials/${id}`);
    expect(delRes.status).toBe(200);
  });

  it('manages FAQs with ordering and published-only public visibility', async () => {
    const f1 = await adminAgent.post('/api/v1/faqs').send({
      question: 'Second by order',
      answer: 'Answer 2',
      order: 2,
      isPublished: true,
    });
    expect(f1.status).toBe(201);

    const f2 = await adminAgent.post('/api/v1/faqs').send({
      question: 'First by order',
      answer: 'Answer 1',
      order: 1,
      isPublished: true,
    });
    expect(f2.status).toBe(201);

    const fHidden = await adminAgent.post('/api/v1/faqs').send({
      question: 'Draft FAQ',
      answer: 'Hidden',
      order: 3,
      isPublished: false,
    });
    expect(fHidden.status).toBe(201);

    // Public sees only published FAQs sorted by order
    const publicFaqs = await request(app).get('/api/v1/faqs');
    expect(publicFaqs.status).toBe(200);
    expect(publicFaqs.body.faqs.length).toBe(2);
    expect(publicFaqs.body.faqs[0].question).toBe('First by order');

    // Customer cannot create FAQ
    const forbidden = await customerAgent.post('/api/v1/faqs').send({
      question: 'Hack',
      answer: 'Nope',
    });
    expect(forbidden.status).toBe(403);
  });

  it('lists and exports newsletter subscribers for authorized admins only', async () => {
    await request(app).post('/api/v1/newsletter/subscribe').send({
      email: 'buyer@example.com',
    });

    const unauth = await customerAgent.get('/api/v1/newsletter');
    expect(unauth.status).toBe(403);

    const listRes = await adminAgent.get('/api/v1/newsletter');
    expect(listRes.status).toBe(200);
    expect(listRes.body.subscribers.length).toBe(1);
    expect(listRes.body.subscribers[0].email).toBe('buyer@example.com');

    const exportRes = await adminAgent.get('/api/v1/newsletter/export');
    expect(exportRes.status).toBe(200);
    expect(exportRes.headers['content-type']).toContain('text/csv');
    expect(exportRes.text).toContain('buyer@example.com');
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
