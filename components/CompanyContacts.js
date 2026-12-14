'use client';

import { dict } from '../lib/i18n';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, errorText } from '../lib/client';
import { telLink, waLink } from '../lib/util';
import { Icon } from './Icons';

/** Coordonnées d'une entreprise : visibles pour les membres connectés, sinon invitation à rejoindre le club. */
export default function CompanyContacts({ slug, initial, lang}) {
  const t = dict(lang);
  const [c, setC] = useState(initial);
  const [viewer, setViewer] = useState(null);
  const [ask, setAsk] = useState(null);

  useEffect(() => {
    api(`/public/companies/${encodeURIComponent(slug)}?lang=${lang}`)
      .then((r) => {
        setC(r.company);
        setViewer(r.viewer);
      })
      .catch(() => {});
  }, [slug, lang]);

  if (c.contactsHidden) {
    return (
      <section className="locked">
        <Icon name="lock" className="big" />
        <h3 style={{ fontSize: 24, marginBottom: 10 }}>{t.company.contacts}</h3>
        <p style={{ color: '#c6bead', fontSize: 16 }}>{t.company.locked}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
          <Link href="/adhesion" className="btn btn-gold">{t.company.lockedCta}</Link>
          <Link href={`/connexion?next=/membres/${slug}`} className="btn btn-line" style={{ color: '#fff' }}>{t.company.loginCta}</Link>
        </div>
      </section>
    );
  }
  const so = c.socials || {};
  const socials = ['facebook', 'linkedin', 'instagram', 'youtube', 'tiktok', 'x'].filter((k) => so[k]);
  return (
    <section className="panel">
      <h2>{t.company.contacts}</h2>
      <ul className="contact-list">
        {c.phone ? <li><Icon name="phone" /><a href={telLink(c.phone)}>{c.phone}</a></li> : null}
        {c.whatsapp ? <li><Icon name="whatsapp" /><a href={waLink(c.whatsapp)} target="_blank" rel="noopener noreferrer">{c.whatsapp}</a></li> : null}
        {c.email ? <li><Icon name="mail" /><a href={`mailto:${c.email}`}>{c.email}</a></li> : null}
        {c.website ? <li><Icon name="globe" /><a href={c.website} target="_blank" rel="noopener noreferrer">{c.website.replace(/^https:\/\/(www\.)?/, '')}</a></li> : null}
        {c.address ? <li><Icon name="pin" />{c.address}</li> : null}
      </ul>
      {socials.length ? (
        <div className="socials" style={{ marginBottom: 20 }}>
          {socials.map((k) => <a key={k} href={so[k]} target="_blank" rel="noopener noreferrer" aria-label={k}><Icon name={k} /></a>)}
        </div>
      ) : null}
      {viewer?.loggedIn && !viewer?.isOwner ? (
        <button type="button" className="btn btn-gold btn-block" onClick={() => setAsk({ subject: '', message: '' })}>
          <Icon name="send" />{t.company.contactBtn}
        </button>
      ) : null}
      {ask ? <RequestModal to={slug} name={c.name} lang={lang} onClose={() => setAsk(null)} /> : null}
    </section>
  );
}

/** Demande de mise en relation (aussi utilisée depuis une opportunité). */
export function RequestModal({ to, name, opportunity, defaultSubject = '', lang, onClose }) {
  const t = dict(lang);
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState('');
  const [state, setState] = useState({ busy: false, err: '', ok: '' });
  const send = async (e) => {
    e.preventDefault();
    setState({ busy: true, err: '', ok: '' });
    try {
      const r = await api('/member/requests', { method: 'POST', body: { toCompany: to, opportunity, subject, message } });
      setState({ busy: false, err: '', ok: lang === 'en' ? `Request sent (reference ${r.ref}).` : `Demande envoyée (référence ${r.ref}). L’entreprise la reçoit dans son espace${r.emailSent ? ' et par e-mail' : ''}.` });
    } catch (x) {
      setState({ busy: false, err: errorText(x), ok: '' });
    }
  };
  return (
    <div className="modal-back" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={send}>
        <h3>{t.company.contactBtn}</h3>
        <p className="muted small sans">{name}</p>
        {state.ok ? <div className="notice ok">{state.ok}</div> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {state.err ? <div className="notice err">{state.err}</div> : null}
            <label className="lbl">{t.contact.subject}<input className="input" required minLength={3} maxLength={200} value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
            <label className="lbl">{t.contact.message}<textarea className="input" required minLength={20} maxLength={5000} value={message} onChange={(e) => setMessage(e.target.value)} /></label>
          </div>
        )}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
          <button type="button" className="btn btn-line btn-sm" onClick={onClose}>{t.common.close}</button>
          {!state.ok ? <button type="submit" className="btn btn-gold btn-sm" disabled={state.busy}>{t.common.send}</button> : null}
        </div>
      </form>
    </div>
  );
}
