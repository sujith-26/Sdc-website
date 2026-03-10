import { validationResult } from 'express-validator';
import Contact from '../models/Contact.js';
import { sendContactAcknowledgement, sendContactReply } from '../utils/emailService.js';

// @desc    Submit contact message
// @route   POST /api/contact
// @access  Public
export const submitContact = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400);
      return next(new Error(errors.array().map((e) => e.msg).join(', ')));
    }

    const message = await Contact.create(req.body);

    // Send acknowledgement email (non-blocking)
    sendContactAcknowledgement({
      email: message.email,
      name: message.name,
      subject: message.subject,
    }).catch(() => {});

    res.status(201).json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all contact messages
// @route   GET /api/contact
// @access  Admin
export const getMessages = async (_req, res, next) => {
  try {
    const messages = await Contact.find().sort({ createdAt: -1 });
    res.json({ success: true, count: messages.length, data: messages });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark message as read
// @route   PATCH /api/contact/:id/read
// @access  Admin
export const markAsRead = async (req, res, next) => {
  try {
    const message = await Contact.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );
    if (!message) {
      res.status(404);
      return next(new Error('Message not found'));
    }
    res.json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete contact message
// @route   DELETE /api/contact/:id
// @access  Admin
export const deleteMessage = async (req, res, next) => {
  try {
    const message = await Contact.findByIdAndDelete(req.params.id);
    if (!message) {
      res.status(404);
      return next(new Error('Message not found'));
    }
    res.json({ success: true, message: 'Message deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Reply to contact message
// @route   POST /api/contact/:id/reply
// @access  Admin
export const replyToMessage = async (req, res, next) => {
  try {
    const { reply } = req.body;
    if (!reply || !reply.trim()) {
      res.status(400);
      return next(new Error('Reply text is required'));
    }

    const message = await Contact.findByIdAndUpdate(
      req.params.id,
      { reply: reply.trim(), repliedAt: new Date(), isRead: true },
      { new: true }
    );

    if (!message) {
      res.status(404);
      return next(new Error('Message not found'));
    }

    // Send reply email (non-blocking)
    sendContactReply({
      email: message.email,
      name: message.name,
      originalSubject: message.subject,
      replyText: reply.trim(),
    }).catch(() => {});

    res.json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk delete contact messages
// @route   POST /api/contact/bulk-delete
// @access  Admin
export const bulkDeleteMessages = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400);
      return next(new Error('Array of IDs is required'));
    }
    await Contact.deleteMany({ _id: { $in: ids } });
    res.json({ success: true, message: `${ids.length} messages deleted` });
  } catch (error) {
    next(error);
  }
};
