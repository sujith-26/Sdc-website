import mongoose from 'mongoose';

const clubInfoSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    shortName: { type: String, default: 'SDC' },
    college: { type: String, default: '' },
    location: { type: String, default: '' },
    motto: { type: String, default: '' },
    description: { type: String, default: '' },
    about: { type: String, default: '' },
    vision: { type: String, default: '' },
    mission: { type: String, default: '' },
    founded: { type: Number },
    logo: { type: String, default: '' },
    socialLinks: {
      instagram: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      github: { type: String, default: '' },
      email: { type: String, default: '' },
    },
    stats: {
      yearsOfExcellence: { type: Number, default: 0 },
      totalGuests: { type: Number, default: 0 },
      totalEvents: { type: Number, default: 0 },
      totalMembers: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

export default mongoose.model('ClubInfo', clubInfoSchema);
