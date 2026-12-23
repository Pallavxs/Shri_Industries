const Contact = require('../models/Contact');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const createContact = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  const contact = await Contact.create({ name, email, phone, subject, message });

  res.status(201).json({
    success: true,
    message: 'Thank you for contacting Shri Industries. We will get back to you soon.',
    contact,
  });
});

const getContacts = asyncHandler(async (req, res) => {
  const { status = '', search = '', page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { subject: regex }, { phone: regex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [contacts, total] = await Promise.all([
    Contact.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    Contact.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    contacts,
    pagination: {
      total,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
});

const updateContactStatus = asyncHandler(async (req, res, next) => {
  const contact = await Contact.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );

  if (!contact) {
    return next(new AppError('Contact enquiry not found.', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Enquiry status updated.',
    contact,
  });
});

const deleteContact = asyncHandler(async (req, res, next) => {
  const contact = await Contact.findByIdAndDelete(req.params.id);
  if (!contact) {
    return next(new AppError('Contact enquiry not found.', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Contact enquiry deleted.',
  });
});

module.exports = {
  createContact,
  getContacts,
  updateContactStatus,
  deleteContact,
};
