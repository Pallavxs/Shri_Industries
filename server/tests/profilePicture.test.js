import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { createRequire } from 'module';
import { setupTestDB, clearTestDB, teardownTestDB } from './setup.js';

const require = createRequire(import.meta.url);
const { Writable } = require('stream');
const app = require('../src/app');
const User = require('../src/models/User');
const cloudinaryConfig = require('../src/config/cloudinary');

const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
  'base64'
);

const mockCloudinarySuccess = (publicId, url) =>
  vi.spyOn(cloudinaryConfig.cloudinary.uploader, 'upload_stream').mockImplementation((opts, cb) => {
    return new Writable({
      write(chunk, enc, next) {
        next();
      },
      final(done) {
        cb(null, { secure_url: url, public_id: publicId });
        done();
      },
    });
  });

describe('Profile Picture (PFP) APIs with Mocked Cloudinary', () => {
  let customerAgent;
  let adminAgent;
  let otherUser;
  const savedEnv = {};

  beforeAll(async () => {
    await setupTestDB();
    savedEnv.name = process.env.CLOUDINARY_CLOUD_NAME;
    savedEnv.key = process.env.CLOUDINARY_API_KEY;
    savedEnv.secret = process.env.CLOUDINARY_API_SECRET;
  });

  afterAll(async () => {
    process.env.CLOUDINARY_CLOUD_NAME = savedEnv.name || '';
    process.env.CLOUDINARY_API_KEY = savedEnv.key || '';
    process.env.CLOUDINARY_API_SECRET = savedEnv.secret || '';
    await teardownTestDB();
  });

  beforeEach(async () => {
    vi.restoreAllMocks();
    await clearTestDB();

    process.env.CLOUDINARY_CLOUD_NAME = 'mock_cloud';
    process.env.CLOUDINARY_API_KEY = 'mock_key';
    process.env.CLOUDINARY_API_SECRET = 'mock_secret';

    await User.create({
      name: 'Customer One',
      email: 'customer1@example.com',
      phone: '9876543210',
      password: 'Password@123',
      role: 'customer',
      isActive: true,
    });
    otherUser = await User.create({
      name: 'Other User',
      email: 'other@example.com',
      phone: '9876543211',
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

  it('rejects unauthenticated upload/delete, unsupported formats, spoofed magic bytes, and >5MB files', async () => {
    const unauthUpload = await request(app)
      .patch('/api/v1/users/profile-picture')
      .attach('profilePicture', TINY_PNG, { filename: 'a.png', contentType: 'image/png' });
    expect(unauthUpload.status).toBe(401);

    const unauthDelete = await request(app).delete('/api/v1/users/profile-picture');
    expect(unauthDelete.status).toBe(401);

    // Unsupported MIME
    const badMime = await customerAgent
      .patch('/api/v1/users/profile-picture')
      .attach('profilePicture', Buffer.from('hello'), {
        filename: 'doc.txt',
        contentType: 'text/plain',
      });
    expect(badMime.status).toBe(400);

    // Spoofed MIME with non-image content
    const spoofed = await customerAgent
      .patch('/api/v1/users/profile-picture')
      .attach('profilePicture', Buffer.from('not-actually-a-png-file'), {
        filename: 'fake.png',
        contentType: 'image/png',
      });
    expect(spoofed.status).toBe(400);

    // > 5MB
    const bigBuffer = Buffer.alloc(5 * 1024 * 1024 + 100, 0xff);
    const tooBig = await customerAgent
      .patch('/api/v1/users/profile-picture')
      .attach('profilePicture', bigBuffer, { filename: 'big.jpg', contentType: 'image/jpeg' });
    expect(tooBig.status).toBe(400);
  });

  it('uploads, replaces, returns via /auth/me, prevents modifying other users, and removes PFP for customer & admin', async () => {
    const uploadSpy = mockCloudinarySuccess(
      'shri-industries/profile-pictures/user-1',
      'https://res.cloudinary.com/mock/image/upload/v1/pfp1.png'
    );
    const destroySpy = vi
      .spyOn(cloudinaryConfig.cloudinary.uploader, 'destroy')
      .mockResolvedValue({ result: 'ok' });

    // Upload 1 (pass another userId in body -> must be ignored)
    const up1 = await customerAgent
      .patch('/api/v1/users/profile-picture')
      .field('userId', String(otherUser._id))
      .attach('profilePicture', TINY_PNG, { filename: 'pfp1.png', contentType: 'image/png' });

    expect(up1.status).toBe(200);
    expect(up1.body.user.profilePicture.url).toBe(
      'https://res.cloudinary.com/mock/image/upload/v1/pfp1.png'
    );

    // Other user's profilePicture must remain empty
    const otherCheck = await User.findById(otherUser._id);
    expect(otherCheck.profilePicture?.url || '').toBe('');

    // Verify /auth/me returns updated picture
    const meRes = await customerAgent.get('/api/v1/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.profilePicture.url).toBe(
      'https://res.cloudinary.com/mock/image/upload/v1/pfp1.png'
    );

    // Replace with Upload 2 -> must destroy old publicId
    uploadSpy.mockRestore();
    const uploadSpy2 = mockCloudinarySuccess(
      'shri-industries/profile-pictures/user-2',
      'https://res.cloudinary.com/mock/image/upload/v2/pfp2.png'
    );
    const up2 = await customerAgent
      .patch('/api/v1/users/profile-picture')
      .attach('profilePicture', TINY_PNG, { filename: 'pfp2.png', contentType: 'image/png' });
    expect(up2.status).toBe(200);
    expect(destroySpy).toHaveBeenCalledWith('shri-industries/profile-pictures/user-1');

    // Remove picture
    const delRes = await customerAgent.delete('/api/v1/users/profile-picture');
    expect(delRes.status).toBe(200);
    expect(delRes.body.user.profilePicture.url).toBe('');
    expect(destroySpy).toHaveBeenCalledWith('shri-industries/profile-pictures/user-2');

    // Admin account upload
    const adminUp = await adminAgent
      .patch('/api/v1/users/profile-picture')
      .attach('profilePicture', TINY_PNG, { filename: 'admin.png', contentType: 'image/png' });
    expect(adminUp.status).toBe(200);
    expect(adminUp.body.user.role).toBe('admin');
    expect(adminUp.body.user.profilePicture.url).toBeTruthy();

    uploadSpy2.mockRestore();
  });

  it('handles Cloudinary upload and deletion failures gracefully', async () => {
    vi.spyOn(cloudinaryConfig.cloudinary.uploader, 'upload_stream').mockImplementationOnce(
      (opts, cb) =>
        new Writable({
          write(chunk, enc, next) {
            next();
          },
          final(done) {
            cb(new Error('Cloudinary upload outage'));
            done();
          },
        })
    );

    const errUpload = await customerAgent
      .patch('/api/v1/users/profile-picture')
      .attach('profilePicture', TINY_PNG, { filename: 'fail.png', contentType: 'image/png' });
    expect(errUpload.status).toBe(500);

    // Deletion failure should not crash user removal
    await User.findOneAndUpdate(
      { email: 'customer1@example.com' },
      { profilePicture: { url: 'https://res.cloudinary.com/mock/old.png', publicId: 'old-id' } }
    );
    vi.spyOn(cloudinaryConfig.cloudinary.uploader, 'destroy').mockRejectedValueOnce(
      new Error('Cloudinary delete error')
    );

    const delRes = await customerAgent.delete('/api/v1/users/profile-picture');
    expect(delRes.status).toBe(200);
    expect(delRes.body.user.profilePicture.url).toBe('');
  });
});
