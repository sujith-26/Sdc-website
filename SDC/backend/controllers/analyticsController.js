import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Team from '../models/Team.js';
import Gallery from '../models/Gallery.js';
import Blog from '../models/Blog.js';
import Resource from '../models/Resource.js';
import Contact from '../models/Contact.js';
import Announcement from '../models/Announcement.js';

// @desc    Get dashboard analytics
// @route   GET /api/analytics
// @access  Admin
export const getAnalytics = async (_req, res, next) => {
  try {
    const now = new Date();
    const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);

    const [
      eventCount,
      activeEventCount,
      eventsByCategory,
      monthlyEvents,
      registrationCount,
      regsByDept,
      regsByYear,
      monthlyRegs,
      teamCount,
      galleryCount,
      blogCount,
      resourceCount,
      messageStats,
      announcementCount,
      recentEvents,
      recentRegs,
      recentMessages,
    ] = await Promise.all([
      Event.countDocuments(),
      Event.countDocuments({ isActive: true }),
      Event.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
      Event.aggregate([
        { $match: { date: { $gte: twelveMonthsAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$date' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Registration.countDocuments(),
      Registration.aggregate([
        { $group: { _id: '$department', count: { $sum: 1 } } },
      ]),
      Registration.aggregate([
        { $group: { _id: '$year', count: { $sum: 1 } } },
      ]),
      Registration.aggregate([
        { $match: { createdAt: { $gte: twelveMonthsAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Team.countDocuments(),
      Gallery.countDocuments(),
      Blog.countDocuments(),
      Resource.countDocuments(),
      Contact.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            unread: { $sum: { $cond: [{ $eq: ['$isRead', false] }, 1, 0] } },
          },
        },
      ]),
      Announcement.countDocuments({ isActive: true }),
      Event.find().sort({ createdAt: -1 }).limit(5).select('title date category').lean(),
      Registration.find().sort({ createdAt: -1 }).limit(5).populate('event', 'title').select('studentName email event createdAt').lean(),
      Contact.find().sort({ createdAt: -1 }).limit(5).select('name subject isRead createdAt').lean(),
    ]);

    // Build full 12-month series for charts
    const monthlyRegsMap = Object.fromEntries(monthlyRegs.map((m) => [m._id, m.count]));
    const monthlyEventsMap = Object.fromEntries(monthlyEvents.map((m) => [m._id, m.count]));
    const monthSeries = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthSeries.push(key);
    }

    const msgStats = messageStats[0] || { total: 0, unread: 0 };
    const regsByYearMap = Object.fromEntries(regsByYear.map((r) => [r._id, r.count]));

    res.json({
      success: true,
      data: {
        counts: {
          events: eventCount,
          activeEvents: activeEventCount,
          registrations: registrationCount,
          team: teamCount,
          gallery: galleryCount,
          blog: blogCount,
          resources: resourceCount,
          messages: msgStats.total,
          unreadMessages: msgStats.unread,
          announcements: announcementCount,
        },
        eventsByCategory,
        regsByDept,
        regsByYear: regsByYearMap,
        monthlyRegs: monthSeries.map((month) => ({ month, count: monthlyRegsMap[month] || 0 })),
        monthlyEvents: monthSeries.map((month) => ({ month, count: monthlyEventsMap[month] || 0 })),
        recentEvents,
        recentRegs,
        recentMessages,
      },
    });
  } catch (error) {
    next(error);
  }
};
