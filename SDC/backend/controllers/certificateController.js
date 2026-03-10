import Registration from '../models/Registration.js';
import Event from '../models/Event.js';

// @desc    Mark attendance for registrations
// @route   PUT /api/registrations/attendance
// @access  Admin
export const markAttendance = async (req, res, next) => {
  try {
    const { ids, attended } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400);
      return next(new Error('Array of registration IDs is required'));
    }
    await Registration.updateMany(
      { _id: { $in: ids } },
      { attended: attended !== false }
    );
    res.json({ success: true, message: `${ids.length} registrations updated` });
  } catch (error) {
    next(error);
  }
};

// @desc    Issue certificates for attended registrations
// @route   PUT /api/registrations/issue-certificates
// @access  Admin
export const issueCertificates = async (req, res, next) => {
  try {
    const { eventId } = req.body;
    if (!eventId) {
      res.status(400);
      return next(new Error('Event ID is required'));
    }
    const result = await Registration.updateMany(
      { event: eventId, attended: true },
      { certificateIssued: true }
    );
    res.json({
      success: true,
      message: `Certificates issued for ${result.modifiedCount} attendees`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify and get certificate data
// @route   GET /api/registrations/certificate/:id
// @access  Public
export const getCertificate = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id).populate(
      'event',
      'title date venue category'
    );
    if (!registration) {
      res.status(404);
      return next(new Error('Registration not found'));
    }
    if (!registration.attended || !registration.certificateIssued) {
      res.status(400);
      return next(new Error('Certificate not available for this registration'));
    }
    res.json({
      success: true,
      data: {
        studentName: registration.studentName,
        email: registration.email,
        department: registration.department,
        year: registration.year,
        eventTitle: registration.event.title,
        eventDate: registration.event.date,
        eventVenue: registration.event.venue,
        eventCategory: registration.event.category,
        registrationId: registration._id,
        issuedAt: registration.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lookup certificate by email
// @route   GET /api/registrations/certificates/lookup
// @access  Public
export const lookupCertificates = async (req, res, next) => {
  try {
    const { email } = req.query;
    if (!email) {
      res.status(400);
      return next(new Error('Email is required'));
    }
    const registrations = await Registration.find({
      email: email.toLowerCase().trim(),
      attended: true,
      certificateIssued: true,
    }).populate('event', 'title date venue category');

    const certificates = registrations.map((r) => ({
      registrationId: r._id,
      studentName: r.studentName,
      eventTitle: r.event.title,
      eventDate: r.event.date,
      eventCategory: r.event.category,
    }));

    res.json({ success: true, count: certificates.length, data: certificates });
  } catch (error) {
    next(error);
  }
};
