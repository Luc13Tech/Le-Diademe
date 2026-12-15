import { revalidatePath } from 'next/cache';
import { timingSafeEqual } from 'node:crypto';

/**
 * Appelé par le serveur (Render) après chaque modification dans l'administration ou l'espace membre :
 * vide le cache des pages pour que le site affiche aussitôt le nouveau contenu.
 * Protégé par le secret partagé PROXY_SECRET.
 */
export const dynamic = 'force-dynamic';

const same = (a, b) => {
  const A = Buffer.from(String(a));
  const B = Buffer.from(String(b));
  return A.length === B.length && A.length > 0 && timingSafeEqual(A, B);
};

export async function POST(request) {
  const secret = process.env.PROXY_SECRET || '';
  if (!secret || !same(request.headers.get('x-diademe-proxy') || '', secret)) {
    return Response.json({ error: 'Non autorisé.' }, { status: 401 });
  }
  revalidatePath('/', 'layout');
  return Response.json({ ok: true, at: new Date().toISOString() });
}
