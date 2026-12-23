const Product = require('../models/Product');
const Category = require('../models/Category');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const slugify = require('../utils/slugify');
const { uploadImageFile, deleteImageFile } = require('../utils/uploadHelper');

const parseJsonField = (value, fallback) => {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const getProducts = asyncHandler(async (req, res) => {
  const {
    search = '',
    category = '',
    size = '',
    sort = 'newest',
    featured,
    includeUnpublished,
    page = 1,
    limit = 12,
  } = req.query;

  const filter = {};
  const isAdminRequest = req.user?.role === 'admin' && includeUnpublished === 'true';
  if (!isAdminRequest) {
    filter.isPublished = true;
  }

  if (featured === 'true') {
    filter.isFeatured = true;
  }

  if (category) {
    const catDoc = await Category.findOne({
      $or: [{ slug: category }, ...(category.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: category }] : [])],
    });
    if (catDoc) {
      filter.category = catDoc._id;
    } else {
      return res.status(200).json({
        success: true,
        products: [],
        pagination: { total: 0, page: 1, pages: 1, limit: Number(limit) },
      });
    }
  }

  if (size && size.trim()) {
    filter.sizes = size.trim();
  }

  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { shortDescription: regex }, { description: regex }];
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'featured') sortOption = { isFeatured: -1, createdAt: -1 };
  if (sort === 'oldest') sortOption = { createdAt: 1 };
  if (sort === 'name_asc') sortOption = { name: 1 };
  if (sort === 'name_desc') sortOption = { name: -1 };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    products,
    pagination: {
      total,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      limit: limitNum,
    },
  });
});

const getProductBySlug = asyncHandler(async (req, res, next) => {
  const { slug } = req.params;
  const query = slug.match(/^[0-9a-fA-F]{24}$/)
    ? { $or: [{ slug }, { _id: slug }] }
    : { slug };

  const product = await Product.findOne(query).populate('category', 'name slug description');
  if (!product || (!product.isPublished && req.user?.role !== 'admin')) {
    return next(new AppError('Product not found.', 404));
  }

  res.status(200).json({
    success: true,
    product,
  });
});

const createProduct = asyncHandler(async (req, res, next) => {
  const {
    name,
    shortDescription,
    description,
    category,
    sizes,
    specifications,
    features,
    usageInstructions,
    isFeatured,
    isPublished,
  } = req.body;

  const categoryExists = await Category.findById(category);
  if (!categoryExists) {
    return next(new AppError('Selected category does not exist.', 400));
  }

  let baseSlug = slugify(name);
  let slug = baseSlug;
  let counter = 1;
  while (await Product.findOne({ slug })) {
    slug = `${baseSlug}-${counter++}`;
  }

  const uploadedImages = [];
  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      const uploaded = await uploadImageFile(file, 'shri-industries/products');
      if (uploaded) uploadedImages.push(uploaded);
    }
  }

  const product = await Product.create({
    name,
    slug,
    shortDescription,
    description,
    category,
    images: uploadedImages,
    sizes: parseJsonField(sizes, []),
    specifications: parseJsonField(specifications, []),
    features: parseJsonField(features, []),
    usageInstructions: usageInstructions || '',
    isFeatured: isFeatured === 'true' || isFeatured === true,
    isPublished: isPublished === undefined ? true : isPublished === 'true' || isPublished === true,
  });

  const populated = await product.populate('category', 'name slug');

  res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    product: populated,
  });
});

const updateProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new AppError('Product not found.', 404));
  }

  const {
    name,
    shortDescription,
    description,
    category,
    sizes,
    specifications,
    features,
    usageInstructions,
    isFeatured,
    isPublished,
    retainedImages,
  } = req.body;

  if (category) {
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return next(new AppError('Selected category does not exist.', 400));
    }
    product.category = category;
  }

  if (name && name !== product.name) {
    product.name = name;
    let baseSlug = slugify(name);
    let slug = baseSlug;
    let counter = 1;
    while (await Product.findOne({ slug, _id: { $ne: product._id } })) {
      slug = `${baseSlug}-${counter++}`;
    }
    product.slug = slug;
  }

  if (shortDescription !== undefined) product.shortDescription = shortDescription;
  if (description !== undefined) product.description = description;
  if (sizes !== undefined) product.sizes = parseJsonField(sizes, product.sizes);
  if (specifications !== undefined) {
    product.specifications = parseJsonField(specifications, product.specifications);
  }
  if (features !== undefined) product.features = parseJsonField(features, product.features);
  if (usageInstructions !== undefined) product.usageInstructions = usageInstructions;
  if (isFeatured !== undefined) {
    product.isFeatured = isFeatured === 'true' || isFeatured === true;
  }
  if (isPublished !== undefined) {
    product.isPublished = isPublished === 'true' || isPublished === true;
  }

  if (retainedImages !== undefined) {
    const kept = parseJsonField(retainedImages, []);
    const keptUrls = new Set(kept.map((img) => img.url));
    for (const existingImg of product.images) {
      if (!keptUrls.has(existingImg.url)) {
        await deleteImageFile(existingImg.publicId);
      }
    }
    product.images = kept;
  }

  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      const uploaded = await uploadImageFile(file, 'shri-industries/products');
      if (uploaded) product.images.push(uploaded);
    }
  }

  await product.save();
  const populated = await product.populate('category', 'name slug');

  res.status(200).json({
    success: true,
    message: 'Product updated successfully.',
    product: populated,
  });
});

const deleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new AppError('Product not found.', 404));
  }

  for (const img of product.images) {
    await deleteImageFile(img.publicId);
  }

  await product.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully.',
  });
});

module.exports = {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
};
