import { NextResponse } from 'next/server';

/**
 * Relais du site vers le serveur (Render) : le navigateur appelle /api/… sur le domaine du site
 * (cookie de l'espace membre « maison », aucun sous-domaine), et le site transmet la requête au serveur
 * avec le secret partagé, l'adresse IP et le pays réels du visiteur.
 */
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

export function proxy(request) {
  const backend = backendOrigin();
  if (!backend) return NextResponse.json({ error: 'Serveur non configuré (BACKEND_URL).' }, { status: 503 });
  const { pathname, search } = request.nextUrl;
  const headers = new Headers(request.headers);
  for (const h of ['host', 'x-forwarded-host', 'x-diademe-proxy', 'x-client-ip', 'x-client-country']) headers.delete(h);
  const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-real-ip') || (request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  const country = request.headers.get('cf-ipcountry') || request.headers.get('x-vercel-ip-country') || '';
  if (process.env.PROXY_SECRET) headers.set('x-diademe-proxy', process.env.PROXY_SECRET);
  if (ip) headers.set('x-client-ip', ip);
  if (country) headers.set('x-client-country', country);
  return NextResponse.rewrite(new URL(`${pathname}${search}`, backend), { request: { headers } });
}

export const config = { matcher: '/api/:path*' };
