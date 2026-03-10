import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Team from '../models/Team.js';
import Gallery from '../models/Gallery.js';
import Blog from '../models/Blog.js';
import Resource from '../models/Resource.js';
import Contact from '../models/Contact.js';
import Announcement from '../models/Announcement.js';

const MODELS = {
  events: { model: Event, fields: ['title', 'description', 'date', 'venue', 'category', 'isActive'] },
  registrations: { model: Registration, fields: ['studentName', 'email', 'phone', 'department', 'year'] },
  team: { model: Team, fields: ['name', 'role', 'department', 'email', 'image'] },
  gallery: { model: Gallery, fields: ['title', 'caption', 'image'] },
  blog: { model: Blog, fields: ['title', 'author', 'tags', 'isPublished'] },
  resources: { model: Resource, fields: ['title', 'description', 'category', 'fileUrl'] },
  contacts: { model: Contact, fields: ['name', 'email', 'subject', 'message', 'isRead'] },
  announcements: { model: Announcement, fields: ['title', 'description', 'priority', 'isActive', 'expiryDate'] },
};

// @desc    Export collection data as JSON or CSV
// @route   GET /api/export/:collection?format=csv|json
// @access  Admin
export const exportCollection = async (req, res, next) => {
  try {
    const { collection } = req.params;
    const format = req.query.format || 'json';

    const config = MODELS[collection];
    if (!config) {
      res.status(400);
      return next(new Error(`Invalid collection: ${collection}. Valid: ${Object.keys(MODELS).join(', ')}`));
    }

    const data = await config.model.find().sort({ createdAt: -1 }).lean();

    if (format === 'csv') {
      const fields = config.fields;
      const header = fields.join(',');
      const rows = data.map((doc) =>
        fields.map((f) => {
          let val = doc[f];
          if (val instanceof Date) val = val.toISOString();
          if (Array.isArray(val)) val = val.join('; ');
          if (val === null || val === undefined) val = '';
          return `"${String(val).replace(/"/g, '""')}"`;
        }).join(',')
      );
      const csv = [header, ...rows].join('\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=${collection}-export.csv`);
      return res.send(csv);
    }

    // JSON export
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=${collection}-export.json`);
    res.json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

// @desc    Export all collections as single JSON backup
// @route   GET /api/export/backup/all
// @access  Admin
export const exportFullBackup = async (_req, res, next) => {
  try {
    const backup = {};
    for (const [key, config] of Object.entries(MODELS)) {
      backup[key] = await config.model.find().lean();
    }
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=sdc-full-backup.json');
    res.json({ success: true, exportedAt: new Date().toISOString(), data: backup });
  } catch (error) {
    next(error);
  }
};
