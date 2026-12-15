import Link from 'next/link';
import { MEMBER_TYPES, options } from '../../lib/club';
import { Suspense } from 'react';
import CompanyCard from '../../components/CompanyCard';
import Filters from '../../components/Filters';
import { Reveal } from '../../components/Motion';
import PageHero from '../../components/PageHero';
import { dict } from '../../lib/i18n';
import { apiGet, getLang } from '../../lib/server';
import { tr } from '../../lib/util';
import { heroImage } from '../../lib/heroes';

export async function generateMetadata({ searchParams }) {
  const t = dict(await getLang(searchParams));
  return { title: t.dir.title, description: t.dir.intro, alternates: { canonical: '/membres' } };
}

export default async function Directory({ searchParams }) {
  const sp = await searchParams;
  const lang = await getLang(searchParams);
  const t = dict(lang);
  const q = new URLSearchParams();
  for (const k of ['q', 'type', 'sector', 'country', 'consortium', 'sort', 'page']) if (typeof sp[k] === 'string' && sp[k]) q.set(k, sp[k]);
  const [r, sectors, s] = await Promise.all([apiGet(`/public/companies?${q}`, { revalidate: 30 }), apiGet('/public/sectors'), apiGet('/public/settings')]);
  const page = r?.page || 1;
  const link = (p) => {
    const n = new URLSearchParams(q);
    n.set('page', String(p));
    return `/membres?${n}`;
  };
  return (
    <main>
      <PageHero eyebrow={t.dir.eyebrow} title={t.dir.title} text={t.dir.intro} image={heroImage('membres', s)} />
      <div className="container" style={{ paddingBottom: 100 }}>
        <Suspense>
          <Filters
            fields={[
              { key: 'q', type: 'search', label: t.common.search, placeholder: t.dir.placeholder },
              { key: 'type', label: lang === 'en' ? 'Category' : 'Catégorie', options: [['', lang === 'en' ? 'All categories' : 'Toutes les catégories'], ...options(MEMBER_TYPES, lang)] },
              { key: 'sector', label: t.dir.sector, options: [['', t.dir.allSectors], ...(sectors || []).map((x) => [x.id, `${tr(x.name, lang)} (${x.companies})`])] },
              { key: 'country', label: t.dir.country, options: [['', t.dir.allCountries], ...(r?.countries || []).map((c) => [c, c])] },
              { key: 'sort', label: t.dir.sort, options: [['', t.dir.sortDefault], ['name', t.dir.sortName], ['recent', t.dir.sortRecent]] },
              { key: 'consortium', type: 'toggle', label: t.dir.onlyConsortium },
            ]}
          />
        </Suspense>
        {r === undefined ? <div className="empty">{t.common.unavailable}</div> : null}
        {r ? <p className="muted sans small" style={{ margin: '0 0 22px' }}>{t.dir.results(r.total)}</p> : null}
        {r?.items?.length ? (
          <div className="cards">
            {r.items.map((c, i) => <Reveal key={c.id} delay={(i % 4) * 0.05}><CompanyCard c={c} lang={lang} t={t} /></Reveal>)}
          </div>
        ) : r ? <div className="empty">{t.dir.none}</div> : null}
        {r && r.pages > 1 ? (
          <nav className="pager" aria-label="Pagination">
            {page > 1 ? <Link className="btn btn-line btn-sm" href={link(page - 1)}>{t.dir.prev}</Link> : null}
            <span>{page} / {r.pages}</span>
            {page < r.pages ? <Link className="btn btn-line btn-sm" href={link(page + 1)}>{t.dir.next}</Link> : null}
          </nav>
        ) : null}
      </div>
    </main>
  );
}
