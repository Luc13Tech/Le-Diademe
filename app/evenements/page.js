import { Reveal } from '../../components/Motion';
import JsonLd from '../../components/JsonLd';
import PageHero from '../../components/PageHero';
import { dict } from '../../lib/i18n';
import { apiGet, getLang } from '../../lib/server';
import { cld, fmtDate, tr } from '../../lib/util';
import { heroImage } from '../../lib/heroes';
import Link from 'next/link';
import { rows } from '../../components/ClubSections';

export async function generateMetadata({ searchParams }) {
  const t = dict(await getLang(searchParams));
  return { title: t.news.eventsTitle, alternates: { canonical: '/evenements' } };
}

export default async function Events({ searchParams }) {
  const lang = await getLang(searchParams);
  const t = dict(lang);
  const [up, past, s, club] = await Promise.all([apiGet('/public/events'), apiGet('/public/events?past=1'), apiGet('/public/settings'), apiGet('/public/club')]);
  const prog = club?.sections?.find((x) => x.key === 'modele-economique');
  const programme = rows(tr(prog?.items2, lang));
  const list = (items) =>
    items.map((e) => (
      <Reveal key={e.id}>
        <div className="event">
          <div className="d"><div className="dd">{new Date(e.startsAt).getDate()}</div><div className="mm">{fmtDate(e.startsAt, lang, { month: 'short', year: 'numeric' })}</div></div>
          <div>
            <h3>{tr(e.title, lang)}</h3>
            <div className="muted small sans">{[fmtDate(e.startsAt, lang, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }), e.place].filter(Boolean).join(' · ')}</div>
            {e.membersOnly ? <span className="badge" style={{ marginTop: 8 }}>{t.common.membersOnly}</span> : null}
            {tr(e.description, lang) ? <p style={{ whiteSpace: 'pre-line', marginTop: 12 }}>{tr(e.description, lang)}</p> : null}
            {e.cover ? <img src={cld(e.cover, 1000)} alt="" style={{ borderRadius: 12, marginTop: 10, maxHeight: 360, objectFit: 'cover' }} loading="lazy" /> : null}
            {e.registrationLink ? <a href={e.registrationLink} target="_blank" rel="noopener noreferrer" className="btn btn-gold btn-sm" style={{ marginTop: 14 }}>{t.news.register}</a> : null}
          </div>
        </div>
      </Reveal>
    ));
  return (
    <main>
      <JsonLd data={(up || []).map((e) => ({ '@context': 'https://schema.org', '@type': 'Event', name: tr(e.title, 'fr'), startDate: e.startsAt, ...(e.endsAt ? { endDate: e.endsAt } : {}), ...(e.place ? { location: { '@type': 'Place', name: e.place, address: e.place } } : {}) }))} />
      <PageHero eyebrow={t.news.eyebrow} title={t.news.eventsTitle} image={heroImage('evenements', s)} />
      <div className="container section tight" style={{ maxWidth: 940 }}>
        {programme.length ? (
          <Reveal>
            <div className="programme">
              <span className="eyebrow">{tr(prog.items2Title, lang) || (lang === 'en' ? 'Annual programme' : 'Programme annuel')}</span>
              <ul>{programme.map((r, i) => <li key={i}><b>{r.title}</b><span>{r.text}</span></li>)}</ul>
              <Link href="/le-club#evenements" className="link-arrow">{lang === 'en' ? 'Afterworks, forums & missions' : 'Afterworks, forums & missions'}</Link>
            </div>
          </Reveal>
        ) : null}
        <h2 style={{ fontSize: 34, marginBottom: 10 }}>{t.news.upcoming}</h2>
        {up?.length ? list(up) : <p className="muted">{up === undefined ? t.common.unavailable : t.news.noEvents}</p>}
        {past?.length ? <><h2 style={{ fontSize: 34, margin: '60px 0 10px' }}>{t.news.past}</h2>{list(past)}</> : null}
      </div>
    </main>
  );
}
