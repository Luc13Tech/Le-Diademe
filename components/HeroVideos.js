'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Arrière-plan vidéo de l'accueil : les vidéos s'enchaînent l'une après l'autre, en boucle,
 * avec un fondu. Muettes (obligatoire pour la lecture automatique, iPhone compris).
 * Si l'utilisateur a demandé à réduire les animations, seule l'image fixe s'affiche.
 */
const VIDEOS = [
  { src: '/videos/reunion-1.mp4', poster: '/videos/reunion-1.jpg' },
  { src: '/videos/reunion-2.mp4', poster: '/videos/reunion-2.jpg' },
  { src: '/videos/reunion-3.mp4', poster: '/videos/reunion-3.jpg' },
];

export default function HeroVideos() {
  const refs = [useRef(null), useRef(null)];
  const [slot, setSlot] = useState(0); // lecteur visible (0 ou 1)
  const [reduce, setReduce] = useState(false);
  const state = useRef({ index: 0, slot: 0 });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduce(mq.matches);
  }, []);

  useEffect(() => {
    if (reduce) return undefined;
    const [a, b] = refs.map((r) => r.current);
    if (!a || !b) return undefined;
    const players = [a, b];
    for (const v of players) {
      v.muted = true;
      v.defaultMuted = true;
      v.setAttribute('muted', '');
    }
    const play = (v) => {
      const p = v.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };
    // Lecteur 0 : vidéo 1 ; lecteur 1 : vidéo 2 préchargée.
    a.src = VIDEOS[0].src;
    b.src = VIDEOS[1 % VIDEOS.length].src;
    b.load();
    play(a);

    const onEnded = (e) => {
      const cur = state.current;
      if (e.target !== players[cur.slot]) return;
      const nextSlot = 1 - cur.slot;
      const next = players[nextSlot];
      next.currentTime = 0;
      play(next);
      setSlot(nextSlot);
      cur.index = (cur.index + 1) % VIDEOS.length;
      cur.slot = nextSlot;
      // Le lecteur qui vient de finir prépare la vidéo suivante (après le fondu).
      const finished = e.target;
      setTimeout(() => {
        finished.src = VIDEOS[(cur.index + 1) % VIDEOS.length].src;
        finished.load();
      }, 1400);
    };
    const onVisible = () => {
      const v = players[state.current.slot];
      if (document.visibilityState === 'visible' && v.paused) play(v);
    };
    players.forEach((v) => v.addEventListener('ended', onEnded));
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      players.forEach((v) => v.removeEventListener('ended', onEnded));
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="hero-videos" aria-hidden="true">
      {reduce ? (
        <img src={VIDEOS[0].poster} alt="" className="hero-video on" />
      ) : (
        [0, 1].map((k) => (
          <video
            key={k}
            ref={refs[k]}
            className={`hero-video ${slot === k ? 'on' : ''}`}
            poster={k === 0 ? VIDEOS[0].poster : undefined}
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            controlsList="nodownload nofullscreen noremoteplayback"
            tabIndex={-1}
          />
        ))
      )}
      <div className="hero-shade" />
    </div>
  );
}
