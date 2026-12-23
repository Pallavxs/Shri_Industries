const User = require('../models/User');
const Contact = require('../models/Contact');
const DistributorEnquiry = require('../models/DistributorEnquiry');
const Newsletter = require('../models/Newsletter');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { uploadImageFile, deleteImageFile, isValidImageBuffer } = require('../utils/uploadHelper');

const formatUser = (user) => {
  const pic = user.profilePicture?.url
    ? user.profilePicture
    : user.avatar || { url: '', publicId: '' };
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    profilePicture: pic,
    avatar: pic,
    businessName: user.businessName || '',
  businessAddress: user.businessAddress || '',
  notificationPreferences: user.notificationPreferences || {
    enquiryUpdates: true,
    productAnnouncements: false,
    newsletter: false,
    businessUpdates: false,
  },
  deactivationRequested: Boolean(user.deactivationRequested),
  deactivationRequestedAt: user.deactivationRequestedAt || null,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
  };
};

const getMyProfile = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    return next(new AppError('User not found.', 404));
  }
  res.status(200).json({
    success: true,
    user: formatUser(user),
  });
});

const updateMyProfile = asyncHandler(async (req, res, next) => {
  const { name, phone, businessName, businessAddress } = req.body;

  if (name !== undefined && String(name).trim().length < 2) {
    return next(new AppError('Full name must be at least 2 characters.', 400));
  }
  if (phone !== undefined && !/^[0-9+\-\s()]{7,20}$/.test(String(phone).trim())) {
    return next(new AppError('Please provide a valid phone number.', 400));
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    return next(new AppError('User not found.', 404));
  }

  if (name !== undefined) user.name = String(name).trim();
  if (phone !== undefined) user.phone = String(phone).trim();
  if (businessName !== undefined) user.businessName = String(businessName).trim();
  if (businessAddress !== undefined) user.businessAddress = String(businessAddress).trim();

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: formatUser(user),
  });
});

const updateMyAvatar = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please select an image file to upload.', 400));
  }

  if (!isValidImageBuffer(req.file.buffer)) {
    return next(new AppError('Invalid image file content. Allowed: JPG, PNG, WEBP.', 400));
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    return next(new AppError('User not found.', 404));
  }

  const previousPublicId = user.profilePicture?.publicId || user.avatar?.publicId || '';
  const uploaded = await uploadImageFile(req.file, 'shri-industries/profile-pictures', {
    public_id: `user-${user._id}-${Date.now()}`,
    transformation: [
      { width: 400, height: 400, crop: 'fill', gravity: 'face', quality: 'auto', fetch_format: 'auto' },
    ],
  });

  try {
    user.profilePicture = {
      url: uploaded.url,
      publicId: uploaded.publicId || '',
    };
    user.avatar = user.profilePicture;
    await user.save();
  } catch (err) {
    if (uploaded?.publicId) {
      await deleteImageFile(uploaded.publicId);
    }
    return next(err);
  }

  if (previousPublicId && previousPublicId !== uploaded.publicId) {
    await deleteImageFile(previousPublicId);
  }

  res.status(200).json({
    success: true,
    message: 'Profile picture updated successfully.',
    user: formatUser(user),
  });
});

const removeMyAvatar = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    return next(new AppError('User not found.', 404));
  }

  const previousPublicId = user.profilePicture?.publicId || user.avatar?.publicId || '';
  if (previousPublicId) {
    await deleteImageFile(previousPublicId);
  }

  user.profilePicture = { url: '', publicId: '' };
  user.avatar = { url: '', publicId: '' };
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile picture removed successfully.',
    user: formatUser(user),
  });
});

