import Link from 'next/link';
import { oppType } from '../../../lib/club';
import { notFound } from 'next/navigation';
import CompanyContacts from '../../../components/CompanyContacts';
import { Icon } from '../../../components/Icons';
import JsonLd from '../../../components/JsonLd';
import { Reveal } from '../../../components/Motion';
import { Gallery } from '../../../components/Widgets';
import { dict } from '../../../lib/i18n';
import { heroImage } from '../../../lib/heroes';
import { apiGet, getLang } from '../../../lib/server';
import { cld, fmtDate, initials, tr } from '../../../lib/util';

const load = async (slug, lang) => apiGet(`/public/companies/${encodeURIComponent(slug)}?lang=${lang}`, { revalidate: 60 });

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  const lang = await getLang(searchParams);
  const d = await load(slug, lang);
  if (!d?.company) return { title: dict(lang).notFound.title, robots: { index: false } };
  const seo = d.seo || {};
  return {
    title: { absolute: seo.title },
    description: seo.description,
    alternates: { canonical: `/membres/${slug}`, languages: { fr: `/membres/${slug}`, en: `/membres/${slug}?lang=en` } },
    openGraph: { type: 'profile', title: seo.title, description: seo.description, ...(seo.image ? { images: [{ url: cld(seo.image, 1200) }] } : {}) },
  };
}

export default async function CompanyPage({ params, searchParams }) {
  const { slug } = await params;
  const lang = await getLang(searchParams);
  const t = dict(lang);
  const [d, s] = await Promise.all([load(slug, lang), apiGet('/public/settings')]);
  if (d === null || (d && !d.company)) notFound();
  if (!d) return <main className="page-hero"><div className="container"><p>{t.common.unavailable}</p></div></main>;
  const c = d.company;
  const desc = tr(c.description, lang);
  const infos = [
    [t.company.legalForm, c.legalForm],
    [t.company.founded, c.foundedYear],
    [t.company.size, c.size ? `${c.size} ${t.company.employees}` : ''],
    [t.company.director, [c.director?.name, c.director?.title].filter(Boolean).join(' — ')],
    [t.common.since, c.memberSince ? fmtDate(c.memberSince, lang, { month: 'long', year: 'numeric' }) : ''],
  ].filter(([, v]) => v);
  return (
    <main>
      <JsonLd data={d.seo?.jsonLd} />
      <section className="co-hero">
        <div className="co-cover"><img src={c.cover ? cld(c.cover, 2000) : heroImage('entreprise', s)} alt="" /></div>
        <div className="container">
          <div className="co-id">
            <div className="lg">{c.logo ? <img src={cld(c.logo, 400)} alt={`Logo ${c.name}`} /> : <span className="ini">{initials(c.name)}</span>}</div>
            <div style={{ flex: 1, minWidth: 260 }}>
              <div className="badges" style={{ marginBottom: 14 }}>
                {c.consortium ? <span className="badge ink"><Icon name="crown" />{t.common.consortium}</span> : null}
                {c.verified ? <span className="badge"><Icon name="check" />{t.common.verified}</span> : null}
                {[c.sector, ...(c.otherSectors || [])].filter(Boolean).map((x) => <span key={x.id} className="badge">{tr(x.name, lang)}</span>)}
                {c.sectorOther ? c.sectorOther.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 4).map((x) => <span key={x} className="badge">{x}</span>) : null}
              </div>
              <h1>{c.name}{c.acronym ? <span className="gold" style={{ fontSize: '.5em', marginLeft: 14 }}>{c.acronym}</span> : null}</h1>
              <div className="sub">{[tr(c.tagline, lang), [c.city, c.country].filter(Boolean).join(', ')].filter(Boolean).join('  ·  ')}</div>
            </div>
          </div>
        </div>
      </section>
      <div className="container co-layout">
        <div>
          <Link href="/membres" className="link-back" style={{ marginBottom: 22 }}>← {t.nav.members}</Link>
          {desc ? <Reveal><section className="panel"><h2>{t.company.about}</h2><div className="prose">{desc}</div></section></Reveal> : null}
          {c.services?.length ? (
            <Reveal><section className="panel"><h2>{t.company.services}</h2><ul className="services">{c.services.map((x) => <li key={x}>{x}</li>)}</ul></section></Reveal>
          ) : null}
          {c.gallery?.length ? <Reveal><section className="panel"><h2>{t.company.gallery}</h2><Gallery items={c.gallery} /></section></Reveal> : null}
          {d.opportunities?.length ? (
            <Reveal>
              <section className="panel">
                <h2>{t.company.opps}</h2>
                <div className="opps">
                  {d.opportunities.map((o) => (
                    <Link key={o.id} href={`/opportunites/${o.id}`} className="opp"><span className="type">{oppType(o.type, lang, o.typeLabel)}</span><h3>{o.title}</h3>{o.summary ? <p className="muted" style={{ margin: 0 }}>{o.summary}</p> : null}</Link>
                  ))}
                </div>
              </section>
            </Reveal>
          ) : null}
        </div>
        <aside className="side">
          {infos.length ? (
            <section className="panel">
              <h2>{t.company.infos}</h2>
              <dl className="kv">{infos.map(([k, v]) => [<dt key={`${k}t`}>{k}</dt>, <dd key={`${k}d`}>{v}</dd>])}</dl>
            </section>
          ) : null}
          <CompanyContacts slug={c.slug} initial={c} lang={lang} />
        </aside>
      </div>
    </main>
  );
}
