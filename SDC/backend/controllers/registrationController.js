import { validationResult } from 'express-validator';
import Registration from '../models/Registration.js';
import Event from '../models/Event.js';
import { sendRegistrationConfirmation } from '../utils/emailService.js';

// @desc    Register for an event
// @route   POST /api/registrations
// @access  Public
export const registerForEvent = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400);
      return next(new Error(errors.array().map((e) => e.msg).join(', ')));
    }

    // Verify event exists and registration is open
    const event = await Event.findById(req.body.event);
    if (!event) {
      res.status(404);
      return next(new Error('Event not found'));
    }
    if (!event.registrationOpen) {
      res.status(400);
      return next(new Error('Registration is closed for this event'));
    }

    const registration = await Registration.create(req.body);

    // Send confirmation email (non-blocking)
    sendRegistrationConfirmation({
      email: registration.email,
      studentName: registration.studentName,
      eventTitle: event.title,
      eventDate: new Date(event.date).toLocaleDateString('en-IN'),
      eventVenue: event.venue,
    }).catch(() => {});

    res.status(201).json({ success: true, data: registration });
  } catch (error) {
    // Handle duplicate registration
    if (error.code === 11000) {
      res.status(400);
      return next(new Error('You have already registered for this event'));
    }
    next(error);
  }
};

// @desc    Get all registrations
// @route   GET /api/registrations
// @access  Admin
export const getAllRegistrations = async (_req, res, next) => {
  try {
    const registrations = await Registration.find()
      .populate('event', 'title date')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: registrations.length, data: registrations });
  } catch (error) {
    next(error);
  }
};

// @desc    Get registrations for a specific event
// @route   GET /api/registrations/event/:eventId
// @access  Admin
export const getRegistrationsByEvent = async (req, res, next) => {
  try {
    const registrations = await Registration.find({ event: req.params.eventId })
      .populate('event', 'title date')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: registrations.length, data: registrations });
  } catch (error) {
    next(error);
  }
};

// @desc    Get registration counts grouped by event
// @route   GET /api/registrations/counts
// @access  Public
export const getRegistrationCounts = async (_req, res, next) => {
  try {
    const counts = await Registration.aggregate([
      { $group: { _id: '$event', count: { $sum: 1 } } },
    ]);
    const map = {};
    counts.forEach((c) => {
      map[c._id.toString()] = c.count;
    });
    res.json({ success: true, data: map });
  } catch (error) {
    next(error);
  }
};

// @desc    Export registrations as CSV
// @route   GET /api/registrations/export
// @access  Admin
export const exportRegistrations = async (req, res, next) => {
  try {
    const query = req.query.event ? { event: req.query.event } : {};
    const registrations = await Registration.find(query)
      .populate('event', 'title date')
      .sort({ createdAt: -1 });

    const header = 'Student Name,Email,Phone,Department,Year,Event,Event Date,Registered On';
    const rows = registrations.map((r) => {
      const eventTitle = (r.event?.title || '').replace(/,/g, ' ');
      const eventDate = r.event?.date
        ? new Date(r.event.date).toLocaleDateString('en-IN')
        : '';
      const regDate = new Date(r.createdAt).toLocaleDateString('en-IN');
      return [
        r.studentName.replace(/,/g, ' '),
        r.email,
        r.phone,
        r.department.replace(/,/g, ' '),
        r.year,
        eventTitle,
        eventDate,
        regDate,
      ].join(',');
    });

    const csv = [header, ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=registrations.csv');
    res.send(csv);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a registration
// @route   DELETE /api/registrations/:id
// @access  Admin
export const deleteRegistration = async (req, res, next) => {
  try {
    const registration = await Registration.findByIdAndDelete(req.params.id);
    if (!registration) {
      res.status(404);
      return next(new Error('Registration not found'));
    }
    res.json({ success: true, message: 'Registration deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk delete registrations
// @route   POST /api/registrations/bulk-delete
// @access  Admin
export const bulkDeleteRegistrations = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400);
      return next(new Error('Array of IDs is required'));
    }
    await Registration.deleteMany({ _id: { $in: ids } });
    res.json({ success: true, message: `${ids.length} registrations deleted` });
  } catch (error) {
    next(error);
  }
};
