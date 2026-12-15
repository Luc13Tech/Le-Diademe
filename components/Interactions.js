'use client';

import { useEffect } from 'react';

/**
 * Réactions au toucher et petits mouvements, sur tout le site :
 * onde dorée sous le doigt (boutons, cartes, liens du menu) et barre de lecture en haut de page.
 */
const TARGETS = '.faq-item summary, .btn, .sector, .value, .club-card, .club-step, .card-co, .opp, .nav a, .mobile-menu a, .lang-switch, .club-index a, .news-card .im, .socials a';

export default function Interactions() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onDown = (e) => {
      if (reduce) return;
      const el = e.target.closest?.(TARGETS);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2.2;
      const dot = document.createElement('span');
      dot.className = 'ripple';
      dot.style.width = dot.style.height = `${size}px`;
      dot.style.left = `${e.clientX - r.left - size / 2}px`;
      dot.style.top = `${e.clientY - r.top - size / 2}px`;
      el.appendChild(dot);
      setTimeout(() => dot.remove(), 750);
    };
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        document.documentElement.style.setProperty('--read', h > 0 ? String(Math.min(1, window.scrollY / h)) : '0');
      });
    };
    document.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return <div className="read-bar" aria-hidden="true" />;
}
