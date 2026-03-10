import { motion, useInView } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';

export default function StatsCounter({ items = [] }) {
  if (!items.length) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
      {items.map((item, i) => (
        <CountItem key={item.label} item={item} index={i} />
      ))}
    </div>
  );
}

function CountItem({ item, index }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const target = Number(item.value) || 0;
    if (target === 0) return;
    const duration = 1800;
    const steps = 50;
    const inc = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += inc;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [isInView, item.value]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="relative text-center group"
    >
      {/* Background accent glow */}
      <div className="absolute inset-0 bg-accent/5 rounded-2xl scale-90 opacity-0 group-hover:opacity-100 group-hover:scale-100 transition-all duration-500" />

      <div className="relative p-6">
        {item.icon && (
          <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-white/10 flex items-center justify-center text-accent">
            <item.icon size={22} />
          </div>
        )}
        <p className="text-4xl md:text-5xl font-black tracking-tight text-white">
          {count}
          <span className="text-accent">+</span>
        </p>
        <p className="mt-2 text-sm text-white/50 font-medium">{item.label}</p>
      </div>
    </motion.div>
  );
}
