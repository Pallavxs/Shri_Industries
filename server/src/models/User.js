const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: [20, 'Phone number cannot exceed 20 characters'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    avatar: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    profilePicture: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    businessName: {
      type: String,
      trim: true,
      default: '',
      maxlength: [150, 'Business name cannot exceed 150 characters'],
    },
    businessAddress: {
      type: String,
      trim: true,
      default: '',
      maxlength: [300, 'Business address cannot exceed 300 characters'],
    },
    notificationPreferences: {
      enquiryUpdates: { type: Boolean, default: true },
      productAnnouncements: { type: Boolean, default: false },
      newsletter: { type: Boolean, default: false },
      businessUpdates: { type: Boolean, default: false },
    },
    deactivationRequested: {
      type: Boolean,
      default: false,
    },
    deactivationReason: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Reason cannot exceed 500 characters'],
    },
    deactivationRequestedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, isActive: 1 });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
