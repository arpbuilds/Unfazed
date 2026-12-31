const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema(
  {
    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Therapist',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    sessionCount: {
      type: Number,
      required: true,
      enum: [3, 6, 12],
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    perSessionRate: {
      type: Number,
      min: 0,
    },
    validityDays: {
      type: Number,
      default: 90,
      min: 1,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

packageSchema.pre('save', function (next) {
  if (this.totalPrice !== undefined && this.sessionCount) {
    this.perSessionRate = Math.round((this.totalPrice / this.sessionCount) * 100) / 100;
  }
  next();
});

module.exports = mongoose.model('Package', packageSchema);