'use client';

import { useEffect, useState } from 'react';

/**
 * Affiché quand le serveur ne répond pas encore (veille de l'offre gratuite Render : 30 à 60 s de réveil).
 * Interroge le serveur toutes les 4 s et recharge la page dès qu'il répond.
 */
export default function WakeUp({ lang = 'fr' }) {
  const [tries, setTries] = useState(0);
  useEffect(() => {
    let stop = false;
    let timer;
    const ping = async () => {
      try {
        const r = await fetch('/api/public/settings', { cache: 'no-store' });
        if (r.ok && !stop) {
          window.location.reload();
          return;
        }
      } catch { /* serveur encore endormi */ }
      if (!stop) {
        setTries((n) => n + 1);
        timer = setTimeout(ping, 4000);
      }
    };
    timer = setTimeout(ping, 1500);
    return () => { stop = true; clearTimeout(timer); };
  }, []);
  const en = lang === 'en';
  const long = tries > 25; // ≈ 1 min 40
  return (
    <div className="wakeup">
      <span className="wakeup-ring" aria-hidden="true"><img src="/logo-embleme.png" alt="" /></span>
      <p className="wakeup-title">{long ? (en ? 'The service is temporarily unavailable.' : 'Le service est momentanément indisponible.') : (en ? 'The platform is starting…' : 'La plateforme démarre…')}</p>
      <p className="wakeup-text">
        {long
          ? (en ? 'Please try again in a few minutes.' : 'Merci de réessayer dans quelques minutes.')
          : (en ? 'This can take up to a minute. The page will open by itself.' : 'Cela peut prendre jusqu’à une minute. La page s’ouvrira toute seule.')}
      </p>
      {long ? <button type="button" className="btn btn-gold" onClick={() => window.location.reload()}>{en ? 'Retry' : 'Réessayer'}</button> : <span className="wakeup-bar" aria-hidden="true" />}
    </div>
  );
}
