'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { cld, tr } from '../lib/util';

/** Statistiques anonymes : page vue + présence toutes les 60 s (aucune donnée personnelle). */
export function Tracker({ lang }) {
  const path = usePathname();
  useEffect(() => {
    let vid = '';
    try {
      vid = localStorage.getItem('dm_vid') || '';
      if (!vid) {
        vid = crypto.randomUUID();
        localStorage.setItem('dm_vid', vid);
      }
    } catch {
      vid = '';
    }
    if (!vid) return undefined;
    const send = (ping) =>
      fetch('/api/public/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vid, path: path.replace(/[^A-Za-z0-9/_\-.]/g, '').slice(0, 120) || '/', ref: ping ? '' : document.referrer, lang, w: window.innerWidth, ping }),
        keepalive: true,
      }).catch(() => {});
    send(false);
    const id = setInterval(() => document.visibilityState === 'visible' && send(true), 60000);
    return () => clearInterval(id);
  }, [path, lang]);
  return null;
}

/**
 * Annonces et publicités (gérées dans l'administration) : format paysage 1600 × 600 (8:3).
 * L'image est toujours affichée en entier (jamais coupée), sur un fond flou tiré de la même image.
 * Défilement automatique toutes les 5 s, pause au survol, glisser du doigt sur téléphone.
 */
export function Banners({ items, lang }) {
  const [i, setI] = useState(0);
  const [pause, setPause] = useState(false);
  const touch = useRef(null);
  const n = items.length;
  useEffect(() => {
    if (n < 2 || pause) return undefined;
    const id = setInterval(() => document.visibilityState === 'visible' && setI((x) => (x + 1) % n), 5000);
    return () => clearInterval(id);
  }, [n, pause]);
  if (!n) return null;
  const go = (d) => setI((x) => (x + d + n) % n);
  const onStart = (e) => { touch.current = e.touches[0].clientX; setPause(true); };
  const onEnd = (e) => {
    const x0 = touch.current; touch.current = null; setPause(false);
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };
  return (
    <div className="banners" role="region" aria-roledescription="carousel" aria-label={lang === 'en' ? 'Announcements' : 'Annonces'}
      onMouseEnter={() => setPause(true)} onMouseLeave={() => setPause(false)} onTouchStart={onStart} onTouchEnd={onEnd}>
      <div className="track" style={{ transform: `translateX(-${i * 100}%)` }}>
        {items.map((b, k) => {
          const src = cld(b.image, 1800);
          const title = tr(b.title, lang);
          const inner = (
            <>
              <img className="bg" src={cld(b.image, 400)} alt="" aria-hidden="true" loading="lazy" />
              <img className="pic" src={src} alt={title || ''} loading={k ? 'lazy' : 'eager'} />
              {title ? <div className="cap">{title}</div> : null}
            </>
          );
          return (
            <div className="slide" key={b.id} aria-hidden={k !== i}>
              {b.link ? (
                <a href={b.link} target={b.link.startsWith('/') ? undefined : '_blank'} rel="noopener noreferrer" tabIndex={k === i ? 0 : -1}>
                  {inner}
                  <span className="go" aria-hidden="true">{lang === 'en' ? 'Learn more' : 'En savoir plus'} →</span>
                </a>
              ) : inner}
            </div>
          );
        })}
      </div>
      {n > 1 ? (
        <>
          <button type="button" className="nav prev" onClick={() => go(-1)} aria-label={lang === 'en' ? 'Previous' : 'Précédente'}>‹</button>
          <button type="button" className="nav next" onClick={() => go(1)} aria-label={lang === 'en' ? 'Next' : 'Suivante'}>›</button>
          <div className="dots">
            {items.map((b, k) => <button type="button" key={b.id} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`${k + 1} / ${n}`} />)}
          </div>
        </>
      ) : null}
    </div>
  );
}

/** Cloudflare Turnstile (anti-robots). Rien n'est affiché si la clé n'est pas configurée. */
export function Turnstile({ siteKey, onToken, lang }) {
  const box = useRef(null);
  useEffect(() => {
    if (!siteKey || !box.current) return undefined;
    let widget;
    const render = () => {
      if (!window.turnstile || !box.current) return;
      widget = window.turnstile.render(box.current, { sitekey: siteKey, language: lang === 'en' ? 'en' : 'fr', callback: onToken, 'expired-callback': () => onToken(''), theme: 'light' });
    };
    if (window.turnstile) render();
    else {
      let s = document.getElementById('cf-turnstile');
      if (!s) {
        s = document.createElement('script');
        s.id = 'cf-turnstile';
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        s.async = true;
        document.head.appendChild(s);
      }
      s.addEventListener('load', render);
    }
    return () => {
      try {
        if (widget !== undefined) window.turnstile?.remove(widget);
      } catch {
        /* rien */
      }
    };
  }, [siteKey, lang, onToken]);
  if (!siteKey) return null;
  return <div ref={box} className="turnstile" />;
}

/** Galerie avec agrandissement. */
export function Gallery({ items }) {
  const [open, setOpen] = useState(null);
  return (
    <>
      <div className="gallery">
        {items.map((g) => (
          <button key={g.id} type="button" onClick={() => setOpen(g)} aria-label={g.caption || 'Image'}>
            <img src={cld(g.url, 600)} alt={g.caption || ''} loading="lazy" />
          </button>
        ))}
      </div>
      {open ? (
        <div className="lightbox" onClick={() => setOpen(null)} role="dialog" aria-modal="true">
          <img src={cld(open.url, 1800)} alt={open.caption || ''} />
        </div>
      ) : null}
    </>
  );
}
