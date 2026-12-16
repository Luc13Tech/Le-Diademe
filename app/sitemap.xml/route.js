/**
 * Plan du site pour Google.
 * Toujours servi (réponse 200), même si le serveur Render est en veille : les pages principales
 * sont connues ici ; les fiches d'entreprises, actualités et pages viennent du serveur (cache 1 h).
 * Les adresses utilisent le domaine par lequel Google lit le plan (ex. diademeconnect.com).
 */
export const dynamic = 'force-dynamic';

const STATIC = [
  ['/', 'daily', '1.0'],
  ['/le-club', 'monthly', '0.9'],
  ['/le-fondateur', 'monthly', '0.8'],
  ['/membres', 'daily', '0.9'],
  ['/opportunites', 'daily', '0.8'],
  ['/adhesion', 'monthly', '0.8'],
  ['/actualites', 'weekly', '0.7'],
  ['/evenements', 'weekly', '0.7'],
  ['/questions-frequentes', 'monthly', '0.6'],
  ['/contact', 'yearly', '0.6'],
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const SAFE = /^[a-z0-9-]{1,120}$/i;

function baseUrl(request) {
  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').split(',')[0].trim();
  if (/^[a-z0-9.-]+(:\d+)?$/i.test(host) && !host.startsWith('localhost') && !host.startsWith('127.')) return `https://${host}`;
  return (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/+$/, '') || 'https://diademeconnect.com';
}

async function loadData() {
  const backend = (process.env.BACKEND_URL || '').replace(/\/+$/, '');
  if (!backend) return null;
  try {
    const origin = new URL(backend).origin;
    const res = await fetch(`${origin}/api/public/sitemap`, {
      headers: process.env.PROXY_SECRET ? { 'x-diademe-proxy': process.env.PROXY_SECRET } : {},
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null; // serveur en veille : on sert quand même les pages principales
  }
}

export async function GET(request) {
  const base = baseUrl(request);
  const now = new Date().toISOString();
  const d = (await loadData()) || {};
  const date = (v) => { const t = new Date(v || now); return Number.isNaN(t.getTime()) ? now : t.toISOString(); };
  const entries = [
    ...STATIC.map(([p, f, pr]) => [p, now, f, pr]),
    ...(d.companies || []).filter((c) => SAFE.test(c.slug || '')).map((c) => [`/membres/${c.slug}`, date(c.updatedAt), 'weekly', '0.8']),
    ...(d.news || []).filter((n) => SAFE.test(n.slug || '')).map((n) => [`/actualites/${n.slug}`, date(n.updatedAt), 'monthly', '0.6']),
    ...(d.pages || []).filter((p) => SAFE.test(p.key || '')).map((p) => [`/pages/${p.key}`, date(p.updatedAt), 'yearly', '0.4']),
  ];
  const urls = entries.map(([path, mod, freq, prio]) => {
    const loc = `${base}${path === '/' ? '/' : path}`;
    const en = `${loc}?lang=en`;
    return `  <url><loc>${esc(loc)}</loc><lastmod>${mod}</lastmod><changefreq>${freq}</changefreq><priority>${prio}</priority>`
      + `<xhtml:link rel="alternate" hreflang="fr" href="${esc(loc)}"/><xhtml:link rel="alternate" hreflang="en" href="${esc(en)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${esc(loc)}"/></url>`;
  }).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=600, s-maxage=3600' } });
}