const getMyEnquiries = asyncHandler(async (req, res) => {
  const { search = '', status = '', type = '', page = 1, limit = 10 } = req.query;
  const userEmail = req.user.email.toLowerCase();

  const contactFilter = { email: userEmail };
  const distFilter = { email: userEmail };

  if (status && ['New', 'Contacted', 'In Progress', 'Completed'].includes(status)) {
    contactFilter.status = status;
    distFilter.status = status;
  }

  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    contactFilter.$or = [{ subject: regex }, { message: regex }];
    distFilter.$or = [{ businessName: regex }, { city: regex }, { message: regex }];
  }

  const [contacts, distributors] = await Promise.all([
    type === 'distributor' ? [] : Contact.find(contactFilter).sort({ createdAt: -1 }).lean(),
    type === 'contact' ? [] : DistributorEnquiry.find(distFilter).sort({ createdAt: -1 }).lean(),
  ]);

  const normalized = [
    ...contacts.map((c) => ({
      _id: c._id,
      referenceId: `CNT-${String(c._id).slice(-6).toUpperCase()}`,
      type: 'Contact Enquiry',
      typeKey: 'contact',
      title: c.subject,
      productName: c.subject?.startsWith('Product Enquiry:')
        ? c.subject.replace('Product Enquiry:', '').trim()
        : '',
      message: c.message,
      status: c.status,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt || c.createdAt,
    })),
    ...distributors.map((d) => ({
      _id: d._id,
      referenceId: `DST-${String(d._id).slice(-6).toUpperCase()}`,
      type: 'Distributor Application',
      typeKey: 'distributor',
      title: `${d.businessName} (${d.city}, ${d.state})`,
      productName: d.businessType,
      message: d.message || 'Distributor partnership enquiry',
      status: d.status,
      createdAt: d.createdAt,
      updatedAt: d.updatedAt || d.createdAt,
    })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const total = normalized.length;
  const paged = normalized.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  res.status(200).json({
    success: true,
    enquiries: paged,
    pagination: {
      total,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      limit: limitNum,
    },
  });
});

const getMyActivity = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).lean();
  const userEmail = req.user.email.toLowerCase();

  const activities = [
    {
      id: 'account-created',
      title: 'Account Registered',
      description: `Registered as ${user.role} account`,
      date: user.createdAt,
      category: 'account',
    },
  ];

  if (user.updatedAt && new Date(user.updatedAt) - new Date(user.createdAt) > 5000) {
    activities.push({
      id: 'profile-updated',
      title: 'Profile Last Updated',
      description: 'Account details or preferences updated',
      date: user.updatedAt,
      category: 'account',
    });
  }

  if (user.deactivationRequested && user.deactivationRequestedAt) {
    activities.push({
      id: 'deactivation-requested',
      title: 'Deactivation Request Submitted',
      description: user.deactivationReason || 'Pending administrative review',
      date: user.deactivationRequestedAt,
      category: 'security',
    });
  }

  if (req.user.role === 'admin') {
    const [recentProducts, recentContacts, recentDistributors] = await Promise.all([
      Product.find().sort({ updatedAt: -1 }).limit(3).select('name updatedAt').lean(),
      Contact.find().sort({ createdAt: -1 }).limit(3).select('name subject createdAt status').lean(),
      DistributorEnquiry.find()
        .sort({ createdAt: -1 })
        .limit(3)
        .select('businessName createdAt status')
        .lean(),
    ]);

    recentProducts.forEach((p) =>
      activities.push({
        id: `prod-${p._id}`,
        title: `Catalog Updated: ${p.name}`,
        description: 'Product record saved',
        date: p.updatedAt,
        category: 'admin',
      })
    );
    recentContacts.forEach((c) =>
      activities.push({
        id: `cnt-${c._id}`,
        title: `Contact Enquiry: ${c.subject}`,
        description: `From ${c.name} (${c.status})`,
        date: c.createdAt,
        category: 'admin',
      })
    );
    recentDistributors.forEach((d) =>
      activities.push({
        id: `dst-${d._id}`,
        title: `Distributor Enquiry: ${d.businessName}`,
        description: `Status: ${d.status}`,
        date: d.createdAt,
        category: 'admin',
      })
    );
  } else {
    const [contacts, distributors] = await Promise.all([
      Contact.find({ email: userEmail }).sort({ createdAt: -1 }).limit(3).lean(),
      DistributorEnquiry.find({ email: userEmail }).sort({ createdAt: -1 }).limit(3).lean(),
    ]);

    contacts.forEach((c) =>
      activities.push({
        id: `cnt-${c._id}`,
        title: `Submitted Contact Enquiry`,
        description: `${c.subject} (${c.status})`,
        date: c.createdAt,
        category: 'enquiry',
      })
    );
    distributors.forEach((d) =>
      activities.push({
        id: `dst-${d._id}`,
        title: `Submitted Distributor Application`,
        description: `${d.businessName} (${d.status})`,
        date: d.createdAt,
        category: 'enquiry',
      })
    );
  }

  activities.sort((a, b) => new Date(b.date) - new Date(a.date));

  res.status(200).json({
    success: true,
    activities: activities.slice(0, 10),
  });
});

const updateMyPreferences = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    return next(new AppError('User not found.', 404));
  }

  const { enquiryUpdates, productAnnouncements, newsletter, businessUpdates } = req.body;
  const current = user.notificationPreferences || {};

  user.notificationPreferences = {
    enquiryUpdates:
      typeof enquiryUpdates === 'boolean' ? enquiryUpdates : current.enquiryUpdates ?? true,
    productAnnouncements:
      typeof productAnnouncements === 'boolean'
        ? productAnnouncements
        : current.productAnnouncements ?? false,
    newsletter: typeof newsletter === 'boolean' ? newsletter : current.newsletter ?? false,
    businessUpdates:
      typeof businessUpdates === 'boolean' ? businessUpdates : current.businessUpdates ?? false,
  };

  await user.save();

  // Sync marketing newsletter consent with Newsletter collection
  if (typeof newsletter === 'boolean') {
    const normalizedEmail = user.email.toLowerCase();
    if (newsletter) {
      await Newsletter.findOneAndUpdate(
        { email: normalizedEmail },
        {
          $set: {
            email: normalizedEmail,
            name: user.name,
            status: 'subscribed',
            source: 'website',
            unsubscribedAt: null,
          },
          $setOnInsert: { subscribedAt: new Date() },
        },
        { upsert: true }
      );
    } else {
      await Newsletter.findOneAndUpdate(
        { email: normalizedEmail },
        { $set: { status: 'unsubscribed', unsubscribedAt: new Date() } }
      );
    }
  }

  res.status(200).json({
    success: true,
    message: 'Notification preferences saved.',
    user: formatUser(user),
  });
});

const requestDeactivation = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    return next(new AppError('User not found.', 404));
  }

  if (user.role === 'admin') {
    return next(
      new AppError('Administrator accounts cannot request self-deactivation here.', 400)
    );
  }

  const reason = req.body.reason ? String(req.body.reason).trim() : '';
  user.deactivationRequested = true;
  user.deactivationReason = reason;
  user.deactivationRequestedAt = new Date();
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Account deactivation request submitted. Our team will review it shortly.',
    user: formatUser(user),
  });
});

module.exports = {
  getMyProfile,
  updateMyProfile,
  updateMyAvatar,
  removeMyAvatar,
  getMyEnquiries,
  getMyActivity,
  updateMyPreferences,
  requestDeactivation,
};
