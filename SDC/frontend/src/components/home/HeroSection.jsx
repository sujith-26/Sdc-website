import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaPlay } from 'react-icons/fa';
import sdcLogo from '../../assets/images/logo/sdc-logo.png';

/* ---------- floating blob (CSS-animated for perf) ---------- */
function Blob({ className }) {
  return <div className={`absolute rounded-full blur-3xl opacity-30 animate-blob ${className}`} />;
}

/* ---------- grid-dot overlay ---------- */
function GridOverlay() {
  return (
    <div
      className="absolute inset-0 opacity-[0.03]"
      style={{
        backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
        backgroundSize: '32px 32px',
      }}
    />
  );
}

/* ---------- kinetic word ---------- */
const wordVariants = {
  hidden: { opacity: 0, y: 40, rotateX: -40, filter: 'blur(8px)' },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    rotateX: 0,
    filter: 'blur(0px)',
    transition: { delay: 0.15 + i * 0.09, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  }),
};

function KineticHeadline({ text }) {
  const words = text.split(' ');
  return (
    <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[1.05]">
      {words.map((word, i) => (
        <motion.span
          key={i}
          custom={i}
          variants={wordVariants}
          initial="hidden"
          animate="visible"
          className="inline-block mr-[0.3em] bg-gradient-to-br from-white via-white to-gray-400 bg-clip-text text-transparent"
        >
          {word}
        </motion.span>
      ))}
    </h1>
  );
}

/* ---------- deterministic particle positions (module-level, computed once) ---------- */
function seededRandom(seed) {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

const PARTICLES = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  x: seededRandom(i * 3) * 100,
  y: seededRandom(i * 3 + 1) * 100,
  size: 2 + seededRandom(i * 3 + 2) * 3,
  dur: 4 + seededRandom(i * 5) * 6,
  delay: seededRandom(i * 7) * 4,
}));

/* ---------- main hero ---------- */
export default function HeroSection({ clubInfo }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const headline = clubInfo?.name || 'Self Development Club';
  const subtitle =
    clubInfo?.description ||
    'Empowering students through workshops, seminars, and collaborative learning experiences that shape tomorrow\'s leaders.';

  /* Deterministic particle positions (seeded from index) */
  const particles = PARTICLES;

  return (
    <section ref={ref} className="relative min-h-screen flex items-center overflow-hidden bg-dark-900 text-white">
      {/* ── Animated background layer ── */}
      <div className="absolute inset-0">
        <Blob className="w-[600px] h-[600px] -top-48 -right-48 bg-accent" />
        <Blob className="w-[500px] h-[500px] -bottom-32 -left-32 bg-purple-600 animation-delay-2000" />
        <Blob className="w-[400px] h-[400px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-pink-500 animation-delay-4000" />
        <GridOverlay />

        {/* Floating particles */}
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-white/20"
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
            animate={{ y: [0, -30, 0], opacity: [0.2, 0.6, 0.2] }}
            transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

        {/* Radial vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(10,10,15,0.6)_70%,rgba(10,10,15,0.95)_100%)]" />
      </div>

      {/* ── Content ── */}
      <motion.div style={{ y: heroY, opacity: heroOpacity }} className="relative w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="grid lg:grid-cols-[1fr_auto] gap-12 items-center">
            {/* Left – Text */}
            <div className="max-w-3xl">
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.06] backdrop-blur-lg border border-white/10 text-sm text-gray-300 mb-8"
              >
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                {clubInfo?.college || 'Kongu Engineering College'}
              </motion.div>

              <KineticHeadline text={headline} />

              {clubInfo?.motto && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 }}
                  className="mt-5 text-lg text-accent-light/80 italic font-medium"
                >
                  &ldquo;{clubInfo.motto}&rdquo;
                </motion.p>
              )}

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.6 }}
                className="mt-6 text-lg md:text-xl text-gray-400 max-w-xl leading-relaxed"
              >
                {subtitle}
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2, duration: 0.5 }}
                className="mt-10 flex flex-wrap items-center gap-4"
              >
                <Link
                  to="/events"
                  className="group relative inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-accent text-white font-semibold text-base overflow-hidden transition-shadow hover:shadow-[0_0_40px_rgba(99,102,241,0.4)]"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    Explore Events <FaArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </span>
                  <span className="absolute inset-0 bg-gradient-to-r from-accent-dark to-accent opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>

                <Link
                  to="/contact"
                  className="group inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl border-2 border-white/15 text-white font-semibold text-base backdrop-blur-sm hover:bg-white/[0.06] hover:border-white/25 transition-all"
                >
                  <FaPlay size={10} /> Join the Club
                </Link>
              </motion.div>
            </div>

            {/* Right – Logo (desktop) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ delay: 0.6, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:block"
            >
              <div className="relative w-56 h-56 xl:w-72 xl:h-72">
                {/* Glow ring */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-[-12px] rounded-full border-2 border-dashed border-accent/20"
                />
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-[-24px] rounded-full border border-purple-500/10"
                />
                <div className="relative w-full h-full rounded-full bg-gradient-to-br from-white/10 to-white/[0.02] backdrop-blur-xl border border-white/10 flex items-center justify-center p-8 shadow-2xl shadow-accent/10">
                  <img src={sdcLogo} alt="SDC Logo" className="w-full h-full object-contain drop-shadow-2xl" />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* ── Scroll indicator ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-[10px] uppercase tracking-[0.3em] text-gray-500">Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-5 h-8 rounded-full border-2 border-white/15 flex justify-center pt-1.5"
        >
          <div className="w-1 h-1.5 bg-white/30 rounded-full" />
        </motion.div>
      </motion.div>
    </section>
  );
}
