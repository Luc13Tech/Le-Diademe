import Link from 'next/link';
import NewsCard from '../../components/NewsCard';
import { Reveal } from '../../components/Motion';
import PageHero from '../../components/PageHero';
import { dict } from '../../lib/i18n';
import { apiGet, getLang } from '../../lib/server';
import { cld, fmtDate, tr } from '../../lib/util';
import { heroImage } from '../../lib/heroes';

export async function generateMetadata({ searchParams }) {
  const t = dict(await getLang(searchParams));
  return { title: t.news.title, alternates: { canonical: '/actualites' } };
}

export default async function NewsList({ searchParams }) {
  const sp = await searchParams;
  const lang = await getLang(searchParams);
  const t = dict(lang);
  const page = Math.max(1, Number.parseInt(sp.page, 10) || 1);
  const [r, s] = await Promise.all([apiGet(`/public/news?page=${page}`), apiGet('/public/settings')]);
  return (
    <main>
      <PageHero eyebrow={t.news.eyebrow} title={t.news.title} image={heroImage('actualites', s)} />
      <div className="container section tight">
        {r?.items?.length ? (
          <div className="news">
            {r.items.map((n, i) => (
              <Reveal key={n.id} delay={(i % 3) * 0.06} className={page === 1 && i === 0 ? 'news-feature' : 'news-item'}>
                <NewsCard n={n} lang={lang} featured={page === 1 && i === 0} />
              </Reveal>
            ))}
          </div>
        ) : <div className="empty">{r === undefined ? t.common.unavailable : t.news.none}</div>}
        {r && r.pages > 1 ? (
          <nav className="pager">
            {page > 1 ? <Link className="btn btn-line btn-sm" href={`/actualites?page=${page - 1}`}>{t.dir.prev}</Link> : null}
            <span>{page} / {r.pages}</span>
            {page < r.pages ? <Link className="btn btn-line btn-sm" href={`/actualites?page=${page + 1}`}>{t.dir.next}</Link> : null}
          </nav>
        ) : null}
      </div>
    </main>
  );
}
