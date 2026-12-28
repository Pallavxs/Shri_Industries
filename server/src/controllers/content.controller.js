const SiteContent = require('../models/SiteContent');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { uploadImageFile, isValidImageBuffer } = require('../utils/uploadHelper');

const getSiteContent = asyncHandler(async (req, res) => {
  let content = await SiteContent.findOne({ key: 'main' });
  if (!content) {
    content = await SiteContent.create({ key: 'main' });
  }

  res.status(200).json({
    success: true,
    content,
  });
});

const updateSiteContent = asyncHandler(async (req, res) => {
  const allowedSections = [
    'hero',
    'company',
    'contact',
    'socialLinks',
    'statistics',
    'testimonials',
    'whyChoose',
    'homepageConfig',
    'aboutPage',
  ];

  const updatePayload = {};
  for (const key of allowedSections) {
    if (req.body[key] !== undefined) {
      updatePayload[key] = req.body[key];
    }
  }

  const content = await SiteContent.findOneAndUpdate(
    { key: 'main' },
    { $set: updatePayload },
    { new: true, upsert: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: 'Website content updated successfully.',
    content,
  });
});

const uploadContentImage = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please select an image file to upload.', 400));
  }
  if (!isValidImageBuffer(req.file.buffer)) {
    return next(new AppError('Invalid image file content. Allowed: JPG, PNG, WEBP.', 400));
  }

  const uploaded = await uploadImageFile(req.file, 'shri-industries/cms');
  res.status(200).json({
    success: true,
    message: 'Image uploaded successfully.',
    image: uploaded,
  });
});

module.exports = {
  getSiteContent,
  updateSiteContent,
  uploadContentImage,
};
