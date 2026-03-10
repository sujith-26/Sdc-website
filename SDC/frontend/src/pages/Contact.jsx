import { useState } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import PageHero from '../components/ui/PageHero';
import GlassPanel from '../components/ui/GlassPanel';
import MotionButton from '../components/ui/MotionButton';
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaPaperPlane, FaLinkedin, FaGithub, FaInstagram, FaTwitter, FaCheckCircle } from 'react-icons/fa';

const initialState = { name: '', email: '', subject: '', message: '' };

const contactInfo = [
  { icon: FaEnvelope, title: 'Email', text: 'sdc@college.edu', color: 'from-blue-500 to-cyan-500' },
  { icon: FaPhone, title: 'Phone', text: '+91 98765 43210', color: 'from-green-500 to-emerald-500' },
  { icon: FaMapMarkerAlt, title: 'Address', text: 'Club Room, Main Block, College Campus', color: 'from-purple-500 to-violet-500' },
];

const socials = [
  { icon: FaLinkedin, label: 'LinkedIn', href: '#', color: 'hover:text-blue-500' },
  { icon: FaGithub, label: 'GitHub', href: '#', color: 'hover:text-gray-900 dark:hover:text-white' },
  { icon: FaInstagram, label: 'Instagram', href: '#', color: 'hover:text-pink-500' },
  { icon: FaTwitter, label: 'Twitter', href: '#', color: 'hover:text-sky-500' },
];

export default function Contact() {
  const [form, setForm] = useState(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState({ type: '', text: '' });
  const [focusedField, setFocusedField] = useState(null);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setAlert({ type: '', text: '' });
    try {
      await api.post('/contact', form);
      setAlert({ type: 'success', text: 'Message sent successfully! We will get back to you soon.' });
      setForm(initialState);
    } catch (err) {
      setAlert({
        type: 'error',
        text: err.response?.data?.message || 'Failed to send. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const inputBase = 'w-full bg-white dark:bg-dark-800 border-2 text-gray-900 dark:text-white rounded-2xl px-5 py-3.5 focus:ring-0 outline-none transition-all duration-300 placeholder:text-gray-400 dark:placeholder:text-gray-500 text-sm';
  const inputFocus = 'border-accent shadow-lg shadow-accent/10';
  const inputBlur = 'border-gray-200 dark:border-dark-600 hover:border-gray-300 dark:hover:border-dark-500';

  return (
    <section className="page-section">
      <PageHero
        badge="Get In Touch"
        title="Contact Us"
        subtitle="Have questions or suggestions? We'd love to hear from you. Drop us a message!"
      />

      <div className="page-container">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left sidebar */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact info cards */}
            {contactInfo.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
              >
                <GlassPanel className="p-5 group hover:scale-[1.02] transition-transform duration-300">
                  <div className="flex items-start gap-4">
                    <div className={`shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center shadow-lg`}>
                      <item.icon className="text-white" size={18} />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-sm">{item.title}</h3>
                      <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">{item.text}</p>
                    </div>
                  </div>
                </GlassPanel>
              </motion.div>
            ))}

            {/* Social icons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="bg-white dark:bg-dark-800 rounded-3xl border border-gray-100 dark:border-dark-700 p-6 shadow-sm"
            >
              <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-4">Follow Us</h3>
              <div className="flex items-center gap-3">
                {socials.map((s) => (
                  <motion.a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.15, y: -3 }}
                    whileTap={{ scale: 0.95 }}
                    className={`p-3 rounded-2xl bg-gray-50 dark:bg-dark-700 text-gray-400 transition-all duration-300 ${s.color} hover:shadow-lg`}
                    aria-label={s.label}
                  >
                    <s.icon size={18} />
                  </motion.a>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Contact form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="lg:col-span-3"
          >
            <GlassPanel className="p-8 md:p-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Send a Message</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">Fill in the form below and we'll get back to you.</p>

              {/* Alert */}
              {alert.text && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mb-6 px-5 py-4 rounded-2xl text-sm flex items-center gap-3 ${
                    alert.type === 'success'
                      ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800/30'
                      : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800/30'
                  }`}
                >
                  {alert.type === 'success' && <FaCheckCircle className="shrink-0" />}
                  {alert.text}
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Name</label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      onFocus={() => setFocusedField('name')}
                      onBlur={() => setFocusedField(null)}
                      placeholder="John Doe"
                      required
                      className={`${inputBase} ${focusedField === 'name' ? inputFocus : inputBlur}`}
                    />
                  </div>
                  <div className="relative">
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Email</label>
                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => setFocusedField(null)}
                      placeholder="john@example.com"
                      required
                      className={`${inputBase} ${focusedField === 'email' ? inputFocus : inputBlur}`}
                    />
                  </div>
                </div>

                <div className="relative">
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Subject</label>
                  <input
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('subject')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="What's this about?"
                    required
                    className={`${inputBase} ${focusedField === 'subject' ? inputFocus : inputBlur}`}
                  />
                </div>

                <div className="relative">
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Message</label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('message')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Tell us what's on your mind..."
                    rows={5}
                    required
                    className={`${inputBase} resize-none ${focusedField === 'message' ? inputFocus : inputBlur}`}
                  />
                </div>

                <MotionButton
                  type="submit"
                  disabled={submitting}
                  size="lg"
                  className="w-full"
                >
                  {submitting ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Sending...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <FaPaperPlane size={14} /> Send Message
                    </span>
                  )}
                </MotionButton>
              </form>
            </GlassPanel>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
