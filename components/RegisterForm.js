'use client';

import { dict } from '../lib/i18n';
import { MEMBER_TYPES } from '../lib/club';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { api, errorText } from '../lib/client';
import { Turnstile } from './Widgets';
import SectorPicker, { sectorPayload } from './SectorPicker';

/** Inscription en trois étapes : le responsable, l'entreprise, la confirmation par code. */
export default function RegisterForm({ lang, siteKey, sectors}) {
  const t = dict(lang);
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [p, setP] = useState({ name: '', email: '', phone: '', position: '' });
  const [sec, setSec] = useState({ ids: [], other: '' });
  const [c, setC] = useState({ companyName: '', memberType: '', legalForm: '', country: '', city: '', phone: '', email: '', website: '', tagline: '' });
  const [consent, setConsent] = useState(false);
  const [trap, setTrap] = useState('');
  const [token, setToken] = useState('');
  const [code, setCode] = useState('');
  const [st, setSt] = useState({ busy: false, err: '', info: '' });
  const onToken = useCallback((v) => setToken(v), []);
  const setPf = (k) => (e) => setP({ ...p, [k]: e.target.value });
  const setCf = (k) => (e) => setC({ ...c, [k]: e.target.value });

  const register = async (e) => {
    e.preventDefault();
    setSt({ busy: true, err: '', info: '' });
    try {
      await api('/member/register', {
        method: 'POST',
        body: {
          ...p,
          companyName: c.companyName,
          company: { memberType: c.memberType || undefined, ...sectorPayload(sec), legalForm: c.legalForm, country: c.country, city: c.city, phone: c.phone, email: c.email, website: c.website, tagline: { fr: lang === 'fr' ? c.tagline : '', en: lang === 'en' ? c.tagline : '' } },
          lang,
          consent,
          hp_check: trap,
          turnstileToken: token,
        },
      });
      setStep(3);
      setSt({ busy: false, err: '', info: '' });
    } catch (x) {
      setSt({ busy: false, err: errorText(x), info: '' });
    }
  };
  const verify = async (e) => {
    e.preventDefault();
    setSt({ busy: true, err: '', info: '' });
    try {
      await api('/member/verify', { method: 'POST', body: { email: p.email, code } });
      router.push('/espace-membre?bienvenue=1');
      router.refresh();
    } catch (x) {
      setSt({ busy: false, err: errorText(x), info: '' });
    }
  };
  const resend = async () => {
    setSt({ busy: true, err: '', info: '' });
    try {
      await api('/member/code', { method: 'POST', body: { email: p.email, lang, turnstileToken: token } });
      setSt({ busy: false, err: '', info: t.login.sent });
    } catch (x) {
      setSt({ busy: false, err: errorText(x), info: '' });
    }
  };

  return (
    <div className="form-card">
      <div className="stepper">
        {[t.join.step1, t.join.step2, t.join.step3].map((l, i) => <div key={l} className={step === i + 1 ? 'on' : step > i + 1 ? 'done' : ''}>{i + 1}. {l}</div>)}
      </div>
      {st.err ? <div className="notice err" style={{ marginBottom: 18 }}>{st.err}</div> : null}
      {st.info ? <div className="notice ok" style={{ marginBottom: 18 }}>{st.info}</div> : null}

      {step === 1 ? (
        <form onSubmit={(e) => { e.preventDefault(); setStep(2); }}>
          <div className="form-grid">
            <label className="lbl full"><span>{t.join.name} <span className="req">*</span></span><input className="input" required minLength={2} value={p.name} onChange={setPf('name')} autoComplete="name" /></label>
            <label className="lbl"><span>{t.join.email} <span className="req">*</span></span><input className="input" type="email" required value={p.email} onChange={setPf('email')} autoComplete="email" /><span className="small" style={{ color: 'var(--muted)' }}>{t.join.emailHelp}</span></label>
            <label className="lbl">{t.join.phone}<input className="input" type="tel" value={p.phone} onChange={setPf('phone')} autoComplete="tel" /></label>
            <label className="lbl full">{t.join.position}<input className="input" value={p.position} onChange={setPf('position')} autoComplete="organization-title" /></label>
          </div>
          <button type="submit" className="btn btn-gold" style={{ marginTop: 24 }}>{t.join.next}</button>
        </form>
      ) : null}

      {step === 2 ? (
        <form onSubmit={register}>
          <p className="form-note">{lang === 'en' ? 'Only fields marked * are required. You can complete your profile later from your member area.' : 'Seuls les champs marqués * sont obligatoires. Vous pourrez compléter votre fiche plus tard depuis votre espace membre.'}</p>
          <div className="form-grid">
            <label className="lbl full"><span>{t.join.companyName} <span className="req">*</span></span><input className="input" required minLength={2} value={c.companyName} onChange={setCf('companyName')} autoComplete="organization" /></label>
            <label className="lbl">{lang === 'en' ? 'You are' : 'Vous êtes'}
              <select className="input" value={c.memberType} onChange={setCf('memberType')}><option value="">—</option>{MEMBER_TYPES.map((x) => <option key={x.value} value={x.value}>{x[lang] || x.fr}</option>)}</select>
            </label>
            <div className="lbl full"><span>{lang === 'en' ? 'Business sectors' : 'Secteurs d’activité'}</span>
              <SectorPicker sectors={sectors} value={sec} onChange={setSec} lang={lang} />
            </div>
            <label className="lbl">{t.join.legalForm}<input className="input" placeholder="SARL, SA, SAS, SUARL…" value={c.legalForm} onChange={setCf('legalForm')} /></label>
            <label className="lbl">{t.join.country}<input className="input" value={c.country} onChange={setCf('country')} autoComplete="country-name" /></label>
            <label className="lbl">{t.join.city}<input className="input" value={c.city} onChange={setCf('city')} autoComplete="address-level2" /></label>
            <label className="lbl">{t.join.companyPhone}<input className="input" type="tel" value={c.phone} onChange={setCf('phone')} /></label>
            <label className="lbl">{t.join.companyEmail}<input className="input" type="email" value={c.email} onChange={setCf('email')} /></label>
            <label className="lbl full"><span>{t.join.website} <span className="opt">({lang === 'en' ? 'optional' : 'facultatif'})</span></span><input className="input" inputMode="url" autoComplete="url" placeholder={lang === 'en' ? 'e.g. www.mycompany.com' : 'ex. www.monentreprise.com'} value={c.website} onChange={setCf('website')} /></label>
            <label className="lbl full">{t.join.tagline}<input className="input" maxLength={200} value={c.tagline} onChange={setCf('tagline')} /></label>
            <input type="text" name="hp_check" value={trap} onChange={(e) => setTrap(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
            <label className="chk full"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
              <span>{t.join.consent} <Link href="/pages/charte" target="_blank" className="gold">{lang === 'en' ? 'Charter' : 'Charte'}</Link> · <Link href="/pages/confidentialite" target="_blank" className="gold">{lang === 'en' ? 'Privacy' : 'Confidentialité'}</Link></span>
            </label>
            <div className="full"><Turnstile siteKey={siteKey} onToken={onToken} lang={lang} /></div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 24, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-line" onClick={() => setStep(1)}>{t.join.prev}</button>
            <button type="submit" className="btn btn-gold" disabled={st.busy || !consent || (siteKey && !token)}>{st.busy ? t.common.loading : t.join.submit}</button>
          </div>
        </form>
      ) : null}

      {step === 3 ? (
        <form onSubmit={verify}>
          <h2 style={{ fontSize: 30, marginBottom: 10 }}>{t.join.codeTitle}</h2>
          <p className="muted">{t.join.codeText(p.email)}</p>
          <label className="lbl">{t.join.code}<input className="input code-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} /></label>
          <div style={{ display: 'flex', gap: 10, marginTop: 22, flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-gold" disabled={st.busy || code.length !== 6}>{t.join.verify}</button>
            <button type="button" className="btn btn-line" onClick={resend} disabled={st.busy}>{t.join.resend}</button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
