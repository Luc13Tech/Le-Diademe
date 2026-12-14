import { NextResponse } from 'next/server';

/**
 * Relais du site vers le serveur (Render) : le navigateur appelle /api/… sur le domaine du site
 * (cookie de l'espace membre « maison », aucun sous-domaine), et le site transmet la requête au serveur
 * avec le secret partagé, l'adresse IP et le pays réels du visiteur.
 */
export function proxy(request) {
  const backend = (process.env.BACKEND_URL || '').replace(/\/+$/, '');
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
