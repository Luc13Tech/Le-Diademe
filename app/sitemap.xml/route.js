/** Plan du site généré par le serveur (entreprises, actualités, pages), mis en cache 1 h. */
export const revalidate = 3600;

export async function GET() {
  const base = (process.env.BACKEND_URL || '').replace(/\/+$/, '');
  try {
    const res = await fetch(`${base}/api/public/sitemap.xml`, { headers: process.env.PROXY_SECRET ? { 'x-diademe-proxy': process.env.PROXY_SECRET } : {}, next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(String(res.status));
    return new Response(await res.text(), { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
  } catch {
    return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>', { status: 503, headers: { 'Content-Type': 'application/xml' } });
  }
}
