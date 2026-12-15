'use client';

import { useEffect, useRef, useState } from 'react';
import { SPLASH_PATHS } from './splashPaths';

const KEY = 'diademe-intro';
const HOLD = 4300; // durée de l'animation avant l'ouverture
const OUT = 950; // durée du lever de rideau

/**
 * Ouverture de la plateforme : le logo du club se dessine trait par trait, se remplit d'or,
 * le nom apparaît, puis le rideau ivoire se lève sur le site. Une fois par visite
 * (à chaque ouverture de l'application installée). Un clic ou une touche passe l'animation.
 */
export default function Splash({ lang = 'fr' }) {
  const [state, setState] = useState('in'); // in → out → gone
  const timers = useRef([]);

  useEffect(() => {
    const root = document.documentElement;
    if (root.classList.contains('intro-skip')) {
      setState('gone');
      return undefined;
    }
    try { sessionStorage.setItem(KEY, '1'); } catch { /* navigation privée */ }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const leave = () => {
      if (timers.current.done) return;
      timers.current.done = true;
      timers.current.forEach(clearTimeout);
      setState('out');
      root.classList.remove('intro-on');
      root.classList.add('intro-reveal');
      timers.current.push(setTimeout(() => { setState('gone'); root.classList.remove('intro-reveal'); }, OUT));
    };
    timers.current.push(setTimeout(leave, reduce ? 900 : HOLD));
    const skip = (e) => { if (e.type !== 'keydown' || ['Escape', 'Enter', ' '].includes(e.key)) leave(); };
    window.addEventListener('keydown', skip);
    return () => { window.removeEventListener('keydown', skip); timers.current.forEach(clearTimeout); };
  }, []);

  if (state === 'gone') return null;
  const name = 'LE DIADÈME';
  return (
    <div
      className={`splash${state === 'out' ? ' out' : ''}`}
      role="presentation"
      aria-hidden="true"
      onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))}
    >
      <div className="splash-bg">
        <span className="splash-blob b1" />
        <span className="splash-blob b2" />
        <span className="splash-blob b3" />
        <span className="splash-rays" />
      </div>
      <div className="splash-center">
        <div className="splash-mark">
          <span className="splash-halo" />
          <svg className="splash-draw" viewBox="0 0 307 400" focusable="false">
            <defs>
              <linearGradient id="splash-gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#e9d197" />
                <stop offset=".45" stopColor="#c6a052" />
                <stop offset="1" stopColor="#8e6a26" />
              </linearGradient>
            </defs>
            {SPLASH_PATHS.map((d, i) => (
              <path key={i} d={d} pathLength="1" style={{ '--i': i }} />
            ))}
          </svg>
          <img className="splash-logo" src="/logo-embleme.png" alt="" width="307" height="400" decoding="sync" fetchPriority="high" />
          <span className="splash-shine" />
        </div>
        <div className="splash-name">
          {[...name].map((c, i) => (
            <span key={i} style={{ '--i': i }}>{c === ' ' ? ' ' : c}</span>
          ))}
        </div>
        <span className="splash-line" />
        <p className="splash-tag">
          {lang === 'en' ? 'Business, influence and project development club' : 'Club d’affaires, d’influence et de développement de projets'}
        </p>
      </div>
    </div>
  );
}

/** Script exécuté avant l'affichage : évite de rejouer l'ouverture pendant la même visite. */
export const SPLASH_BOOT = `(function(){try{var r=document.documentElement;if(sessionStorage.getItem('${KEY}'))r.classList.add('intro-skip');else r.classList.add('intro-on')}catch(e){document.documentElement.classList.add('intro-on')}})();`;
