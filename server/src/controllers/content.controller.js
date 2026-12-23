const SiteContent = require('../models/SiteContent');
const asyncHandler = require('../utils/asyncHandler');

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

module.exports = {
  getSiteContent,
  updateSiteContent,
};
