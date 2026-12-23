import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { setupTestDB, clearTestDB, teardownTestDB } from './setup.js';

const require = createRequire(import.meta.url);
const app = require('../src/app');
const User = require('../src/models/User');
const cloudinaryConfig = require('../src/config/cloudinary');

// Minimal valid 1x1 PNG buffer
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

describe('Catalog, Search/Filter/Pagination & Image Uploads', () => {
  let adminAgent;
  let savedCloudinaryEnv;

  beforeAll(async () => {
    await setupTestDB();
    savedCloudinaryEnv = {
      name: process.env.CLOUDINARY_CLOUD_NAME,
      key: process.env.CLOUDINARY_API_KEY,
      secret: process.env.CLOUDINARY_API_SECRET,
    };
  });

  afterAll(async () => {
    process.env.CLOUDINARY_CLOUD_NAME = savedCloudinaryEnv.name || '';
    process.env.CLOUDINARY_API_KEY = savedCloudinaryEnv.key || '';
    process.env.CLOUDINARY_API_SECRET = savedCloudinaryEnv.secret || '';
    await teardownTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    // Test local development fallback by default (no external network flakiness)
    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;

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

  it('creates categories, uploads product images (local fallback), rejects >5MB and invalid MIME, and cleans up on delete', async () => {
    const catRes = await adminAgent
      .post('/api/v1/categories')
      .field('name', 'Liquid Detergents')
      .field('description', 'Machine wash liquids');
    expect(catRes.status).toBe(201);
    const categoryId = catRes.body.category._id;

    // Reject invalid file mime type
    const badFileRes = await adminAgent
      .post('/api/v1/products')
      .field('name', 'Bad File Product')
      .field('shortDescription', 'Short')
      .field('description', 'Desc')
      .field('category', categoryId)
      .attach('images', Buffer.from('not an image'), {
        filename: 'test.txt',
        contentType: 'text/plain',
      });
    expect(badFileRes.status).toBe(400);

    // Reject oversized file (>5MB)
    const oversizedBuffer = Buffer.alloc(5 * 1024 * 1024 + 1024, 0);
    const bigFileRes = await adminAgent
      .post('/api/v1/products')
      .field('name', 'Big File Product')
      .field('shortDescription', 'Short')
      .field('description', 'Desc')
      .field('category', categoryId)
      .attach('images', oversizedBuffer, {
        filename: 'huge.png',
        contentType: 'image/png',
      });
    expect(bigFileRes.status).toBe(400);
    expect(bigFileRes.body.message).toContain('5MB');

    // Upload valid PNG images (multi-image)
    const prodRes = await adminAgent
      .post('/api/v1/products')
      .field('name', 'Shri Matic Liquid')
      .field('shortDescription', 'Low-foam liquid detergent')
      .field('description', 'Full description of Shri Matic Liquid')
      .field('category', categoryId)
      .field('sizes', JSON.stringify(['500ml', '1L']))
      .field('features', JSON.stringify(['Low foam', 'Color safe']))
      .field('isFeatured', 'true')
      .field('isPublished', 'true')
      .attach('images', TINY_PNG, { filename: 'front.png', contentType: 'image/png' })
      .attach('images', TINY_PNG, { filename: 'back.png', contentType: 'image/png' });

    expect(prodRes.status).toBe(201);
    expect(prodRes.body.product.images).toHaveLength(2);
    const uploadedUrl = prodRes.body.product.images[0].url;
    expect(uploadedUrl).toMatch(/^\/uploads\//);

    // Verify uploaded image is served
    const imgFetch = await request(app).get(uploadedUrl);
    expect(imgFetch.status).toBe(200);

    // Prevent deleting category while products reference it
    const catDeleteFail = await adminAgent.delete(`/api/v1/categories/${categoryId}`);
    expect(catDeleteFail.status).toBe(400);

    // Delete product and verify local uploaded files are removed
    const prodId = prodRes.body.product._id;
    const delRes = await adminAgent.delete(`/api/v1/products/${prodId}`);
    expect(delRes.status).toBe(200);

    const localFilePath = path.join(process.cwd(), 'uploads', path.basename(uploadedUrl));
    expect(fs.existsSync(localFilePath)).toBe(false);
  });

  it('supports Cloudinary upload when configured and handles Cloudinary errors gracefully', async () => {
    if (!savedCloudinaryEnv.name || !savedCloudinaryEnv.key || !savedCloudinaryEnv.secret) {
      return;
    }

    process.env.CLOUDINARY_CLOUD_NAME = savedCloudinaryEnv.name;
    process.env.CLOUDINARY_API_KEY = savedCloudinaryEnv.key;
    process.env.CLOUDINARY_API_SECRET = savedCloudinaryEnv.secret;

    const catRes = await adminAgent
      .post('/api/v1/categories')
      .field('name', 'Cloudinary Test Cat');
    const categoryId = catRes.body.category._id;

    // Upload real 1x1 PNG to Cloudinary & delete it immediately
    const prodRes = await adminAgent
      .post('/api/v1/products')
      .field('name', 'Cloudinary Verified Product')
      .field('shortDescription', 'Short')
      .field('description', 'Full description')
      .field('category', categoryId)
      .attach('images', TINY_PNG, { filename: 'cloud.png', contentType: 'image/png' });

    expect(prodRes.status).toBe(201);
    expect(prodRes.body.product.images[0].url).toMatch(/^https:\/\/res\.cloudinary\.com\//);

    const delRes = await adminAgent.delete(`/api/v1/products/${prodRes.body.product._id}`);
    expect(delRes.status).toBe(200);

    // Verify Cloudinary error handling
    const spy = vi
      .spyOn(cloudinaryConfig.cloudinary.uploader, 'upload_stream')
      .mockImplementationOnce((opts, cb) => {
        const { Writable } = require('stream');
        return new Writable({
          write(chunk, enc, next) {
            next();
          },
          final(done) {
            cb(new Error('Simulated Cloudinary failure'));
            done();
          },
        });
      });

    const errRes = await adminAgent
      .post('/api/v1/products')
      .field('name', 'Cloudinary Error Product')
      .field('shortDescription', 'Short')
      .field('description', 'Desc')
      .field('category', categoryId)
      .attach('images', TINY_PNG, { filename: 'err.png', contentType: 'image/png' });

    expect(errRes.status).toBe(500);
    spy.mockRestore();
  });

  it('supports search, category filter, sorting, pagination, and unpublished product hiding', async () => {
    const catRes = await adminAgent
      .post('/api/v1/categories')
      .field('name', 'Detergent Powders');
    const categoryId = catRes.body.category._id;

    for (const item of [
      { name: 'Alpha Powder', isPublished: true, isFeatured: true },
      { name: 'Beta Powder', isPublished: true, isFeatured: false },
      { name: 'Gamma Draft', isPublished: false, isFeatured: false },
    ]) {
      await adminAgent
        .post('/api/v1/products')
        .field('name', item.name)
        .field('shortDescription', `${item.name} short`)
        .field('description', `${item.name} full`)
        .field('category', categoryId)
        .field('isPublished', String(item.isPublished))
        .field('isFeatured', String(item.isFeatured));
    }

    // Public list hides unpublished
    const publicList = await request(app).get('/api/v1/products?sort=name_asc&limit=1&page=1');
    expect(publicList.status).toBe(200);
    expect(publicList.body.products).toHaveLength(1);
    expect(publicList.body.products[0].name).toBe('Alpha Powder');
    expect(publicList.body.pagination.total).toBe(2);
    expect(publicList.body.pagination.pages).toBe(2);

    // Search
    const searchRes = await request(app).get('/api/v1/products?search=Beta');
    expect(searchRes.body.products).toHaveLength(1);
    expect(searchRes.body.products[0].name).toBe('Beta Powder');

    // Unpublished slug returns 404 to public
    const draftRes = await request(app).get('/api/v1/products/gamma-draft');
    expect(draftRes.status).toBe(404);

    // Admin sees unpublished when includeUnpublished=true
    const adminList = await adminAgent.get('/api/v1/products?includeUnpublished=true');
    expect(adminList.body.products).toHaveLength(3);
  });
});
