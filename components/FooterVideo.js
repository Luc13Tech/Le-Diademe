'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Vidéo d'arrière-plan du pied de page : chargée seulement quand le pied de page approche
 * (aucun poids inutile au chargement de la page), muette, en boucle.
 */
export default function FooterVideo({ src = '/videos/reunion-2.mp4', poster = '/videos/reunion-2.jpg' }) {
  const box = useRef(null);
  const video = useRef(null);
  const [near, setNear] = useState(false);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    setReduce(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const el = box.current;
    if (!el || !('IntersectionObserver' in window)) {
      setNear(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '400px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!near || reduce || !v) return;
    v.muted = true;
    v.setAttribute('muted', '');
    const p = v.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }, [near, reduce]);

  return (
    <div ref={box} className="footer-media" aria-hidden="true">
      {near && !reduce ? (
        <video ref={video} src={src} poster={poster} muted loop playsInline autoPlay preload="auto" disablePictureInPicture tabIndex={-1} />
      ) : (
        <img src={poster} alt="" loading="lazy" />
      )}
      <div className="footer-shade" />
    </div>
  );
}
