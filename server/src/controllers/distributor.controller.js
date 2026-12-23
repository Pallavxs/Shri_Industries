const DistributorEnquiry = require('../models/DistributorEnquiry');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const createDistributorEnquiry = asyncHandler(async (req, res) => {
  const { fullName, businessName, phone, email, city, state, businessType, message } = req.body;
  const enquiry = await DistributorEnquiry.create({
    fullName,
    businessName,
    phone,
    email,
    city,
    state,
    businessType,
    message,
  });

  res.status(201).json({
    success: true,
    message: 'Distributor application submitted successfully. Our partnerships team will contact you.',
    enquiry,
  });
});

const getDistributorEnquiries = asyncHandler(async (req, res) => {
  const { status = '', search = '', page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { fullName: regex },
      { businessName: regex },
      { email: regex },
      { city: regex },
      { state: regex },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [enquiries, total] = await Promise.all([
    DistributorEnquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    DistributorEnquiry.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    enquiries,
    pagination: {
      total,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
});

const updateDistributorStatus = asyncHandler(async (req, res, next) => {
  const enquiry = await DistributorEnquiry.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );

  if (!enquiry) {
    return next(new AppError('Distributor enquiry not found.', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Distributor enquiry status updated.',
    enquiry,
  });
});

const deleteDistributorEnquiry = asyncHandler(async (req, res, next) => {
  const enquiry = await DistributorEnquiry.findByIdAndDelete(req.params.id);
  if (!enquiry) {
    return next(new AppError('Distributor enquiry not found.', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Distributor enquiry deleted.',
  });
});

module.exports = {
  createDistributorEnquiry,
  getDistributorEnquiries,
  updateDistributorStatus,
  deleteDistributorEnquiry,
};
