import 'server-only';
import { cookies } from 'next/headers';

/** Lecture du contenu côté serveur (rendu des pages, référencement). Données gardées 60 s. */
/** Adresse du serveur réduite à son origine (tolère un « / », « /api » ou un chemin ajouté par erreur dans Vercel). */
function backendOrigin() {
  const raw = (process.env.BACKEND_URL || '').trim();
  if (!raw) return '';
  try {
    return new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).origin;
  } catch {
    return '';
  }
}
const BACKEND = backendOrigin;

const TIMEOUT = Symbol('timeout');

/**
 * timeout : au-delà, la page s'affiche sans attendre (le serveur Render peut être en veille).
 * La requête continue en arrière-plan et remplit le cache pour les visiteurs suivants.
 */
export async function apiGet(path, { revalidate = 60, withCookies = false, timeout = 3000 } = {}) {
  const base = BACKEND();
  if (!base) return null;
  const headers = { Accept: 'application/json' };
  if (process.env.PROXY_SECRET) headers['x-diademe-proxy'] = process.env.PROXY_SECRET;
  if (withCookies) {
    const c = (await cookies()).toString();
    if (c) headers.Cookie = c;
  }
  try {
    const req = fetch(`${base}/api${path}`, withCookies ? { headers, cache: 'no-store' } : { headers, next: { revalidate } });
    req.catch(() => {});
    const res = await Promise.race([req, new Promise((r) => setTimeout(() => r(TIMEOUT), timeout))]);
    if (res === TIMEOUT) throw new Error(`délai de ${timeout} ms dépassé`);
    if (res.status === 404) {
      console.error('[api]', path, '404');
      return null;
    }
    if (!res.ok) throw new Error(`API ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error('[api]', path, err.message);
    return undefined; // undefined = serveur indisponible (≠ null = introuvable)
  }
}

/** Langue de la page : ?lang=en, sinon cookie, sinon français. */
export async function getLang(searchParams) {
  const sp = (await searchParams) || {};
  if (sp.lang === 'en' || sp.lang === 'fr') return sp.lang;
  const c = (await cookies()).get('lang')?.value;
  return c === 'en' ? 'en' : 'fr';
}

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/+$/, '');
