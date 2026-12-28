require('./setup');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const app = require('../src/app');
const User = require('../src/models/User');
const { signToken } = require('../src/utils/jwt');
const { UPLOADS_DIR } = require('../src/utils/uploadHelper');

const VALID_PNG_BUFFER = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex'
);

describe('Auth /me User DTO & Profile Security Flow', () => {
  let customer;
  let admin;
  let customerToken;
  let adminToken;

  beforeEach(async () => {
    await User.deleteMany({});
    customer = await User.create({
      name: 'Ravi Kumar',
      email: 'ravi@example.com',
      phone: '9876543210',
      password: 'Password123!',
      role: 'customer',
      isActive: true,
    });
    admin = await User.create({
      name: 'Admin User',
      email: 'admin@shriindustries.com',
      phone: '9999999999',
      password: 'Password123!',
      role: 'admin',
      isActive: true,
      businessName: 'Shri Industries HQ',
    });

    customerToken = signToken(customer._id.toString(), 'customer');
    adminToken = signToken(admin._id.toString(), 'admin');
  });

  it('returns explicit minimal DTO on GET /api/v1/auth/me without sensitive or duplicated fields', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', [`token=${customerToken}`]);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user).toEqual({
      id: customer._id.toString(),
      name: 'Ravi Kumar',
      email: 'ravi@example.com',
      phone: '9876543210',
      role: 'customer',
      profilePicture: { url: '' },
      businessName: '',
      businessAddress: '',
      createdAt: expect.any(String),
    });

    // Sensitive, internal, or duplicated fields must not exist
    expect(res.body.user.password).toBeUndefined();
    expect(res.body.user.avatar).toBeUndefined();
    expect(res.body.user.profilePicture.publicId).toBeUndefined();
    expect(res.body.user.isActive).toBeUndefined();
    expect(res.body.user.deactivationRequested).toBeUndefined();
    expect(res.body.user.notificationPreferences).toBeUndefined();
    expect(res.body.user.updatedAt).toBeUndefined();
    expect(res.body.user.__v).toBeUndefined();
  });

  it('preserves admin role in /auth/me and blocks customer access to other user profiles', async () => {
    const adminRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', [`token=${adminToken}`]);

    expect(adminRes.status).toBe(200);
    expect(adminRes.body.user.role).toBe('admin');
    expect(adminRes.body.user.businessName).toBe('Shri Industries HQ');

    const crossUserRes = await request(app)
      .get(`/api/v1/users/admin/${admin._id}`)
      .set('Cookie', [`token=${customerToken}`]);

    expect(crossUserRes.status).toBe(403);
  });

  it('rejects invalid, expired, or missing JWT and deactivated accounts', async () => {
    const missingRes = await request(app).get('/api/v1/auth/me');
    expect(missingRes.status).toBe(401);

    const expiredToken = jwt.sign(
      { id: customer._id.toString(), role: 'customer' },
      process.env.JWT_SECRET,
      { expiresIn: -10 }
    );
    const expiredRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', [`token=${expiredToken}`]);
    expect(expiredRes.status).toBe(401);

    await User.findByIdAndUpdate(customer._id, { isActive: false });
    const deactivatedRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', [`token=${customerToken}`]);
    expect(deactivatedRes.status).toBe(403);
  });

  it('persists profile updates, prevents role escalation, and preserves omitted fields', async () => {
    const patchRes = await request(app)
      .patch('/api/v1/auth/profile')
      .set('Cookie', [`token=${customerToken}`])
      .send({
        name: 'Ravi Sharma',
        businessName: 'Sharma Enterprises',
        role: 'admin',
        isActive: false,
      });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.user.name).toBe('Ravi Sharma');
    expect(patchRes.body.user.phone).toBe('9876543210');
    expect(patchRes.body.user.businessName).toBe('Sharma Enterprises');
    expect(patchRes.body.user.role).toBe('customer');

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', [`token=${customerToken}`]);

    expect(meRes.status).toBe(200);
    expect(meRes.body.user.name).toBe('Ravi Sharma');
    expect(meRes.body.user.businessName).toBe('Sharma Enterprises');
    expect(meRes.body.user.role).toBe('customer');
  });

  it('updates and removes profilePicture cleanly without exposing publicId in /auth/me', async () => {
    const uploadRes = await request(app)
      .patch('/api/v1/users/profile-picture')
      .set('Cookie', [`token=${customerToken}`])
      .attach('profilePicture', VALID_PNG_BUFFER, { filename: 'pfp.png', contentType: 'image/png' });

    expect(uploadRes.status).toBe(200);
    expect(uploadRes.body.user.profilePicture.url).toBeTruthy();
    expect(uploadRes.body.user.profilePicture.publicId).toBeUndefined();
    expect(uploadRes.body.user.avatar).toBeUndefined();

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', [`token=${customerToken}`]);
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.profilePicture.url).toBe(uploadRes.body.user.profilePicture.url);

    const removeRes = await request(app)
      .delete('/api/v1/users/profile-picture')
      .set('Cookie', [`token=${customerToken}`]);
    expect(removeRes.status).toBe(200);
    expect(removeRes.body.user.profilePicture.url).toBe('');

    // Ensure no leftover local upload file
    if (uploadRes.body.user.profilePicture.url.startsWith('/uploads/')) {
      const localPath = path.join(UPLOADS_DIR, path.basename(uploadRes.body.user.profilePicture.url));
      if (fs.existsSync(localPath)) fs.unlinkSync(localPath);
    }
  });
});
