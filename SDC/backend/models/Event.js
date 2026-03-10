import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    time: {
      type: String,
      required: [true, 'Event time is required'],
    },
    venue: {
      type: String,
      required: [true, 'Event venue is required'],
      trim: true,
    },
    image: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      enum: ['workshop', 'seminar', 'competition', 'meetup', 'cultural', 'other'],
      default: 'other',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    registrationOpen: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    registrationDeadline: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

eventSchema.index({ date: -1 });
eventSchema.index({ category: 1, isActive: 1 });
eventSchema.index({ isFeatured: 1, isActive: 1 });

export default mongoose.model('Event', eventSchema);
