import 'server-only';
import { cookies } from 'next/headers';

/** Lecture du contenu côté serveur (rendu des pages, référencement). Données gardées 60 s. */
const BACKEND = () => (process.env.BACKEND_URL || '').replace(/\/+$/, '');

export async function apiGet(path, { revalidate = 60, withCookies = false } = {}) {
  const base = BACKEND();
  if (!base) return null;
  const headers = { Accept: 'application/json' };
  if (process.env.PROXY_SECRET) headers['x-diademe-proxy'] = process.env.PROXY_SECRET;
  if (withCookies) {
    const c = (await cookies()).toString();
    if (c) headers.Cookie = c;
  }
  try {
    const res = await fetch(`${base}/api${path}`, withCookies ? { headers, cache: 'no-store' } : { headers, next: { revalidate } });
    if (res.status === 404) return null;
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
