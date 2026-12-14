'use client';

import { dict } from '../lib/i18n';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useState } from 'react';
import { api, errorText } from '../lib/client';
import { Turnstile } from './Widgets';

export default function LoginForm({ lang, siteKey}) {
  const t = dict(lang);
  const router = useRouter();
  const sp = useSearchParams();
  const next = (sp.get('next') || '/espace-membre').startsWith('/') && !(sp.get('next') || '').startsWith('//') ? sp.get('next') || '/espace-membre' : '/espace-membre';
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [token, setToken] = useState('');
  const [st, setSt] = useState({ busy: false, err: '' });
  const onToken = useCallback((v) => setToken(v), []);
  const ask = async (e) => {
    e.preventDefault();
    setSt({ busy: true, err: '' });
    try {
      await api('/member/code', { method: 'POST', body: { email, lang, turnstileToken: token } });
      setSent(true);
      setSt({ busy: false, err: '' });
    } catch (x) {
      setSt({ busy: false, err: errorText(x) });
    }
  };
  const verify = async (e) => {
    e.preventDefault();
    setSt({ busy: true, err: '' });
    try {
      await api('/member/verify', { method: 'POST', body: { email, code } });
      router.push(next);
      router.refresh();
    } catch (x) {
      setSt({ busy: false, err: errorText(x) });
    }
  };
  return (
    <div className="form-card">
      {st.err ? <div className="notice err" style={{ marginBottom: 18 }}>{st.err}</div> : null}
      {!sent ? (
        <form onSubmit={ask} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <label className="lbl">{t.login.email}<input className="input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <Turnstile siteKey={siteKey} onToken={onToken} lang={lang} />
          <button type="submit" className="btn btn-gold" disabled={st.busy || (siteKey && !token)}>{t.login.getCode}</button>
        </form>
      ) : (
        <form onSubmit={verify} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="notice info">{t.login.sent}</div>
          <label className="lbl">{t.join.code}<input className="input code-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} /></label>
          <button type="submit" className="btn btn-gold" disabled={st.busy || code.length !== 6}>{t.join.verify}</button>
          <button type="button" className="btn btn-line" onClick={() => { setSent(false); setCode(''); }}>{t.common.back}</button>
        </form>
      )}
      <p className="sans small muted center" style={{ marginTop: 22 }}>{t.login.noAccount} <Link href="/adhesion" className="gold">{t.nav.join}</Link></p>
    </div>
  );
}
