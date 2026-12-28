const mongoose = require('mongoose');

const siteContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'main',
      unique: true,
    },
    hero: {
      headline: {
        type: String,
        default: 'Powerful Cleaning. Trusted Quality.',
      },
      subtext: {
        type: String,
        default: 'Delivering innovative cleaning solutions for a cleaner, brighter tomorrow.',
      },
      badgeText: {
        type: String,
        default: 'FMCG Detergent & Cleaning Solutions',
      },
      imageUrl: {
        type: String,
        default: '',
      },
    },
    company: {
      introduction: {
        type: String,
        default:
          'Shri Industries is a detergent and cleaning products manufacturing company focused on consistent formulation quality, dependable supply, and everyday household and commercial hygiene.',
      },
      vision: {
        type: String,
        default:
          'To be a trusted household and commercial cleaning partner known for reliable performance, accessible value, and responsible manufacturing.',
      },
      mission: {
        type: String,
        default:
          'To formulate and manufacture effective, consistent, and affordable detergent and cleaning products tailored to modern Indian households and distribution partners.',
      },
      manufacturingCapabilities: {
        type: String,
        default:
          'Configure your manufacturing capabilities, batch quality controls, and production line details from the Admin Content Management panel.',
      },
      qualityCommitment: {
        type: String,
        default:
          'Every formulation is developed with a focus on stain-removal efficacy, fabric care, and batch-to-batch consistency.',
      },
      values: {
        type: [
          {
            title: { type: String, required: true },
            description: { type: String, required: true },
          },
        ],
        default: [
          {
            title: 'Quality First',
            description: 'Consistent formulations designed for dependable everyday cleaning.',
          },
          {
            title: 'Partner Trust',
            description: 'Transparent pricing, reliable dispatch, and long-term distributor support.',
          },
          {
            title: 'Continuous Improvement',
            description: 'Refining wash performance and packaging to meet evolving customer needs.',
          },
        ],
      },
      brandJourney: {
        type: String,
        default:
          'Update your brand journey and milestones directly from the Admin Dashboard as Shri Industries grows.',
      },
    },
    contact: {
      email: { type: String, default: 'info@shriindustries.com' },
      phone: { type: String, default: '+91 98765 43210' },
      address: {
        type: String,
        default: 'Industrial Area, Phase II, Shri Industries Manufacturing Unit',
      },
      mapEmbedUrl: {
        type: String,
        default:
          'https://www.google.com/maps?q=India&output=embed',
      },
      businessHours: {
        type: String,
        default: 'Mon - Sat: 9:00 AM - 6:00 PM',
      },
    },
    socialLinks: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
    statistics: {
      type: [
        {
          label: { type: String, required: true },
          value: { type: String, required: true },
          isEnabled: { type: Boolean, default: true },
        },
      ],
      default: [],
    },
    whyChoose: {
      type: [
        {
          title: { type: String, required: true },
          description: { type: String, required: true },
        },
      ],
      default: [
        {
          title: 'Quality-Focused Formulations',
          description:
            'Balanced surfactants engineered to lift tough grease, mud, and everyday stains.',
        },
        {
          title: 'Consistent Batch Quality',
          description:
            'Standardized blending and quality checks ensure dependable wash performance in every pack.',
        },
        {
          title: 'Reliable Distribution Support',
          description:
            'Structured packaging across retail and bulk SKUs for wholesalers and retailers.',
        },
        {
          title: 'Household and Commercial Solutions',
          description:
            'Effective cleaning products tailored for both everyday homes and institutional buyers.',
        },
      ],
    },
    homepageConfig: {
      featuredProductLimit: { type: Number, default: 4, min: 1, max: 12 },
      sectionVisibility: {
        trustStats: { type: Boolean, default: true },
        categories: { type: Boolean, default: true },
        featuredProducts: { type: Boolean, default: true },
        showcase: { type: Boolean, default: true },
        whyChoose: { type: Boolean, default: true },
        manufacturing: { type: Boolean, default: true },
        testimonials: { type: Boolean, default: true },
        distributorCta: { type: Boolean, default: true },
        faq: { type: Boolean, default: true },
        newsletter: { type: Boolean, default: true },
      },
    },
    testimonials: {
      type: [
        {
          name: { type: String, required: true },
          role: { type: String, default: '' },
          quote: { type: String, required: true },
        },
      ],
      default: [],
    },
    aboutPage: {
      hero: {
        badge: { type: String, default: 'About Shri Industries' },
        heading: { type: String, default: 'Powering Cleaner Homes With Trusted Quality.' },
        description: {
          type: String,
          default:
            'Shri Industries is a detergent and cleaning products manufacturer committed to delivering reliable quality, consistent formulation, and dependable supply for households and commercial needs.',
        },
        imageUrl: { type: String, default: '/images/manufacturing-facility.jpg' },
        imagePublicId: { type: String, default: '' },
        primaryCtaText: { type: String, default: 'Our Journey' },
        primaryCtaUrl: { type: String, default: '#our-story' },
        secondaryCtaText: { type: String, default: 'Manufacturing Setup' },
        secondaryCtaUrl: { type: String, default: '#manufacturing' },
      },
      story: {
        label: { type: String, default: 'Company Overview' },
        heading: { type: String, default: 'Our Story' },
        description: {
          type: String,
          default:
            'Shri Industries began with a simple goal — to deliver effective and affordable cleaning solutions for everyday needs. Over time, we have grown into a dedicated manufacturer of detergent and cleaning products serving households, retailers, and distribution partners.',
        },
        imageUrl: { type: String, default: '/images/manufacturing-facility.jpg' },
        imagePublicId: { type: String, default: '' },
        videoUrl: { type: String, default: '' },
      },
      statistics: {
        type: [
          {
            number: { type: String, required: true },
            suffix: { type: String, default: '' },
            label: { type: String, required: true },
            description: { type: String, default: '' },
          },
        ],
        default: [],
      },
      vision: {
        heading: { type: String, default: 'Our Vision' },
        description: {
          type: String,
          default:
            'To be a trusted and preferred manufacturer of cleaning products, known for quality, safety, and customer satisfaction.',
        },
        icon: { type: String, default: 'Eye' },
      },
      mission: {
        heading: { type: String, default: 'Our Mission' },
        description: {
          type: String,
          default:
            'To manufacture high-quality and reliable cleaning solutions using responsible processes, consistent formulations, and a customer-first approach.',
        },
        icon: { type: String, default: 'Target' },
      },
      manufacturing: {
        badge: { type: String, default: 'Manufacturing' },
        heading: { type: String, default: 'Manufacturing & Quality Commitment' },
        description: {
          type: String,
          default:
            'Our manufacturing combines modern equipment, structured quality checks, and well-defined processes to ensure reliable and consistent products.',
        },
        imageUrl: { type: String, default: '/images/quality-inspection.jpg' },
        imagePublicId: { type: String, default: '' },
        features: {
          type: [
            {
              title: { type: String, required: true },
              description: { type: String, default: '' },
              icon: { type: String, default: 'ShieldCheck' },
            },
          ],
          default: [
            {
              title: 'Quality Control',
              description: 'Regular checks to maintain product consistency.',
              icon: 'ShieldCheck',
            },
            {
              title: 'Proven Formulations',
              description: 'Carefully developed for everyday cleaning needs.',
              icon: 'Layers',
            },
            {
              title: 'Consistent Production',
              description: 'Reliable batch-to-batch quality and performance.',
              icon: 'FlaskConical',
            },
            {
              title: 'Dependable Supply',
              description: 'Efficient production and timely distribution support.',
              icon: 'Truck',
            },
          ],
        },
      },
      whyChoose: {
        heading: { type: String, default: 'Why Choose Shri Industries?' },
        description: {
          type: String,
          default: 'Consistent formulation quality, dependable supply, and everyday cleaning value.',
        },
        benefits: {
          type: [
            {
              title: { type: String, required: true },
              description: { type: String, default: '' },
              icon: { type: String, default: 'ShieldCheck' },
            },
          ],
          default: [
            {
              title: 'Formulation Quality',
              description: 'Effective cleaning for everyday use.',
              icon: 'FlaskConical',
            },
            {
              title: 'Consistent Batch Quality',
              description: 'Reliable performance every time.',
              icon: 'ShieldCheck',
            },
            {
              title: 'Reliable Distribution',
              description: 'Strong and growing supply network.',
              icon: 'Truck',
            },
            {
              title: 'Household & Commercial',
              description: 'Solutions for both home and business needs.',
              icon: 'Building2',
            },
          ],
        },
      },
      distributorCta: {
        badge: { type: String, default: 'Distributor Program' },
        heading: { type: String, default: 'Grow Your Business With Shri Industries' },
        description: {
          type: String,
          default:
            'Partner with us for a reliable supply of detergent and cleaning products, competitive opportunities, and dedicated support.',
        },
        imageUrl: { type: String, default: '/images/fresh-towels.jpg' },
        imagePublicId: { type: String, default: '' },
        primaryText: { type: String, default: 'Become a Distributor' },
        primaryUrl: { type: String, default: '/become-a-distributor' },
        secondaryText: { type: String, default: 'Contact Our Team' },
        secondaryUrl: { type: String, default: '/contact' },
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteContent', siteContentSchema);
