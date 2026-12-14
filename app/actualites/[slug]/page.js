import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '../../../components/JsonLd';
import PageHero from '../../../components/PageHero';
import { dict } from '../../../lib/i18n';
import { apiGet, getLang } from '../../../lib/server';
import { cld, fmtDate, tr } from '../../../lib/util';

const load = (slug, lang) => apiGet(`/public/news/${encodeURIComponent(slug)}?lang=${lang}`);

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  const lang = await getLang(searchParams);
  const n = await load(slug, lang);
  if (!n) return { robots: { index: false } };
  return {
    title: { absolute: n.seo?.title }, description: n.seo?.description, alternates: { canonical: `/actualites/${slug}` },
    openGraph: { type: 'article', publishedTime: n.publishedAt, ...(n.seo?.image ? { images: [{ url: cld(n.seo.image, 1200) }] } : {}) },
  };
}

export default async function Article({ params, searchParams }) {
  const { slug } = await params;
  const lang = await getLang(searchParams);
  const t = dict(lang);
  const n = await load(slug, lang);
  if (n === null) notFound();
  if (!n) return <PageHero title={t.news.title} text={t.common.unavailable} />;
  return (
    <main>
      <JsonLd data={n.seo?.jsonLd} />
      <PageHero eyebrow={fmtDate(n.publishedAt, lang)} title={tr(n.title, lang)} text={tr(n.excerpt, lang)} />
      <article className="container section tight" style={{ maxWidth: 860 }}>
        {n.cover ? <img src={cld(n.cover, 1600)} alt="" style={{ borderRadius: 16, marginBottom: 40, width: '100%' }} /> : null}
        <div className="prose" style={{ whiteSpace: 'pre-line', fontSize: 20 }}>{tr(n.body, lang)}</div>
        <Link href="/actualites" className="link-back" style={{ marginTop: 40 }}>← {t.news.title}</Link>
      </article>
    </main>
  );
}
