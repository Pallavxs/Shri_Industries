const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    designation: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'Designation cannot exceed 100 characters'],
    },
    company: {
      type: String,
      trim: true,
      default: '',
      maxlength: [120, 'Company cannot exceed 120 characters'],
    },
    customerType: {
      type: String,
      enum: ['Retailer', 'Distributor', 'Household Customer'],
      default: 'Household Customer',
    },
    message: {
      type: String,
      required: [true, 'Testimonial message is required'],
      trim: true,
      maxlength: [1000, 'Testimonial cannot exceed 1000 characters'],
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
    location: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'Location cannot exceed 100 characters'],
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    imagePublicId: {
      type: String,
      trim: true,
      default: '',
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

testimonialSchema.index({ isPublished: 1, isFeatured: -1, displayOrder: 1, createdAt: -1 });

module.exports = mongoose.model('Testimonial', testimonialSchema);
