const mongoose = require('mongoose');
const Newsletter = require('../models/Newsletter');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const subscribeNewsletter = asyncHandler(async (req, res, next) => {
  const { email, name = '', source = 'website' } = req.body;
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return next(new AppError('Please provide a valid email address.', 400));
  }

  const normalizedEmail = email.toLowerCase().trim();
  const validSource = ['website', 'contact', 'other'].includes(source) ? source : 'website';

  const existing = await Newsletter.findOne({ email: normalizedEmail });
  if (existing) {
    if (existing.status === 'unsubscribed') {
      existing.status = 'subscribed';
      existing.subscribedAt = new Date();
      existing.unsubscribedAt = null;
      if (name.trim()) existing.name = name.trim();
      await existing.save();

      return res.status(200).json({
        success: true,
        message: 'Welcome back! Your newsletter subscription has been reactivated.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'You are already subscribed to Shri Industries updates.',
    });
  }

  await Newsletter.create({
    email: normalizedEmail,
    name: name ? String(name).trim() : '',
    status: 'subscribed',
    source: validSource,
    subscribedAt: new Date(),
  });

  res.status(201).json({
    success: true,
    message: 'Subscribed to Shri Industries newsletter successfully.',
  });
});

const unsubscribeNewsletter = asyncHandler(async (req, res, next) => {
  const { email } = req.body;
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return next(new AppError('Please provide a valid email address.', 400));
  }

  const subscriber = await Newsletter.findOne({ email: email.toLowerCase().trim() });
  if (!subscriber) {
    return next(new AppError('Email address is not subscribed.', 404));
  }

  subscriber.status = 'unsubscribed';
  subscriber.unsubscribedAt = new Date();
  await subscriber.save();

  res.status(200).json({
    success: true,
    message: 'You have been unsubscribed from Shri Industries updates.',
  });
});

const buildStats = async () => {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [total, subscribed, unsubscribed, newThisMonth] = await Promise.all([
    Newsletter.countDocuments(),
    Newsletter.countDocuments({ status: 'subscribed' }),
    Newsletter.countDocuments({ status: 'unsubscribed' }),
    Newsletter.countDocuments({ subscribedAt: { $gte: startOfMonth } }),
  ]);

  return { total, subscribed, unsubscribed, newThisMonth };
};

const getSubscribersAdmin = asyncHandler(async (req, res) => {
  const { search = '', status = '', page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status === 'subscribed' || status === 'unsubscribed') {
    filter.status = status;
  }
  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ email: regex }, { name: regex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [subscribers, total, stats] = await Promise.all([
    Newsletter.find(filter).sort({ subscribedAt: -1, createdAt: -1 }).skip(skip).limit(limitNum),
    Newsletter.countDocuments(filter),
    buildStats(),
  ]);

  res.status(200).json({
    success: true,
    subscribers,
    stats,
    pagination: {
      total,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      limit: limitNum,
    },
  });
});

const searchSubscribersAdmin = asyncHandler(async (req, res) => {
  const { q = '', email = '', status = '', page = 1, limit = 20 } = req.query;
  const term = (q || email || '').trim();
  const filter = {};

  if (status === 'subscribed' || status === 'unsubscribed') {
    filter.status = status;
  }
  if (term) {
    const regex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ email: regex }, { name: regex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [subscribers, total] = await Promise.all([
    Newsletter.find(filter).sort({ subscribedAt: -1, createdAt: -1 }).skip(skip).limit(limitNum),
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

const getNewsletterStatsAdmin = asyncHandler(async (req, res) => {
  const stats = await buildStats();
  res.status(200).json({ success: true, stats });
});

const updateSubscriberStatusAdmin = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid subscriber ID.', 400));
  }
  const subscriber = await Newsletter.findById(req.params.id);
  if (!subscriber) {
    return next(new AppError('Subscriber not found.', 404));
  }

  const nextStatus =
    req.body.status === 'subscribed' || req.body.status === 'unsubscribed'
      ? req.body.status
      : subscriber.status === 'subscribed'
      ? 'unsubscribed'
      : 'subscribed';

  subscriber.status = nextStatus;
  if (nextStatus === 'unsubscribed') {
    subscriber.unsubscribedAt = new Date();
  } else {
    subscriber.unsubscribedAt = null;
    subscriber.subscribedAt = subscriber.subscribedAt || new Date();
  }
  await subscriber.save();

  res.status(200).json({
    success: true,
    message: `Subscriber marked as ${nextStatus}.`,
    subscriber,
  });
});

const deleteSubscriberAdmin = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid subscriber ID.', 400));
  }
  const subscriber = await Newsletter.findById(req.params.id);
  if (!subscriber) {
    return next(new AppError('Subscriber not found.', 404));
  }

  await subscriber.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Subscriber deleted successfully.',
  });
});

const exportSubscribersCsvAdmin = asyncHandler(async (req, res) => {
  const subscribers = await Newsletter.find().sort({ subscribedAt: -1, createdAt: -1 }).lean();
  const header = 'Email,Name,Status,Source,SubscribedAt\n';
  const rows = subscribers
    .map((s) => {
      const safe = (v) => `"${String(v || '').replace(/"/g, '""')}"`;
      const dateStr = new Date(s.subscribedAt || s.createdAt).toISOString();
      return `${safe(s.email)},${safe(s.name)},${safe(s.status || 'subscribed')},${safe(
        s.source || 'website'
      )},${safe(dateStr)}`;
    })
    .join('\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="shri-industries-subscribers.csv"');
  res.status(200).send(header + rows);
});

module.exports = {
  subscribeNewsletter,
  unsubscribeNewsletter,
  getSubscribersAdmin,
  searchSubscribersAdmin,
  getNewsletterStatsAdmin,
  updateSubscriberStatusAdmin,
  deleteSubscriberAdmin,
  exportSubscribersCsvAdmin,
};
