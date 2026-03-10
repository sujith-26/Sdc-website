import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

const ease = [0.25, 0.46, 0.45, 0.94];

export default function AnimatedSection({ children, className = '', parallax = false, fade = true }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

  if (parallax) {
    return (
      <motion.section ref={ref} style={{ y, opacity: fade ? opacity : 1 }} className={className}>
        {children}
      </motion.section>
    );
  }

  return (
    <motion.section
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.7, ease }}
      className={className}
    >
      {children}
    </motion.section>
  );
}
