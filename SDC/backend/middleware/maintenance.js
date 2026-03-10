import jwt from 'jsonwebtoken';
import { getSetting } from '../models/Settings.js';
import env from '../config/env.js';

// Middleware to check maintenance mode on public routes
const maintenanceCheck = async (req, res, next) => {
  try {
    // Skip maintenance check for admin/auth routes and health check
    if (req.path.startsWith('/api/auth') || req.path.startsWith('/api/analytics') || req.path.startsWith('/api/export') || req.path === '/api/health' || req.path === '/api/settings/maintenance') {
      return next();
    }

    // Skip for requests with a valid admin token
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.split(' ')[1];
        jwt.verify(token, env.JWT_SECRET);
        return next();
      } catch {
        // Invalid token — fall through to maintenance check
      }
    }

    const maintenance = await getSetting('maintenanceMode', false);
    if (maintenance) {
      const message = await getSetting('maintenanceMessage', 'We are currently undergoing maintenance. Please check back soon.');
      return res.status(503).json({ success: false, maintenance: true, message });
    }

    next();
  } catch {
    next();
  }
};

export default maintenanceCheck;
