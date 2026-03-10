import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true },
    description: { type: String, required: [true, 'Description is required'] },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    isActive: { type: Boolean, default: true },
    expiryDate: { type: Date, default: null },
    isPinned: { type: Boolean, default: false },
  },
  { timestamps: true }
);

announcementSchema.index({ isActive: 1, expiryDate: 1 });
announcementSchema.index({ isPinned: -1, priority: 1 });

export default mongoose.model('Announcement', announcementSchema);
