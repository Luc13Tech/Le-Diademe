export const dynamic = 'force-dynamic';

/** robots.txt : indique à Google le plan du site, sur le domaine par lequel il est lu. */
export function GET(request) {
  const conf = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/+$/, '');
  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').split(',')[0].trim();
  const site = /^https:\/\/[a-z0-9.-]+$/i.test(conf) && !conf.endsWith('.vercel.app')
    ? conf
    : /^[a-z0-9.-]+(:\d+)?$/i.test(host) && !host.startsWith('localhost') && !host.startsWith('127.') ? `https://${host}` : conf;
  const body = `User-agent: *\nAllow: /\nDisallow: /espace-membre\nDisallow: /connexion\nDisallow: /api/\n${site ? `\nSitemap: ${site}/sitemap.xml\n` : ''}`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
