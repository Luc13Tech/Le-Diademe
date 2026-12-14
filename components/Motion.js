'use client';

import { animate, motion, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

/** Apparition douce au défilement. */
export function Reveal({ children, delay = 0, y = 28, className, as = 'div' }) {
  const reduce = useReducedMotion();
  const M = motion[as] || motion.div;
  return (
    <M className={className} initial={reduce ? false : { opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.85, delay, ease: [0.2, 0.7, 0.2, 1] }}>
      {children}
    </M>
  );
}

/** Compteur animé (chiffres clés). */
export function Counter({ value, locale = 'fr-FR' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return undefined;
    const c = animate(0, Number(value) || 0, { duration: 1.8, ease: [0.2, 0.7, 0.2, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, value]);
  return <span ref={ref}>{n.toLocaleString(locale)}</span>;
}

/** Emblème animé du héros. */
export function Emblem({ children }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className="emblem" initial={reduce ? false : { opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.4, ease: [0.2, 0.7, 0.2, 1] }}>
      <motion.div className="ring" animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}>
        <span className="dot" style={{ left: '50%', top: '-4px' }} />
      </motion.div>
      <motion.div className="ring r2" animate={reduce ? undefined : { rotate: -360 }} transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}>
        <span className="dot" style={{ left: '-4px', top: '50%' }} />
      </motion.div>
      <div className="ring r3" />
      {children}
    </motion.div>
  );
}
