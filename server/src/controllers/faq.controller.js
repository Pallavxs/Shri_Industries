const Faq = require('../models/Faq');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getPublishedFaqs = asyncHandler(async (req, res) => {
  const faqs = await Faq.find({ isPublished: true }).sort({ order: 1, createdAt: 1 });
  res.status(200).json({
    success: true,
    faqs,
  });
});

const getAllFaqsAdmin = asyncHandler(async (req, res) => {
  const faqs = await Faq.find().sort({ order: 1, createdAt: 1 });
  res.status(200).json({
    success: true,
    faqs,
  });
});

const createFaqAdmin = asyncHandler(async (req, res, next) => {
  const { question, answer, order, isPublished } = req.body;
  if (!question?.trim() || !answer?.trim()) {
    return next(new AppError('Question and answer are required.', 400));
  }

  const faq = await Faq.create({
    question: question.trim(),
    answer: answer.trim(),
    order: Number.isFinite(Number(order)) ? Number(order) : 0,
    isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
  });

  res.status(201).json({
    success: true,
    message: 'FAQ created successfully.',
    faq,
  });
});

const updateFaqAdmin = asyncHandler(async (req, res, next) => {
  const faq = await Faq.findById(req.params.id);
  if (!faq) {
    return next(new AppError('FAQ not found.', 404));
  }

  const { question, answer, order, isPublished } = req.body;
  if (question !== undefined) faq.question = String(question).trim();
  if (answer !== undefined) faq.answer = String(answer).trim();
  if (order !== undefined && Number.isFinite(Number(order))) faq.order = Number(order);
  if (isPublished !== undefined) faq.isPublished = Boolean(isPublished);

  await faq.save();

  res.status(200).json({
    success: true,
    message: 'FAQ updated successfully.',
    faq,
  });
});

const deleteFaqAdmin = asyncHandler(async (req, res, next) => {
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
  createFaqAdmin,
  updateFaqAdmin,
  deleteFaqAdmin,
};
