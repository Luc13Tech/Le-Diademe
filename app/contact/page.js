import ContactForm from '../../components/ContactForm';
import { Icon } from '../../components/Icons';
import PageHero from '../../components/PageHero';
import { dict } from '../../lib/i18n';
import { apiGet, getLang } from '../../lib/server';
import { telLink, tr, waLink } from '../../lib/util';
import { heroImage } from '../../lib/heroes';

export async function generateMetadata({ searchParams }) {
  const t = dict(await getLang(searchParams));
  return { title: t.contact.title, description: t.contact.intro, alternates: { canonical: '/contact' } };
}

export default async function Contact({ searchParams }) {
  const lang = await getLang(searchParams);
  const t = dict(lang);
  const s = await apiGet('/public/settings');
  const c = s?.contact || {};
  return (
    <main>
      <PageHero eyebrow={t.contact.eyebrow} title={t.contact.title} text={t.contact.intro} image={heroImage('contact', s)} />
      <div className="container join-layout">
        <ContactForm lang={lang} siteKey={s?.turnstileSiteKey || ''} />
        <aside className="panel">
          <h2>{t.contact.find}</h2>
          <ul className="contact-list">
            {c.address || c.city ? <li><Icon name="pin" />{[c.address, c.city, c.country].filter(Boolean).join(', ')}</li> : null}
            {c.phone ? <li><Icon name="phone" /><a href={telLink(c.phone)}>{c.phone}</a></li> : null}
            {c.whatsapp ? <li><Icon name="whatsapp" /><a href={waLink(c.whatsapp)} target="_blank" rel="noopener noreferrer">{c.whatsapp}</a></li> : null}
            {c.email ? <li><Icon name="mail" /><a href={`mailto:${c.email}`}>{c.email}</a></li> : null}
            {tr(c.hours, lang) ? <li><Icon name="calendar" />{tr(c.hours, lang)}</li> : null}
          </ul>
          {c.mapUrl ? <a href={c.mapUrl} target="_blank" rel="noopener noreferrer" className="btn btn-line btn-sm">Google Maps</a> : null}
        </aside>
      </div>
    </main>
  );
}
