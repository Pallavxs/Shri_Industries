const mongoose = require('mongoose');
const Testimonial = require('../models/Testimonial');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { uploadImageFile, deleteImageFile } = require('../utils/uploadHelper');

const parseBool = (val) => val === true || val === 'true';

const attachLiveAvatars = async (docs) => {
  const items = docs.map((doc) =>
    typeof doc.toObject === 'function' ? doc.toObject() : { ...doc }
  );

  // Collect names for legacy testimonials without a linked user ID
  const unlinkedNames = items
    .filter((item) => !item.user && !item.image && item.name)
    .map((item) => item.name.trim());

  let usersByName = [];
  if (unlinkedNames.length > 0) {
    const regexes = unlinkedNames.map(
      (n) => new RegExp(`^${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|$)`, 'i')
    );
    usersByName = await User.find({ name: { $in: regexes } })
      .select('name profilePicture avatar')
      .lean();
  }

  return items.map((obj) => {
    const linkedAvatar = obj.user?.profilePicture?.url || obj.user?.avatar?.url || '';
    if (linkedAvatar) {
      obj.image = linkedAvatar;
    } else if (!obj.image && obj.name && usersByName.length > 0) {
      const target = obj.name.trim().toLowerCase();
      const matched = usersByName.find((u) => {
        const uName = (u.name || '').trim().toLowerCase();
        return uName === target || uName.startsWith(`${target} `);
      });
      const matchedAvatar = matched?.profilePicture?.url || matched?.avatar?.url || '';
      if (matchedAvatar) {
        obj.image = matchedAvatar;
      }
    }
    if (obj.user && typeof obj.user === 'object') {
      obj.user = obj.user._id;
    }
    return obj;
  });
};

const getPublishedTestimonials = asyncHandler(async (req, res) => {
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const testimonials = await Testimonial.find({ isPublished: true })
    .populate('user', 'profilePicture avatar')
    .sort({ isFeatured: -1, displayOrder: 1, createdAt: -1 })
    .limit(limit);

  res.status(200).json({
    success: true,
    testimonials: await attachLiveAvatars(testimonials),
  });
});

const submitPublicFeedback = asyncHandler(async (req, res, next) => {
  const { name, customerType, designation, company, message, rating, location } = req.body;
  if (!name?.trim() || !message?.trim()) {
    return next(new AppError('Name and feedback message are required.', 400));
  }

  const parsedRating =
    rating !== undefined && rating !== null && rating !== '' ? Number(rating) : 5;
  if (Number.isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    return next(new AppError('Rating must be between 1 and 5.', 400));
  }

  const userAvatar = req.user?.profilePicture?.url || req.user?.avatar?.url || '';

  const testimonial = await Testimonial.create({
    name: name.trim(),
    designation: designation ? String(designation).trim() : '',
    company: company ? String(company).trim() : '',
    customerType: ['Retailer', 'Distributor', 'Household Customer'].includes(customerType)
      ? customerType
      : 'Household Customer',
    message: message.trim(),
    rating: parsedRating,
    location: location ? String(location).trim() : '',
    image: userAvatar,
    user: req.user?._id || null,
    isPublished: false,
    isFeatured: false,
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for your feedback! It has been submitted for review.',
    testimonial,
  });
});

const getAllTestimonialsAdmin = asyncHandler(async (req, res) => {
  const { status, featured, search = '', page = 1, limit = 20 } = req.query;
  const filter = {};

  if (status === 'published') filter.isPublished = true;
  if (status === 'pending' || status === 'draft') filter.isPublished = false;
  if (featured === 'true') filter.isFeatured = true;
  if (featured === 'false') filter.isFeatured = false;

  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { name: regex },
      { designation: regex },
      { company: regex },
      { message: regex },
      { location: regex },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [testimonials, total, publishedCount, featuredCount, totalAll] = await Promise.all([
    Testimonial.find(filter)
      .populate('user', 'profilePicture avatar')
      .sort({ isFeatured: -1, displayOrder: 1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Testimonial.countDocuments(filter),
    Testimonial.countDocuments({ isPublished: true }),
    Testimonial.countDocuments({ isFeatured: true }),
    Testimonial.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    testimonials: await attachLiveAvatars(testimonials),
    stats: {
      total: totalAll,
      published: publishedCount,
      draft: totalAll - publishedCount,
      featured: featuredCount,
    },
    pagination: {
      total,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      limit: limitNum,
    },
  });
});

const getTestimonialByIdAdmin = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid testimonial ID.', 400));
  }
  const testimonial = await Testimonial.findById(req.params.id);
  if (!testimonial) {
    return next(new AppError('Testimonial not found.', 404));
  }
  res.status(200).json({ success: true, testimonial });
});

