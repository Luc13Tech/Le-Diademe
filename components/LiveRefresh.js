'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Invisible : quand la page a été affichée avec le contenu de secours (serveur encore en veille),
 * interroge discrètement le serveur et actualise la page une seule fois dès qu'il répond.
 */
export default function LiveRefresh() {
  const router = useRouter();
  useEffect(() => {
    let stop = false;
    let timer;
    let tries = 0;
    const ping = async () => {
      tries += 1;
      try {
        const r = await fetch('/api/public/settings', { cache: 'no-store' });
        if (r.ok && !stop) {
          stop = true;
          router.refresh();
          return;
        }
      } catch { /* encore en veille */ }
      if (!stop && tries < 30) timer = setTimeout(ping, 3000);
    };
    timer = setTimeout(ping, 1000);
    return () => { stop = true; clearTimeout(timer); };
  }, [router]);
  return null;
}
