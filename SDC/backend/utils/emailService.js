import nodemailer from 'nodemailer';
import env from '../config/env.js';

/** Escape HTML special characters to prevent XSS */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!env.SMTP_HOST || !env.SMTP_USER) return null;

  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT),
    secure: Number(env.SMTP_PORT) === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
  return transporter;
}

/**
 * Send an email. Silently fails if SMTP is not configured.
 */
export async function sendEmail({ to, subject, html }) {
  const transport = getTransporter();
  if (!transport) {
    console.log('[EMAIL] SMTP not configured — skipping email');
    return false;
  }

  try {
    await transport.sendMail({
      from: env.SMTP_FROM,
      to,
      subject,
      html,
    });
    console.log(`[EMAIL] Sent to ${to}: ${subject}`);
    return true;
  } catch (err) {
    console.error(`[EMAIL] Failed to send to ${to}: ${err.message}`);
    return false;
  }
}

/** Registration confirmation email */
export async function sendRegistrationConfirmation({ email, studentName, eventTitle, eventDate, eventVenue }) {
  const safeName = escapeHtml(studentName);
  const safeTitle = escapeHtml(eventTitle);
  const safeDate = escapeHtml(eventDate);
  const safeVenue = escapeHtml(eventVenue);
  return sendEmail({
    to: email,
    subject: `Registration Confirmed — ${safeTitle}`,
    html: `
      <div style="font-family:sans-serif;max-width:500px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;">
        <h2 style="color:#4f46e5;">Registration Confirmed!</h2>
        <p>Hi <strong>${safeName}</strong>,</p>
        <p>You have successfully registered for:</p>
        <div style="background:#f3f4f6;padding:16px;border-radius:8px;margin:16px 0;">
          <p style="margin:0;font-weight:600;">${safeTitle}</p>
          <p style="margin:4px 0 0;color:#6b7280;font-size:14px;">${safeDate} &bull; ${safeVenue}</p>
        </div>
        <p style="color:#6b7280;font-size:14px;">See you there!</p>
        <p style="color:#9ca3af;font-size:12px;margin-top:24px;">— Self Development Club</p>
      </div>
    `,
  });
}

/** Contact form acknowledgement email */
export async function sendContactAcknowledgement({ email, name, subject }) {
  const safeName = escapeHtml(name);
  const safeSubject = escapeHtml(subject);
  return sendEmail({
    to: email,
    subject: `We received your message — ${safeSubject}`,
    html: `
      <div style="font-family:sans-serif;max-width:500px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;">
        <h2 style="color:#4f46e5;">Message Received</h2>
        <p>Hi <strong>${safeName}</strong>,</p>
        <p>Thank you for reaching out. We've received your message regarding "<em>${safeSubject}</em>" and will get back to you soon.</p>
        <p style="color:#9ca3af;font-size:12px;margin-top:24px;">— Self Development Club</p>
      </div>
    `,
  });
}

/** Reply to contact message */
export async function sendContactReply({ email, name, originalSubject, replyText }) {
  const safeName = escapeHtml(name);
  const safeSubject = escapeHtml(originalSubject);
  const safeReply = escapeHtml(replyText);
  return sendEmail({
    to: email,
    subject: `Re: ${safeSubject}`,
    html: `
      <div style="font-family:sans-serif;max-width:500px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;">
        <h2 style="color:#4f46e5;">Reply from Self Development Club</h2>
        <p>Hi <strong>${safeName}</strong>,</p>
        <div style="background:#f3f4f6;padding:16px;border-radius:8px;margin:16px 0;white-space:pre-line;">${safeReply}</div>
        <p style="color:#9ca3af;font-size:12px;margin-top:24px;">— Self Development Club</p>
      </div>
    `,
  });
}
