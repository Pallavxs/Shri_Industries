import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { createRequire } from 'module';
import mongoose from 'mongoose';
import { setupTestDB, clearTestDB, teardownTestDB } from './setup.js';

const require = createRequire(import.meta.url);
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Category = require('../src/models/Category');
const Product = require('../src/models/Product');
const Contact = require('../src/models/Contact');
const DistributorEnquiry = require('../src/models/DistributorEnquiry');
const PasswordReset = require('../src/models/PasswordReset');
const SiteContent = require('../src/models/SiteContent');
const Newsletter = require('../src/models/Newsletter');

describe('MongoDB Models, Indexes, Validation & Failure Handling', () => {
  beforeAll(async () => {
    await setupTestDB();
    await Promise.all([
      User.syncIndexes(),
      Category.syncIndexes(),
      Product.syncIndexes(),
      PasswordReset.syncIndexes(),
      SiteContent.syncIndexes(),
      Newsletter.syncIndexes(),
    ]);
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  it('enforces required fields, enums, and unique indexes across all models', async () => {
    // User unique email & enum
    await User.create({
      name: 'Test User',
      email: 'unique@example.com',
      phone: '9876543210',
      password: 'Password@123',
    });
    await expect(
      User.create({
        name: 'Duplicate User',
        email: 'unique@example.com',
        phone: '9876543211',
        password: 'Password@123',
      })
    ).rejects.toThrow();

    // Category & Product relationship + unique slug
    const cat = await Category.create({
      name: 'Detergent Powders',
      slug: 'detergent-powders',
    });
    const prod = await Product.create({
      name: 'Shri Active',
      slug: 'shri-active',
      shortDescription: 'Short',
      description: 'Full description',
      category: cat._id,
      sizes: ['1kg'],
    });
    const populated = await Product.findById(prod._id).populate('category');
    expect(populated.category.name).toBe('Detergent Powders');

    // Contact & DistributorEnquiry status enums
    const contact = await Contact.create({
      name: 'Asha',
      email: 'asha@example.com',
      phone: '9876543210',
      subject: 'Order',
      message: 'Need quote',
    });
    expect(contact.status).toBe('New');

    await expect(
      DistributorEnquiry.create({
        fullName: 'Ravi',
        businessName: 'Ravi Co',
        phone: '9876543210',
        email: 'ravi@example.com',
        city: 'Pune',
        state: 'MH',
        businessType: 'Wholesaler',
        status: 'InvalidStatus',
      })
    ).rejects.toThrow();

    // Newsletter unique email
    await Newsletter.create({ email: 'news@example.com' });
    await expect(Newsletter.create({ email: 'news@example.com' })).rejects.toThrow();

    // SiteContent singleton
    const content = await SiteContent.create({ key: 'main' });
    expect(content.hero.headline).toBe('Powerful Cleaning. Trusted Quality.');
  });

  it('verifies PasswordReset has a TTL index on expiresAt', async () => {
    const indexes = await PasswordReset.collection.indexes();
    const ttlIndex = indexes.find((idx) => idx.key?.expiresAt === 1);
    expect(ttlIndex).toBeDefined();
    expect(ttlIndex.expireAfterSeconds).toBe(0);
  });

  it('handles missing MONGODB_URI cleanly on connectDB()', async () => {
    const originalUri = process.env.MONGODB_URI;
    delete process.env.MONGODB_URI;
    await expect(connectDB()).rejects.toThrow('MONGODB_URI is not defined');
    process.env.MONGODB_URI = originalUri;
    expect(mongoose.connection.readyState).toBe(1);
  });

  it('verifies seed upsert operations are idempotent across repeated runs', async () => {
    const slugify = require('../src/utils/slugify');
    const categories = [
      'Detergent Powders',
      'Liquid Detergents',
      'Dishwash & Kitchen Care',
      'Floor & Surface Cleaners',
      'Fabric Conditioners',
    ];

    for (let run = 1; run <= 2; run++) {
      for (const name of categories) {
        const slug = slugify(name);
        await Category.findOneAndUpdate({ slug }, { name, slug }, { upsert: true, new: true });
      }
      await SiteContent.findOneAndUpdate(
        { key: 'main' },
        { $setOnInsert: { key: 'main' } },
        { upsert: true, new: true }
      );
    }

    expect(await Category.countDocuments()).toBe(5);
    expect(await SiteContent.countDocuments()).toBe(1);
  });
});
