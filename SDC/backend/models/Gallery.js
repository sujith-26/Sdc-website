import mongoose from 'mongoose';

const gallerySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Image title is required'],
      trim: true,
    },
    image: {
      type: String,
      required: [true, 'Image path is required'],
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      default: null,
    },
    caption: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Gallery', gallerySchema);
