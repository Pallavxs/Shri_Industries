const Newsletter = require('../models/Newsletter');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const subscribeNewsletter = asyncHandler(async (req, res, next) => {
  const { email } = req.body;
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return next(new AppError('Please provide a valid email address.', 400));
  }

  const existing = await Newsletter.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    return res.status(200).json({
      success: true,
      message: 'You are already subscribed to Shri Industries updates.',
    });
  }

  await Newsletter.create({ email: email.toLowerCase().trim() });

  res.status(201).json({
    success: true,
    message: 'Subscribed to Shri Industries newsletter successfully.',
  });
});

const getSubscribersAdmin = asyncHandler(async (req, res) => {
  const { search = '', page = 1, limit = 20 } = req.query;
  const filter = {};
  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.email = regex;
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [subscribers, total] = await Promise.all([
    Newsletter.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    Newsletter.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    subscribers,
    pagination: {
      total,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      limit: limitNum,
    },
  });
});

const exportSubscribersCsvAdmin = asyncHandler(async (req, res) => {
  const subscribers = await Newsletter.find().sort({ createdAt: -1 }).lean();
  const header = 'Email,SubscribedAt\n';
  const rows = subscribers
    .map((s) => `"${String(s.email).replace(/"/g, '""')}","${new Date(s.createdAt).toISOString()}"`)
    .join('\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="shri-industries-subscribers.csv"');
  res.status(200).send(header + rows);
});

module.exports = {
  subscribeNewsletter,
  getSubscribersAdmin,
  exportSubscribersCsvAdmin,
};
