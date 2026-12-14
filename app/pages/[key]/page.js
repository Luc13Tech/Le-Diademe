import { notFound } from 'next/navigation';
import PageHero from '../../../components/PageHero';
import { dict } from '../../../lib/i18n';
import { heroImage } from '../../../lib/heroes';
import { apiGet, getLang } from '../../../lib/server';
import { cld, tr } from '../../../lib/util';

const load = (key, lang) => apiGet(`/public/pages/${encodeURIComponent(key)}?lang=${lang}`);

export async function generateMetadata({ params, searchParams }) {
  const { key } = await params;
  const p = await load(key, await getLang(searchParams));
  if (!p) return { robots: { index: false } };
  return { title: { absolute: p.seo?.title }, description: p.seo?.description, alternates: { canonical: `/pages/${key}` } };
}

export default async function TextPage({ params, searchParams }) {
  const { key } = await params;
  const lang = await getLang(searchParams);
  const [p, s] = await Promise.all([load(key, lang), apiGet('/public/settings')]);
  if (p === null) notFound();
  if (!p) return <PageHero title={dict(lang).common.unavailable} image={heroImage('pages', s)} />;
  return (
    <main>
      <PageHero title={tr(p.title, lang)} image={p.cover ? cld(p.cover, 2000) : heroImage('pages', s)} />
      <article className="container section tight" style={{ maxWidth: 860 }}>
        {p.cover ? <img src={cld(p.cover, 1600)} alt="" style={{ borderRadius: 16, marginBottom: 40, width: '100%' }} /> : null}
        <div style={{ whiteSpace: 'pre-line', fontSize: 19 }}>{tr(p.body, lang)}</div>
      </article>
    </main>
  );
}
