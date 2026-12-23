const mongoose = require('mongoose');
const Faq = require('../models/Faq');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getPublishedFaqs = asyncHandler(async (req, res) => {
  const { category = '' } = req.query;
  const filter = { isPublished: true };
  if (category && category.trim() && category !== 'All') {
    filter.category = category.trim();
  }

  const [faqs, categories] = await Promise.all([
    Faq.find(filter).sort({ displayOrder: 1, createdAt: 1 }),
    Faq.distinct('category', { isPublished: true }),
  ]);

  res.status(200).json({
    success: true,
    faqs,
    categories: categories.filter(Boolean).sort(),
  });
});

const getAllFaqsAdmin = asyncHandler(async (req, res) => {
  const { search = '', category = '', status = '', page = 1, limit = 50 } = req.query;
  const filter = {};

  if (category && category.trim() && category !== 'All') {
    filter.category = category.trim();
  }
  if (status === 'published') filter.isPublished = true;
  if (status === 'draft') filter.isPublished = false;

  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ question: regex }, { answer: regex }, { category: regex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
  const skip = (pageNum - 1) * limitNum;

  const [faqs, total, totalAll, publishedCount, categories] = await Promise.all([
    Faq.find(filter).sort({ displayOrder: 1, createdAt: 1 }).skip(skip).limit(limitNum),
    Faq.countDocuments(filter),
    Faq.countDocuments(),
    Faq.countDocuments({ isPublished: true }),
    Faq.distinct('category'),
  ]);

  res.status(200).json({
    success: true,
    faqs,
    categories: categories.filter(Boolean).sort(),
    stats: {
      total: totalAll,
      published: publishedCount,
      draft: totalAll - publishedCount,
    },
    pagination: {
      total,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      limit: limitNum,
    },
  });
});

const getFaqByIdAdmin = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid FAQ ID.', 400));
  }
  const faq = await Faq.findById(req.params.id);
  if (!faq) {
    return next(new AppError('FAQ not found.', 404));
  }
  res.status(200).json({ success: true, faq });
});

const createFaqAdmin = asyncHandler(async (req, res, next) => {
  const { question, answer, category, displayOrder, order, isPublished } = req.body;
  if (!question?.trim() || !answer?.trim()) {
    return next(new AppError('Question and answer are required.', 400));
  }

  const rawOrder = displayOrder !== undefined ? displayOrder : order;
  const faq = await Faq.create({
    question: question.trim(),
    answer: answer.trim(),
    category: category ? String(category).trim() : 'General',
    displayOrder: Number.isFinite(Number(rawOrder)) ? Number(rawOrder) : 0,
    isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
  });

  res.status(201).json({
    success: true,
    message: 'FAQ created successfully.',
    faq,
  });
});

const updateFaqAdmin = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid FAQ ID.', 400));
  }
  const faq = await Faq.findById(req.params.id);
  if (!faq) {
    return next(new AppError('FAQ not found.', 404));
  }

  const { question, answer, category, displayOrder, order, isPublished } = req.body;
  if (question !== undefined) faq.question = String(question).trim();
  if (answer !== undefined) faq.answer = String(answer).trim();
  if (category !== undefined) faq.category = String(category).trim() || 'General';
  const rawOrder = displayOrder !== undefined ? displayOrder : order;
  if (rawOrder !== undefined && Number.isFinite(Number(rawOrder))) {
    faq.displayOrder = Number(rawOrder);
  }
  if (isPublished !== undefined) faq.isPublished = Boolean(isPublished);

  await faq.save();

  res.status(200).json({
    success: true,
    message: 'FAQ updated successfully.',
    faq,
  });
});

const toggleFaqStatusAdmin = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid FAQ ID.', 400));
  }
  const faq = await Faq.findById(req.params.id);
  if (!faq) {
    return next(new AppError('FAQ not found.', 404));
  }

  faq.isPublished =
    typeof req.body.isPublished === 'boolean' ? req.body.isPublished : !faq.isPublished;
  await faq.save();

  res.status(200).json({
    success: true,
    message: `FAQ ${faq.isPublished ? 'published' : 'unpublished'} successfully.`,
    faq,
  });
});

const deleteFaqAdmin = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid FAQ ID.', 400));
  }
  const faq = await Faq.findById(req.params.id);
  if (!faq) {
    return next(new AppError('FAQ not found.', 404));
  }

  await faq.deleteOne();

  res.status(200).json({
    success: true,
    message: 'FAQ deleted successfully.',
  });
});

module.exports = {
  getPublishedFaqs,
  getAllFaqsAdmin,
  getFaqByIdAdmin,
  createFaqAdmin,
  updateFaqAdmin,
  toggleFaqStatusAdmin,
  deleteFaqAdmin,
};
