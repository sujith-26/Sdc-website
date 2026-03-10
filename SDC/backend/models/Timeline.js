import mongoose from 'mongoose';

const timelineSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    category: {
      type: String,
      enum: ['milestone', 'achievement', 'event', 'founding', 'other'],
      default: 'milestone',
    },
    image: {
      type: String,
      default: '',
    },
    icon: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

timelineSchema.index({ date: -1 });

export default mongoose.model('Timeline', timelineSchema);
