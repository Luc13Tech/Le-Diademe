export const revalidate = 86400;

export function GET() {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/+$/, '');
  const body = `User-agent: *\nAllow: /\nDisallow: /espace-membre\nDisallow: /connexion\nDisallow: /api/\n${site ? `\nSitemap: ${site}/sitemap.xml\n` : ''}`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
