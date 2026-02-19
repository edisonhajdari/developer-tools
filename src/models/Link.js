const mongoose = require('mongoose');

const linkSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    url: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true,
      maxlength: 300,
      default: ''
    },
    icon: {
      type: String,
      trim: true,
      default: 'settings'
    },
    category: {
      type: String,
      trim: true,
      default: 'General'
    },
    isActive: {
      type: Boolean,
      default: true
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  { timestamps: true }
);

linkSchema.index({ title: 1, category: 1 });

module.exports = mongoose.model('Link', linkSchema);
