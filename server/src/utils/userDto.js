/**
 * Explicit User Response DTOs.
 * Ensures sensitive fields (password, reset tokens, Cloudinary publicId) and
 * internal/duplicated metadata (avatar duplicate, isActive, __v) are never exposed
 * on public/authenticated /auth/me responses.
 */

const resolveProfilePictureUrl = (user) => {
  if (!user) return '';
  if (user.profilePicture && typeof user.profilePicture.url === 'string' && user.profilePicture.url.trim()) {
    return user.profilePicture.url.trim();
  }
  if (user.avatar && typeof user.avatar.url === 'string' && user.avatar.url.trim()) {
    return user.avatar.url.trim();
  }
  return '';
};

const toIsoDate = (val) => {
  if (!val) return null;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};

const toAuthUserDTO = (user) => ({
  id: String(user._id),
  name: user.name || '',
  email: user.email || '',
  phone: user.phone || '',
  role: user.role,
  profilePicture: {
    url: resolveProfilePictureUrl(user),
  },
  businessName: user.businessName || '',
  businessAddress: user.businessAddress || '',
  createdAt: toIsoDate(user.createdAt),
});

const toProfileUserDTO = (user) => ({
  ...toAuthUserDTO(user),
  notificationPreferences: user.notificationPreferences || {
    enquiryUpdates: true,
    productAnnouncements: false,
    newsletter: false,
    businessUpdates: false,
  },
  deactivationRequested: Boolean(user.deactivationRequested),
  deactivationRequestedAt: toIsoDate(user.deactivationRequestedAt),
});

module.exports = {
  toAuthUserDTO,
  toProfileUserDTO,
};
