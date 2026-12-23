const Testimonial = require('../models/Testimonial');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getPublishedTestimonials = asyncHandler(async (req, res) => {
  const testimonials = await Testimonial.find({ isPublished: true }).sort({
    isFeatured: -1,
    createdAt: -1,
  });

  res.status(200).json({
    success: true,
    testimonials,
  });
});

const submitPublicFeedback = asyncHandler(async (req, res, next) => {
  const { name, customerType, message, rating, location } = req.body;
  if (!name?.trim() || !message?.trim()) {
    return next(new AppError('Name and feedback message are required.', 400));
  }

  const parsedRating =
    rating !== undefined && rating !== null && rating !== '' ? Number(rating) : null;
  if (parsedRating !== null && (Number.isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5)) {
    return next(new AppError('Rating must be between 1 and 5.', 400));
  }

  const testimonial = await Testimonial.create({
    name: name.trim(),
    customerType: ['Retailer', 'Distributor', 'Household Customer'].includes(customerType)
      ? customerType
      : 'Household Customer',
    message: message.trim(),
    rating: parsedRating,
    location: location ? String(location).trim() : '',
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
  const { status } = req.query;
  const filter = {};
  if (status === 'published') filter.isPublished = true;
  if (status === 'pending') filter.isPublished = false;

  const testimonials = await Testimonial.find(filter).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    testimonials,
  });
});

const createTestimonialAdmin = asyncHandler(async (req, res, next) => {
  const { name, customerType, message, rating, location, image, isPublished, isFeatured } =
    req.body;

  if (!name?.trim() || !message?.trim()) {
    return next(new AppError('Name and testimonial message are required.', 400));
  }

  const parsedRating =
    rating !== undefined && rating !== null && rating !== '' ? Number(rating) : null;
  if (parsedRating !== null && (Number.isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5)) {
    return next(new AppError('Rating must be between 1 and 5.', 400));
  }

  const testimonial = await Testimonial.create({
    name: name.trim(),
    customerType: customerType || 'Household Customer',
    message: message.trim(),
    rating: parsedRating,
    location: location ? String(location).trim() : '',
    image: image ? String(image).trim() : '',
    isPublished: Boolean(isPublished),
    isFeatured: Boolean(isFeatured),
  });

  res.status(201).json({
    success: true,
    message: 'Testimonial created successfully.',
    testimonial,
  });
});

const updateTestimonialAdmin = asyncHandler(async (req, res, next) => {
  const testimonial = await Testimonial.findById(req.params.id);
  if (!testimonial) {
    return next(new AppError('Testimonial not found.', 404));
  }

  const allowedFields = [
    'name',
    'customerType',
    'message',
    'rating',
    'location',
    'image',
    'isPublished',
    'isFeatured',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      if (field === 'rating') {
        const val = req.body.rating;
        testimonial.rating = val === '' || val === null ? null : Number(val);
      } else {
        testimonial[field] = req.body[field];
      }
    }
  }

  await testimonial.save();

  res.status(200).json({
    success: true,
    message: 'Testimonial updated successfully.',
    testimonial,
  });
});

const deleteTestimonialAdmin = asyncHandler(async (req, res, next) => {
  const testimonial = await Testimonial.findById(req.params.id);
  if (!testimonial) {
    return next(new AppError('Testimonial not found.', 404));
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
  createTestimonialAdmin,
  updateTestimonialAdmin,
  deleteTestimonialAdmin,
};
