import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

const Settings = mongoose.model('Settings', settingsSchema);

export const getSetting = async (key, defaultValue = null) => {
  const doc = await Settings.findOne({ key }).lean();
  return doc ? doc.value : defaultValue;
};

export const setSetting = async (key, value) => {
  return Settings.findOneAndUpdate({ key }, { value }, { upsert: true, new: true });
};

export default Settings;
