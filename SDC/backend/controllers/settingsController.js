import { getSetting, setSetting } from '../models/Settings.js';

// @desc    Get maintenance mode status
// @route   GET /api/settings/maintenance
// @access  Public
export const getMaintenanceStatus = async (_req, res, next) => {
  try {
    const enabled = await getSetting('maintenanceMode', false);
    const message = await getSetting('maintenanceMessage', 'We are currently undergoing maintenance. Please check back soon.');
    res.json({ success: true, data: { enabled, message } });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle maintenance mode
// @route   PUT /api/settings/maintenance
// @access  Admin
export const toggleMaintenance = async (req, res, next) => {
  try {
    const { enabled, message } = req.body;
    await setSetting('maintenanceMode', !!enabled);
    if (message !== undefined) {
      await setSetting('maintenanceMessage', message);
    }
    res.json({ success: true, data: { enabled: !!enabled, message: message || 'We are currently undergoing maintenance. Please check back soon.' } });
  } catch (error) {
    next(error);
  }
};
