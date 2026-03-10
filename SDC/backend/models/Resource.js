import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Resource title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL is required'],
    },
    category: {
      type: String,
      enum: ['notes', 'slides', 'ebook', 'video', 'link', 'other'],
      default: 'other',
    },
    uploadedBy: {
      type: String,
      default: 'Admin',
      trim: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Resource', resourceSchema);
