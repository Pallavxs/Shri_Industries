require('./setup');
const request = require('supertest');
const fs = require('fs');
const path = require('path');

const app = require('../src/app');
const User = require('../src/models/User');
const SiteContent = require('../src/models/SiteContent');
const { signToken } = require('../src/utils/jwt');
const { UPLOADS_DIR } = require('../src/utils/uploadHelper');

// Minimal valid 1x1 PNG buffer
const VALID_PNG_BUFFER = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex'
);

describe('About Us CMS & Image Upload APIs', () => {
  let adminToken;
  let customerToken;

  beforeEach(async () => {
    await User.deleteMany({});
    await SiteContent.deleteMany({});

    const admin = await User.create({
      name: 'CMS Admin',
      email: 'cmsadmin@test.com',
      phone: '9999999999',
      password: 'Password123!',
      role: 'admin',
      isActive: true,
    });
    const customer = await User.create({
      name: 'CMS Customer',
      email: 'cmscustomer@test.com',
      phone: '8888888888',
      password: 'Password123!',
      role: 'customer',
      isActive: true,
    });

    adminToken = signToken(admin._id.toString(), 'admin');
    customerToken = signToken(customer._id.toString(), 'customer');
  });

  it('GET /api/v1/content returns default aboutPage structure', async () => {
    const res = await request(app).get('/api/v1/content');
    expect(res.status).toBe(200);
    expect(res.body.content).toBeDefined();
    expect(res.body.content.aboutPage).toBeDefined();
    expect(res.body.content.aboutPage.hero).toBeDefined();
    expect(res.body.content.aboutPage.story).toBeDefined();
    expect(Array.isArray(res.body.content.aboutPage.statistics)).toBe(true);
  });

  it('PATCH /api/v1/content persists aboutPage updates for admin and preserves other sections', async () => {
    const payload = {
      aboutPage: {
        hero: {
          badge: 'OUR COMPANY',
          heading: 'Updated Industrial Excellence',
          description: 'Updated description persisted in MongoDB.',
          imageUrl: '/images/manufacturing-facility.jpg',
          primaryCtaText: 'Explore Story',
          primaryCtaUrl: '#company-story',
          secondaryCtaText: 'Our Plant',
          secondaryCtaUrl: '#manufacturing-commitment',
        },
        story: {
          label: 'HERITAGE',
          heading: 'Our Manufacturing Journey',
          description: 'Founded with a commitment to quality.',
          imageUrl: '/images/packaging-line.jpg',
          videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
        },
        statistics: [
          { number: '15', suffix: '+', label: 'Years Experience', description: 'Reliable manufacturing' },
        ],
        vision: { heading: 'Our Vision', description: 'Trusted across India.', icon: 'Target' },
        mission: { heading: 'Our Mission', description: 'Responsible processes.', icon: 'Eye' },
        manufacturing: {
          badge: 'PLANT & QA',
          heading: 'Strict Batch QA',
          description: 'Every batch inspected.',
          imageUrl: '/images/quality-inspection.jpg',
          features: [{ title: 'Lab Testing', description: 'Consistent pH & active matter.', icon: 'FlaskConical' }],
        },
        whyChoose: {
          heading: 'Why Partner With Us',
          description: 'Trusted by distributors.',
          benefits: [{ title: 'Timely Dispatch', description: 'Pan-India logistics.', icon: 'Truck' }],
        },
        distributorCta: {
          badge: 'DISTRIBUTOR PROGRAM',
          heading: 'Partner Today',
          description: 'Apply for regional distributorship.',
          imageUrl: '/images/fresh-towels.jpg',
          primaryText: 'Become a Distributor',
          primaryUrl: '/become-a-distributor',
          secondaryText: 'Contact Us',
          secondaryUrl: '/contact',
        },
      },
    };

    const patchRes = await request(app)
      .patch('/api/v1/content')
      .set('Cookie', [`token=${adminToken}`])
      .send(payload);

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.content.aboutPage.hero.heading).toBe('Updated Industrial Excellence');
    expect(patchRes.body.content.aboutPage.statistics).toHaveLength(1);
    expect(patchRes.body.content.aboutPage.manufacturing.features[0].title).toBe('Lab Testing');

    const getRes = await request(app).get('/api/v1/content');
    expect(getRes.status).toBe(200);
    expect(getRes.body.content.aboutPage.hero.heading).toBe('Updated Industrial Excellence');
  });

  it('rejects PATCH /api/v1/content and POST /api/v1/content/upload-image for non-admin customer with 403', async () => {
    const patchRes = await request(app)
      .patch('/api/v1/content')
      .set('Cookie', [`token=${customerToken}`])
      .send({ aboutPage: { hero: { heading: 'Hacked' } } });
    expect(patchRes.status).toBe(403);

    const uploadRes = await request(app)
      .post('/api/v1/content/upload-image')
      .set('Cookie', [`token=${customerToken}`])
      .attach('image', VALID_PNG_BUFFER, { filename: 'test.png', contentType: 'image/png' });
    expect(uploadRes.status).toBe(403);
  });

  it('POST /api/v1/content/upload-image accepts valid PNG for admin and rejects invalid buffer', async () => {
    const validRes = await request(app)
      .post('/api/v1/content/upload-image')
      .set('Cookie', [`token=${adminToken}`])
      .attach('image', VALID_PNG_BUFFER, { filename: 'about-hero.png', contentType: 'image/png' });

    expect(validRes.status).toBe(200);
    expect(validRes.body.image?.url).toBeTruthy();

    // Clean up local file if stored locally in test mode
    if (validRes.body.image.url.startsWith('/uploads/')) {
      const localName = path.basename(validRes.body.image.url);
      const localPath = path.join(UPLOADS_DIR, localName);
      if (fs.existsSync(localPath)) {
        fs.unlinkSync(localPath);
      }
    }

    const invalidRes = await request(app)
      .post('/api/v1/content/upload-image')
      .set('Cookie', [`token=${adminToken}`])
      .attach('image', Buffer.from('not-a-real-image'), { filename: 'fake.png', contentType: 'image/png' });

    expect(invalidRes.status).toBe(400);
  });
});
