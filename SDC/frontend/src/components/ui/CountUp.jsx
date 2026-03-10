import { motion, useInView } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';

export default function CountUp({ value, label, suffix = '+', className = '' }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const num = Number(value) || 0;
    if (num === 0) return;
    const duration = 1500;
    const steps = 40;
    const increment = num / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= num) {
        setCount(num);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [isInView, value]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className={className}
    >
      <p className="text-4xl md:text-5xl font-extrabold tracking-tight">{count}{suffix}</p>
      <p className="mt-1 text-sm text-white/70">{label}</p>
    </motion.div>
  );
}
