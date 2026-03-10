import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import SectionTitle from '../components/ui/SectionTitle';
import { FaSearch, FaDownload, FaAward, FaCalendarAlt } from 'react-icons/fa';

export default function Certificates() {
  const [email, setEmail] = useState('');
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [selectedCert, setSelectedCert] = useState(null);
  const [certData, setCertData] = useState(null);
  const certRef = useRef(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await api.get(`/registrations/certificates/lookup?email=${encodeURIComponent(email.trim())}`);
      setCertificates(res.data.data);
    } catch {
      setCertificates([]);
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (regId) => {
    try {
      const res = await api.get(`/registrations/certificate/${regId}`);
      setCertData(res.data.data);
      setSelectedCert(regId);
    } catch {
      alert('Could not load certificate');
    }
  };

  const handleDownload = () => {
    if (!certRef.current) return;
    // Use html2canvas-like approach with a simple SVG/Canvas export
    const el = certRef.current;
    const canvas = document.createElement('canvas');
    const scale = 2;
    canvas.width = el.offsetWidth * scale;
    canvas.height = el.offsetHeight * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    // Draw certificate background
    const w = el.offsetWidth;
    const h = el.offsetHeight;

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#1e293b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Border
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    // Inner border
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(30, 30, w - 60, h - 60);

    // Title
    ctx.fillStyle = '#6366f1';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SELF DEVELOPMENT CLUB', w / 2, 70);

    // Certificate of
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px sans-serif';
    ctx.fillText('CERTIFICATE OF PARTICIPATION', w / 2, 95);

    // Decorative line
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 60, 110);
    ctx.lineTo(w / 2 + 60, 110);
    ctx.stroke();

    // "This is to certify that"
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px sans-serif';
    ctx.fillText('This is to certify that', w / 2, 140);

    // Student name
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px serif';
    ctx.fillText(certData.studentName, w / 2, 175);

    // "has participated in"
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px sans-serif';
    ctx.fillText('has successfully participated in', w / 2, 205);

    // Event title
    ctx.fillStyle = '#a5b4fc';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(certData.eventTitle, w / 2, 235);

    // Date and venue
    const dateStr = new Date(certData.eventDate).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px sans-serif';
    ctx.fillText(`held on ${dateStr} at ${certData.eventVenue}`, w / 2, 260);

    // ID
    ctx.fillStyle = '#475569';
    ctx.font = '8px monospace';
    ctx.fillText(`ID: ${certData.registrationId}`, w / 2, h - 40);

    const link = document.createElement('a');
    link.download = `SDC-Certificate-${certData.studentName.replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <section className="py-20 bg-white dark:bg-dark-900 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          title="Certificates"
          subtitle="Look up and download your participation certificates."
        />

        {/* Search form */}
        <form onSubmit={handleSearch} className="mt-10 flex gap-3 max-w-md mx-auto">
          <div className="flex-1 relative">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-dark-700 rounded-xl bg-gray-50 dark:bg-dark-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-accent focus:border-transparent outline-none text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-accent text-white rounded-xl font-medium hover:bg-accent-dark transition-colors disabled:opacity-50"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {/* Results */}
        {searched && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-10"
          >
            {certificates.length === 0 ? (
              <p className="text-center text-gray-500 dark:text-gray-400 py-10">
                No certificates found for this email. Certificates are issued after event attendance is confirmed.
              </p>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-6">
                  Found {certificates.length} certificate{certificates.length > 1 ? 's' : ''}
                </p>
                {certificates.map((cert) => (
                  <motion.div
                    key={cert.registrationId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gray-50 dark:bg-dark-800 border border-gray-100 dark:border-dark-700 rounded-2xl p-5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                        <FaAward size={22} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">{cert.eventTitle}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-0.5">
                          <FaCalendarAlt size={11} />
                          {new Date(cert.eventDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          <span className="mx-1">•</span>
                          <span className="capitalize">{cert.eventCategory}</span>
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleView(cert.registrationId)}
                      className="px-4 py-2 bg-accent text-white rounded-lg text-sm font-medium hover:bg-accent-dark transition-colors flex items-center gap-2"
                    >
                      <FaDownload size={12} /> View
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Certificate Preview */}
        {certData && selectedCert && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-10"
          >
            <div
              ref={certRef}
              className="relative bg-dark-900 border-4 border-accent rounded-2xl p-10 sm:p-14 text-center overflow-hidden mx-auto max-w-2xl"
            >
              {/* Corner accents */}
              <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-accent/50" />
              <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-accent/50" />
              <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-accent/50" />
              <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-accent/50" />

              <h4 className="text-accent font-bold text-sm tracking-[0.2em] uppercase">
                Self Development Club
              </h4>
              <p className="text-gray-400 text-xs mt-1 tracking-widest uppercase">
                Certificate of Participation
              </p>

              <div className="w-20 h-0.5 bg-accent mx-auto mt-5 mb-6" />

              <p className="text-gray-400 text-sm">This is to certify that</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2 font-serif">
                {certData.studentName}
              </h2>
              <p className="text-gray-400 text-sm mt-4">has successfully participated in</p>
              <h3 className="text-xl font-bold text-accent-light mt-1">{certData.eventTitle}</h3>
              <p className="text-gray-500 text-xs mt-3">
                held on{' '}
                {new Date(certData.eventDate).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}{' '}
                at {certData.eventVenue}
              </p>

              <p className="text-gray-600 text-[10px] mt-8 font-mono">
                ID: {certData.registrationId}
              </p>
            </div>

            <div className="flex justify-center mt-6 gap-3">
              <button
                onClick={handleDownload}
                className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-white rounded-xl font-semibold hover:bg-accent-dark transition-colors shadow-lg shadow-accent/25"
              >
                <FaDownload /> Download Certificate
              </button>
              <button
                onClick={() => { setSelectedCert(null); setCertData(null); }}
                className="px-6 py-3 bg-gray-100 dark:bg-dark-800 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-dark-700 transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
