'use client';

import { dict } from '../lib/i18n';
import { useCallback, useState } from 'react';
import { api, errorText } from '../lib/client';
import { Turnstile } from './Widgets';

export default function ContactForm({ lang, siteKey}) {
  const t = dict(lang);
  const [f, setF] = useState({ name: '', email: '', phone: '', company: '', subject: '', message: '', hp_check: '' });
  const [token, setToken] = useState('');
  const [st, setSt] = useState({ busy: false, err: '', ok: '' });
  const onToken = useCallback((v) => setToken(v), []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setSt({ busy: true, err: '', ok: '' });
    try {
      const r = await api('/public/contact', { method: 'POST', body: { ...f, lang, turnstileToken: token } });
      setSt({ busy: false, err: '', ok: t.contact.sent(r.ref) });
    } catch (x) {
      setSt({ busy: false, err: errorText(x), ok: '' });
    }
  };
  if (st.ok) return <div className="form-card"><div className="notice ok">{st.ok}</div></div>;
  return (
    <form className="form-card" onSubmit={submit}>
      {st.err ? <div className="notice err" style={{ marginBottom: 18 }}>{st.err}</div> : null}
      <div className="form-grid">
        <label className="lbl">{t.contact.name} <input className="input" required minLength={2} value={f.name} onChange={set('name')} autoComplete="name" /></label>
        <label className="lbl">{t.contact.email} <input className="input" type="email" required value={f.email} onChange={set('email')} autoComplete="email" /></label>
        <label className="lbl">{t.contact.phone} <input className="input" type="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" /></label>
        <label className="lbl">{t.contact.company} <input className="input" value={f.company} onChange={set('company')} autoComplete="organization" /></label>
        <label className="lbl full">{t.contact.subject} <input className="input" value={f.subject} onChange={set('subject')} /></label>
        <label className="lbl full">{t.contact.message} <textarea className="input" required minLength={5} value={f.message} onChange={set('message')} /></label>
        <input type="text" name="hp_check" value={f.hp_check} onChange={set('hp_check')} tabIndex={-1} autoComplete="off" style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true" />
        <div className="full"><Turnstile siteKey={siteKey} onToken={onToken} lang={lang} /></div>
      </div>
      <button type="submit" className="btn btn-gold" style={{ marginTop: 22 }} disabled={st.busy || (siteKey && !token)}>{t.contact.send}</button>
    </form>
  );
}