const createTestimonialAdmin = asyncHandler(async (req, res, next) => {
  const {
    name,
    designation,
    company,
    customerType,
    message,
    rating,
    location,
    image,
    isPublished,
    isFeatured,
    displayOrder,
  } = req.body;

  if (!name?.trim() || !message?.trim()) {
    return next(new AppError('Name and testimonial message are required.', 400));
  }

  const parsedRating =
    rating !== undefined && rating !== null && rating !== '' ? Number(rating) : 5;
  if (Number.isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    return next(new AppError('Rating must be between 1 and 5.', 400));
  }

  let imageUrl = image ? String(image).trim() : '';
  let imagePublicId = '';
  if (req.file) {
    const uploaded = await uploadImageFile(req.file, 'shri-industries/testimonials');
    imageUrl = uploaded.url;
    imagePublicId = uploaded.publicId || '';
  }

  const testimonial = await Testimonial.create({
    name: name.trim(),
    designation: designation ? String(designation).trim() : '',
    company: company ? String(company).trim() : '',
    customerType: ['Retailer', 'Distributor', 'Household Customer'].includes(customerType)
      ? customerType
      : 'Household Customer',
    message: message.trim(),
    rating: parsedRating,
    location: location ? String(location).trim() : '',
    image: imageUrl,
    imagePublicId,
    isPublished: parseBool(isPublished),
    isFeatured: parseBool(isFeatured),
    displayOrder: Number.isFinite(Number(displayOrder)) ? Number(displayOrder) : 0,
  });

  res.status(201).json({
    success: true,
    message: 'Testimonial created successfully.',
    testimonial,
  });
});

const updateTestimonialAdmin = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid testimonial ID.', 400));
  }

  const testimonial = await Testimonial.findById(req.params.id);
  if (!testimonial) {
    return next(new AppError('Testimonial not found.', 404));
  }

  const allowedFields = [
    'name',
    'designation',
    'company',
    'customerType',
    'message',
    'rating',
    'location',
    'image',
    'isPublished',
    'isFeatured',
    'displayOrder',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      if (field === 'rating') {
        const val = Number(req.body.rating);
        if (Number.isNaN(val) || val < 1 || val > 5) {
          return next(new AppError('Rating must be between 1 and 5.', 400));
        }
        testimonial.rating = val;
      } else if (field === 'isPublished' || field === 'isFeatured') {
        testimonial[field] = parseBool(req.body[field]);
      } else if (field === 'displayOrder') {
        testimonial.displayOrder = Number(req.body.displayOrder) || 0;
      } else {
        testimonial[field] = req.body[field];
      }
    }
  }

  if (req.file) {
    if (testimonial.imagePublicId) {
      await deleteImageFile(testimonial.imagePublicId);
    }
    const uploaded = await uploadImageFile(req.file, 'shri-industries/testimonials');
    testimonial.image = uploaded.url;
    testimonial.imagePublicId = uploaded.publicId || '';
  }

  await testimonial.save();

  res.status(200).json({
    success: true,
    message: 'Testimonial updated successfully.',
    testimonial,
  });
});

const toggleTestimonialStatusAdmin = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid testimonial ID.', 400));
  }
  const testimonial = await Testimonial.findById(req.params.id);
  if (!testimonial) {
    return next(new AppError('Testimonial not found.', 404));
  }

  testimonial.isPublished =
    typeof req.body.isPublished === 'boolean'
      ? req.body.isPublished
      : !testimonial.isPublished;
  await testimonial.save();

  res.status(200).json({
    success: true,
    message: `Testimonial ${testimonial.isPublished ? 'published' : 'unpublished'} successfully.`,
    testimonial,
  });
});

const toggleTestimonialFeaturedAdmin = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid testimonial ID.', 400));
  }
  const testimonial = await Testimonial.findById(req.params.id);
  if (!testimonial) {
    return next(new AppError('Testimonial not found.', 404));
  }

  testimonial.isFeatured =
    typeof req.body.isFeatured === 'boolean'
      ? req.body.isFeatured
      : !testimonial.isFeatured;
  await testimonial.save();

  res.status(200).json({
    success: true,
    message: `Testimonial ${testimonial.isFeatured ? 'featured' : 'unfeatured'} successfully.`,
    testimonial,
  });
});

const deleteTestimonialAdmin = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid testimonial ID.', 400));
  }
  const testimonial = await Testimonial.findById(req.params.id);
  if (!testimonial) {
    return next(new AppError('Testimonial not found.', 404));
  }

  if (testimonial.imagePublicId) {
    await deleteImageFile(testimonial.imagePublicId);
  }
  await testimonial.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Testimonial deleted successfully.',
  });
});

module.exports = {
  getPublishedTestimonials,
  submitPublicFeedback,
  getAllTestimonialsAdmin,
  getTestimonialByIdAdmin,
  createTestimonialAdmin,
  updateTestimonialAdmin,
  toggleTestimonialStatusAdmin,
  toggleTestimonialFeaturedAdmin,
  deleteTestimonialAdmin,
};
