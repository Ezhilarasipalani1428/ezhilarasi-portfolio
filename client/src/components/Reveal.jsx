import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Scroll-reveal used inside the active frame.
 * When a frame is inactive it renders statically (miniatures must always be
 * fully legible). A safety timer guarantees content never stays hidden if the
 * IntersectionObserver cannot resolve a 3D-transformed ancestor.
 */
export default function Reveal({ children, active = true, delay = 0, className }) {
  const reduce = useReducedMotion();
  const [forced, setForced] = useState(false);

  useEffect(() => {
    if (!active) {
      setForced(false);
      return undefined;
    }
    const timer = setTimeout(() => setForced(true), 500);
    return () => clearTimeout(timer);
  }, [active]);

  if (!active || reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      animate={forced ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
