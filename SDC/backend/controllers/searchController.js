import Event from '../models/Event.js';
import Blog from '../models/Blog.js';
import Resource from '../models/Resource.js';
import Gallery from '../models/Gallery.js';
import Team from '../models/Team.js';
import Announcement from '../models/Announcement.js';

// @desc    Global search across collections
// @route   GET /api/search?q=keyword
// @access  Public
export const globalSearch = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) {
      return res.json({ success: true, data: { events: [], blog: [], resources: [], gallery: [], team: [], announcements: [] } });
    }

    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    const [events, blog, resources, gallery, team, announcements] = await Promise.all([
      Event.find({ $or: [{ title: regex }, { description: regex }, { category: regex }], isActive: true })
        .select('title description date category image')
        .sort({ date: -1 })
        .limit(10)
        .lean(),
      Blog.find({ $or: [{ title: regex }, { content: regex }, { tags: regex }], isPublished: true })
        .select('title author thumbnail createdAt')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      Resource.find({ $or: [{ title: regex }, { description: regex }, { category: regex }] })
        .select('title description category fileUrl')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      Gallery.find({ $or: [{ title: regex }, { caption: regex }] })
        .select('title image caption')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      Team.find({ $or: [{ name: regex }, { role: regex }, { department: regex }] })
        .select('name role image department')
        .sort({ order: 1 })
        .limit(10)
        .lean(),
      Announcement.find({
        $and: [
          { $or: [{ title: regex }, { description: regex }] },
          { isActive: true },
          { $or: [{ expiryDate: null }, { expiryDate: { $gte: new Date() } }] },
        ],
      })
        .select('title description priority createdAt')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    const totalResults = events.length + blog.length + resources.length + gallery.length + team.length + announcements.length;

    res.json({
      success: true,
      count: totalResults,
      data: { events, blog, resources, gallery, team, announcements },
    });
  } catch (error) {
    next(error);
  }
};
