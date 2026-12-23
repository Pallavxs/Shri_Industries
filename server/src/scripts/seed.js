require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Category = require('../models/Category');
const Product = require('../models/Product');
const SiteContent = require('../models/SiteContent');
const slugify = require('../utils/slugify');

const categoriesData = [
  {
    name: 'Detergent Powders',
    description: 'High-efficiency enzyme-powered washing powders for bucket and machine wash.',
  },
  {
    name: 'Liquid Detergents',
    description: 'Concentrated low-foam and high-foam liquid laundry formulations for fabric care.',
  },
  {
    name: 'Dishwash & Kitchen Care',
    description: 'Grease-cutting dishwashing liquids, gels, and scouring bars with gentle skin care.',
  },
  {
    name: 'Floor & Surface Cleaners',
    description: 'Disinfectant floor cleaners and multi-surface solutions for home and commercial hygiene.',
  },
  {
    name: 'Fabric Conditioners',
    description: 'Long-lasting fragrance and softness enhancers for everyday garments.',
  },
];

const buildProducts = (categoryMap) => [
  {
    name: 'Shri Active Clean Detergent Powder',
    shortDescription: 'Deep-penetrating stain removal powder formulated for tough everyday dirt.',
    description:
      'Shri Active Clean Detergent Powder combines active oxygen brighteners with targeted stain-lifting surfactants to remove grease, mud, and food stains in a single wash while keeping whites bright and colors vibrant.',
    category: categoryMap['detergent-powders'],
    sizes: ['500g', '1kg', '3kg', '5kg', '25kg Bulk'],
    features: [
      'Fast-dissolving granules leave zero white residue',
      'Effective in both hard and soft water',
      'Fresh citrus-floral fragrance after every wash',
      'Gentle on hands during bucket washing',
    ],
    specifications: [
      { label: 'Form', value: 'Free-flowing spray-dried powder' },
      { label: 'Wash Compatibility', value: 'Bucket & Semi-Automatic Machine' },
      { label: 'Water Type', value: 'Hard & Soft Water' },
      { label: 'Shelf Life', value: '24 Months' },
    ],
    usageInstructions:
      'Dissolve 1 scoop (approx. 35g) in half a bucket of water for normal loads. Soak heavily soiled garments for 20 minutes before washing and rinsing thoroughly.',
    isFeatured: true,
    isPublished: true,
  },
  {
    name: 'Shri Matic Pro Liquid Detergent',
    shortDescription: 'Low-foam concentrated liquid detergent engineered for front and top-load washing machines.',
    description:
      'Designed specifically for modern automatic washing machines, Shri Matic Pro Liquid Detergent dissolves instantly in cold and warm cycles without leaving residue on dark fabrics or machine drums.',
    category: categoryMap['liquid-detergents'],
    sizes: ['500ml', '1L', '2L', '5L Jerrycan'],
    features: [
      'Controlled low-foam formula protects machine motors',
      'Color-guard technology prevents fading',
      'pH-balanced for delicate and everyday fabrics',
      'Built-in measuring cap for accurate dosing',
    ],
    specifications: [
      { label: 'Form', value: 'Concentrated Liquid' },
      { label: 'Wash Compatibility', value: 'Front-Load & Top-Load Automatic' },
      { label: 'pH Level', value: 'Neutral / Balanced' },
      { label: 'Shelf Life', value: '24 Months' },
    ],
    usageInstructions:
      'Use 1 capful (40ml) for a regular 6-7kg machine load. For stubborn collar or cuff stains, apply a small drop directly before starting the cycle.',
    isFeatured: true,
    isPublished: true,
  },
  {
    name: 'Shri Sparkle Lemon Dishwash Gel',
    shortDescription: 'Concentrated grease-cutting dishwash gel with natural lemon freshness.',
    description:
      'Shri Sparkle Lemon Dishwash Gel cuts through burnt-on oil, masala stains, and sticky grease on stainless steel, ceramic, and non-stick cookware with just a few drops.',
    category: categoryMap['dishwash-kitchen-care'],
    sizes: ['250ml', '500ml', '750ml', '5L Bulk'],
    features: [
      'High-concentration formula: one spoon cleans a full sink',
      'Rinses clean without leaving soapy film',
      'Pleasant lemon zest aroma removes food odors',
      'Safe for non-stick and glassware',
    ],
    specifications: [
      { label: 'Form', value: 'Viscous Gel' },
      { label: 'Fragrance', value: 'Fresh Lemon' },
      { label: 'Surface Compatibility', value: 'Steel, Glass, Ceramic, Non-Stick' },
      { label: 'Shelf Life', value: '24 Months' },
    ],
    usageInstructions:
      'Dilute 1 teaspoon (5ml) of gel in a small bowl of water. Dip a scrub pad, lather over utensils, and rinse with clean water.',
    isFeatured: true,
    isPublished: true,
  },
  {
    name: 'Shri PineGuard Surface & Floor Cleaner',
    shortDescription: 'Multi-surface disinfectant floor cleaner with long-lasting pine freshness.',
    description:
      'Formulated for homes, offices, and institutional spaces, Shri PineGuard removes grime, footprints, and household germs while leaving floors streak-free and pleasantly scented.',
    category: categoryMap['floor-surface-cleaners'],
    sizes: ['500ml', '1L', '5L Can'],
    features: [
      'Streak-free shine on marble, tile, granite, and vinyl',
      'Eliminates everyday surface dirt and odors',
      'Non-sticky quick-dry finish',
    ],
    specifications: [
      { label: 'Form', value: 'Liquid Concentrate' },
      { label: 'Fragrance', value: 'Crisp Pine' },
      { label: 'Dilution Ratio', value: '15ml per 4L water' },
      { label: 'Shelf Life', value: '24 Months' },
    ],
    usageInstructions:
      'Mix 15ml (half capful) in half a bucket (4 liters) of water and mop the floor normally. No rinsing required.',
    isFeatured: true,
    isPublished: true,
  },
  {
    name: 'Shri SoftTouch Fabric Conditioner',
    shortDescription: 'After-wash fabric softener that restores garment softness and fresh scent.',
    description:
      'Shri SoftTouch coats fabric fibers with conditioning agents that reduce static cling, ease ironing, and impart a gentle all-day freshness to towels, linens, and daily wear.',
    category: categoryMap['fabric-conditioners'],
    sizes: ['200ml', '500ml', '1L'],
    features: [
      'Reduces wrinkles and makes ironing easier',
      'Keeps towels plush and breathable',
      'Micro-encapsulated freshness',
    ],
    specifications: [
      { label: 'Form', value: 'Creamy Liquid' },
      { label: 'Fragrance', value: 'Morning Breeze' },
      { label: 'Compatibility', value: 'Bucket & Washing Machine' },
      { label: 'Shelf Life', value: '18 Months' },
    ],
    usageInstructions:
      'Add half a capful to the final rinse water or pour into the washing machine softener dispenser. Do not pour directly onto dry clothes.',
    isFeatured: false,
    isPublished: true,
  },
  {
    name: 'Shri Ultra White Detergent Bar',
    shortDescription: 'Firm, long-lasting detergent bar for targeted collar, cuff, and spot cleaning.',
    description:
      'Shri Ultra White Detergent Bar is compact, low-mush, and formulated to tackle stubborn collar and cuff grime without crumbling in wet soap dishes.',
    category: categoryMap['detergent-powders'],
    sizes: ['150g', '250g', 'Pack of 4'],
    features: [
      'Low-soggy formula lasts longer in wet conditions',
      'Targeted stain removal on collars and cuffs',
      'Brightening agents for crisp whites',
    ],
    specifications: [
      { label: 'Form', value: 'Solid Extruded Bar' },
      { label: 'Use Case', value: 'Pre-treatment & Hand Wash' },
      { label: 'Shelf Life', value: '24 Months' },
    ],
    usageInstructions:
      'Wet the stained area, rub Shri Ultra White Bar directly on the spot, scrub lightly with a brush or hands, and rinse.',
    isFeatured: false,
    isPublished: true,
  },
];

const runSeed = async () => {
  try {
    await connectDB();
    console.log('Seeding categories...');

    const categoryMap = {};
    for (const cat of categoriesData) {
      const slug = slugify(cat.name);
      const doc = await Category.findOneAndUpdate(
        { slug },
        { name: cat.name, slug, description: cat.description },
        { upsert: true, new: true }
      );
      categoryMap[slug] = doc._id;
    }

    console.log('Seeding sample products...');
    const products = buildProducts(categoryMap);
    for (const prod of products) {
      const slug = slugify(prod.name);
      await Product.findOneAndUpdate(
        { slug },
        { ...prod, slug },
        { upsert: true, new: true }
      );
    }

    console.log('Ensuring default site content...');
    await SiteContent.findOneAndUpdate(
      { key: 'main' },
      { $setOnInsert: { key: 'main' } },
      { upsert: true, new: true }
    );

    console.log('Seed completed successfully.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
};

runSeed();
