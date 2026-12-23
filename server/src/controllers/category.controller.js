const Category = require('../models/Category');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const slugify = require('../utils/slugify');
const { uploadImageFile, deleteImageFile } = require('../utils/uploadHelper');

const getCategories = asyncHandler(async (req, res) => {
  const { onlyActive } = req.query;
  const [categories, counts] = await Promise.all([
    Category.find().sort({ name: 1 }).lean(),
    Product.aggregate([
      { $match: { isPublished: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  let enriched = categories.map((cat) => ({
    ...cat,
    productCount: countMap.get(String(cat._id)) || 0,
  }));

  if (onlyActive === 'true') {
    enriched = enriched.filter((cat) => cat.productCount > 0);
  }

  res.status(200).json({
    success: true,
    categories: enriched,
  });
});

const createCategory = asyncHandler(async (req, res, next) => {
  const { name, description } = req.body;
  const slug = slugify(name);

  const existing = await Category.findOne({ $or: [{ name: name.trim() }, { slug }] });
  if (existing) {
    return next(new AppError('Category with this name already exists.', 409));
  }

  let image = { url: '', publicId: '' };
  if (req.file) {
    image = await uploadImageFile(req.file, 'shri-industries/categories');
  }

  const category = await Category.create({
    name: name.trim(),
    slug,
    description: description || '',
    image,
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    category,
  });
});

const updateCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return next(new AppError('Category not found.', 404));
  }

  const { name, description } = req.body;
  if (name && name.trim() !== category.name) {
    const newSlug = slugify(name);
    const conflict = await Category.findOne({
      $or: [{ name: name.trim() }, { slug: newSlug }],
      _id: { $ne: category._id },
    });
    if (conflict) {
      return next(new AppError('Another category with this name already exists.', 409));
    }
    category.name = name.trim();
    category.slug = newSlug;
  }

  if (description !== undefined) {
    category.description = description;
  }

  if (req.file) {
    if (category.image?.publicId) {
      await deleteImageFile(category.image.publicId);
    }
    category.image = await uploadImageFile(req.file, 'shri-industries/categories');
  }

  await category.save();

  res.status(200).json({
    success: true,
    message: 'Category updated successfully.',
    category,
  });
});

const deleteCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return next(new AppError('Category not found.', 404));
  }

  const productsUsingCategory = await Product.countDocuments({ category: category._id });
  if (productsUsingCategory > 0) {
    return next(
      new AppError(
        `Cannot delete category while ${productsUsingCategory} product(s) are assigned to it.`,
        400
      )
    );
  }

  if (category.image?.publicId) {
    await deleteImageFile(category.image.publicId);
  }

  await category.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Category deleted successfully.',
  });
});

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
