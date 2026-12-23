const express = require('express');
const adminController = require('../controllers/admin.controller');
const userProfileController = require('../controllers/userProfile.controller');
const protect = require('../middleware/auth.middleware');
const requireAdmin = require('../middleware/admin.middleware');
const upload = require('../middleware/upload.middleware');

const router = express.Router();

// Authenticated user profile routes (/api/v1/users/me* and /api/v1/users/profile-picture)
router.get('/me', protect, userProfileController.getMyProfile);
router.patch('/me', protect, userProfileController.updateMyProfile);
router.patch('/me/avatar', protect, upload.single('avatar'), userProfileController.updateMyAvatar);
router.patch(
  '/profile-picture',
  protect,
  upload.single('profilePicture'),
  userProfileController.updateMyAvatar
);
router.delete('/profile-picture', protect, userProfileController.removeMyAvatar);
router.get('/me/enquiries', protect, userProfileController.getMyEnquiries);
router.get('/me/activity', protect, userProfileController.getMyActivity);
router.patch('/me/preferences', protect, userProfileController.updateMyPreferences);
router.post('/me/deactivation-request', protect, userProfileController.requestDeactivation);

// Admin user management routes (/api/v1/users/admin*)
router.get('/admin', protect, requireAdmin, adminController.getUsers);
router.get('/admin/stats', protect, requireAdmin, adminController.getUserStats);
router.get('/admin/:id', protect, requireAdmin, adminController.getUserById);
router.patch('/admin/:id/status', protect, requireAdmin, adminController.toggleUserStatus);

module.exports = router;
