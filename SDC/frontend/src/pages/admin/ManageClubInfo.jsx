import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { inputCls } from '../../utils/formStyles';

const API_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const emptyForm = {
  name: '',
  shortName: '',
  college: '',
  location: '',
  motto: '',
  description: '',
  about: '',
  vision: '',
  mission: '',
  founded: '',
  instagram: '',
  linkedin: '',
  github: '',
  email: '',
  yearsOfExcellence: 0,
  totalGuests: 0,
  totalEvents: 0,
  totalMembers: 0,
};

export default function ManageClubInfo() {
  const [form, setForm] = useState(emptyForm);
  const [logo, setLogo] = useState(null);
  const [currentLogo, setCurrentLogo] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    api
      .get('/club-info')
      .then((res) => {
        const d = res.data.data;
        if (d) {
          setForm({
            name: d.name || '',
            shortName: d.shortName || '',
            college: d.college || '',
            location: d.location || '',
            motto: d.motto || '',
            description: d.description || '',
            about: d.about || '',
            vision: d.vision || '',
            mission: d.mission || '',
            founded: d.founded || '',
            instagram: d.socialLinks?.instagram || '',
            linkedin: d.socialLinks?.linkedin || '',
            github: d.socialLinks?.github || '',
            email: d.socialLinks?.email || '',
            yearsOfExcellence: d.stats?.yearsOfExcellence || 0,
            totalGuests: d.stats?.totalGuests || 0,
            totalEvents: d.stats?.totalEvents || 0,
            totalMembers: d.stats?.totalMembers || 0,
          });
          setCurrentLogo(d.logo || '');
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('shortName', form.shortName);
    fd.append('college', form.college);
    fd.append('location', form.location);
    fd.append('motto', form.motto);
    fd.append('description', form.description);
    fd.append('about', form.about);
    fd.append('vision', form.vision);
    fd.append('mission', form.mission);
    fd.append('founded', form.founded);
    fd.append(
      'socialLinks',
      JSON.stringify({
        instagram: form.instagram,
        linkedin: form.linkedin,
        github: form.github,
        email: form.email,
      })
    );
    fd.append(
      'stats',
      JSON.stringify({
        yearsOfExcellence: Number(form.yearsOfExcellence),
        totalGuests: Number(form.totalGuests),
        totalEvents: Number(form.totalEvents),
        totalMembers: Number(form.totalMembers),
      })
    );
    if (logo) fd.append('logo', logo);

    try {
      const res = await api.put('/club-info', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.data?.logo) setCurrentLogo(res.data.data.logo);
      setLogo(null);
      setMessage({ type: 'success', text: 'Club info updated successfully!' });
    } catch {
      setMessage({ type: 'error', text: 'Failed to update club info.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-40"><div className="animate-spin rounded-full h-7 w-7 border-b-2 border-accent" /></div>;

  return (
    <div>

      {message && (
        <div
          className={`mb-4 px-4 py-3 rounded-lg text-sm font-medium ${
            message.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
              : 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400'
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Info */}
        <Section title="Basic Details">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Club Name" name="name" value={form.name} onChange={handleChange} required />
            <Input label="Short Name" name="shortName" value={form.shortName} onChange={handleChange} />
            <Input label="College" name="college" value={form.college} onChange={handleChange} />
            <Input label="Location" name="location" value={form.location} onChange={handleChange} />
            <Input label="Motto" name="motto" value={form.motto} onChange={handleChange} />
            <Input label="Founded Year" name="founded" value={form.founded} onChange={handleChange} type="number" />
          </div>
        </Section>

        {/* Descriptions */}
        <Section title="Descriptions">
          <TextArea label="Short Description" name="description" value={form.description} onChange={handleChange} rows={2} />
          <TextArea label="About" name="about" value={form.about} onChange={handleChange} rows={4} />
          <TextArea label="Vision" name="vision" value={form.vision} onChange={handleChange} rows={3} />
          <TextArea label="Mission" name="mission" value={form.mission} onChange={handleChange} rows={3} />
        </Section>

        {/* Logo */}
        <Section title="Logo">
          {currentLogo && (
            <div className="mb-3">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Current logo:</p>
              <img
                src={`${API_URL}${currentLogo}`}
                alt="Club logo"
                className="h-20 w-20 object-contain rounded-lg border border-gray-200 dark:border-dark-600"
              />
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setLogo(e.target.files[0])}
            className="text-sm text-gray-600 dark:text-gray-400"
          />
        </Section>

        {/* Social Links */}
        <Section title="Social Links">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Instagram URL" name="instagram" value={form.instagram} onChange={handleChange} />
            <Input label="LinkedIn URL" name="linkedin" value={form.linkedin} onChange={handleChange} />
            <Input label="GitHub URL" name="github" value={form.github} onChange={handleChange} />
            <Input label="Email" name="email" value={form.email} onChange={handleChange} type="email" />
          </div>
        </Section>

        {/* Stats */}
        <Section title="Statistics">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Input label="Years of Excellence" name="yearsOfExcellence" value={form.yearsOfExcellence} onChange={handleChange} type="number" />
            <Input label="Total Guests" name="totalGuests" value={form.totalGuests} onChange={handleChange} type="number" />
            <Input label="Total Events" name="totalEvents" value={form.totalEvents} onChange={handleChange} type="number" />
            <Input label="Total Members" name="totalMembers" value={form.totalMembers} onChange={handleChange} type="number" />
          </div>
        </Section>

        <button
          type="submit"
          disabled={submitting}
          className="bg-accent text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-accent-dark disabled:opacity-50"
        >
          {submitting ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white dark:bg-dark-800 rounded-xl border border-gray-100 dark:border-dark-700 p-5">
      <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">{title}</h2>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Input({ label, name, value, onChange, type = 'text', required }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">{label}</label>
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        className={inputCls}
      />
    </div>
  );
}

function TextArea({ label, name, value, onChange, rows = 3 }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">{label}</label>
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        rows={rows}
        className={`${inputCls} resize-none`}
      />
    </div>
  );
}
