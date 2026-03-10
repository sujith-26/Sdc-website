import { useState } from 'react';
import api from '../../api/axios';

const initialState = {
  studentName: '',
  email: '',
  phone: '',
  department: '',
  year: '',
};

export default function RegistrationForm({ eventId, onClose }) {
  const [form, setForm] = useState(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: '', text: '' });
    try {
      await api.post('/registrations', { ...form, event: eventId });
      setMessage({ type: 'success', text: 'Registration successful! See you there.' });
      setForm(initialState);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Registration failed. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = 'border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700 text-gray-900 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-colors placeholder:text-gray-400 dark:placeholder:text-gray-500';

  return (
    <div className="bg-gray-50 dark:bg-dark-800 rounded-2xl p-6 mt-4 border border-gray-100 dark:border-dark-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Event Registration</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">&times;</button>
      </div>

      {message.text && (
        <div
          className={`mb-4 px-4 py-2 rounded-xl text-sm ${
            message.type === 'success'
              ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
              : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input
          name="studentName"
          value={form.studentName}
          onChange={handleChange}
          placeholder="Full Name"
          required
          className={inputClass}
        />
        <input
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Email"
          required
          className={inputClass}
        />
        <input
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="Phone Number"
          required
          className={inputClass}
        />
        <input
          name="department"
          value={form.department}
          onChange={handleChange}
          placeholder="Department (e.g. CSE)"
          required
          className={inputClass}
        />
        <select
          name="year"
          value={form.year}
          onChange={handleChange}
          required
          className={inputClass}
        >
          <option value="">Select Year</option>
          <option value="1">1st Year</option>
          <option value="2">2nd Year</option>
          <option value="3">3rd Year</option>
          <option value="4">4th Year</option>
        </select>

        <button
          type="submit"
          disabled={submitting}
          className="sm:col-span-2 bg-accent text-white font-semibold py-2.5 rounded-xl hover:bg-accent-dark transition-colors disabled:opacity-50 shadow-lg shadow-accent/25"
        >
          {submitting ? 'Submitting...' : 'Register'}
        </button>
      </form>
    </div>
  );
}
