'use client';

import { dict } from '../lib/i18n';
import { DOC_KINDS, MEMBER_TYPES, OPP_TYPES, STAGES, docKind, label, oppType } from '../lib/club';
import { msg } from '../lib/messages';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { api, errorText, uploadFile } from '../lib/client';
import { cld, fmtDate, initials, tr } from '../lib/util';
import { Icon } from './Icons';
import PageHero from './PageHero';
import SectorPicker, { sectorPayload, toSectorValue } from './SectorPicker';

const L = {
  fr: {
    hello: (n) => `Bonjour ${n}`, tabs: { home: 'Tableau de bord', profile: 'Ma fiche', media: 'Logo et images', docs: 'Pièces justificatives', opps: 'Opportunités', requests: 'Mises en relation', account: 'Mon compte' },
    status: { draft: 'Brouillon', pending: 'En cours d’examen', approved: 'Membre validé', rejected: 'À corriger', suspended: 'Suspendue' },
    statusText: {
      draft: 'Complétez votre fiche et ajoutez vos pièces, puis soumettez-la au club.',
      pending: 'Votre fiche est en cours d’examen par le club. Vous serez prévenu par e-mail.',
      approved: 'Votre entreprise est visible dans l’annuaire. Vous pouvez publier des opportunités et contacter les autres membres.',
      rejected: 'Le club demande des corrections. Modifiez votre fiche puis soumettez-la à nouveau.',
      suspended: 'Votre fiche est temporairement retirée de l’annuaire. Contactez le club.',
    },
    complete: 'Fiche complétée à', missing: 'Il reste à compléter :', submit: 'Soumettre ma fiche au club', submitted: 'Fiche soumise. Le club va l’examiner.', reason: 'Motif',
    view: 'Voir ma fiche publique', saved: 'Enregistré.', savedAuto: 'Image enregistrée.', profileSaved: 'Fiche enregistrée. Suivez les étapes ci-dessous jusqu’à « Soumettre ».', docSaved: 'Pièce enregistrée : le club la vérifiera après la soumission de votre fiche.', saveProfile: 'Enregistrer ma fiche', locked: 'Modifiable uniquement par le club après validation.',
    identity: 'Identité', presentation: 'Présentation', coords: 'Coordonnées', directorH: 'Dirigeant', socialsH: 'Réseaux sociaux',
    f: { name: 'Raison sociale', acronym: 'Sigle', sector: 'Secteur principal', legalForm: 'Forme juridique', ninea: 'NINEA / identifiant fiscal', rccm: 'RCCM', foundedYear: 'Année de création', size: 'Effectif', tagline: 'Accroche (une phrase)', description: 'Présentation de l’entreprise', services: 'Produits et services (un par ligne)', country: 'Pays', city: 'Ville', address: 'Adresse', phone: 'Téléphone', whatsapp: 'WhatsApp', email: 'E-mail de l’entreprise', website: 'Site web', directorName: 'Nom du dirigeant', directorTitle: 'Fonction' },
    fr: 'Français', en: 'English', logo: 'Logo', logoHelp: 'Carré, fond blanc ou transparent (PNG, JPG, WebP — 5 Mo max.).', cover: 'Image de couverture', coverHelp: 'Format paysage, par exemple 1600 × 600.', gallery: 'Galerie (12 images max.)',
    choose: 'Choisir une image', replace: 'Remplacer', add: 'Ajouter', remove: 'Retirer', uploading: 'Envoi en cours…',
    docsIntro: 'Vos pièces restent privées : seul le club peut les consulter.', required: 'Pièces obligatoires :', docKind: 'Type de pièce', docLabel: 'Libellé (facultatif)', docFile: 'Choisir le fichier (PDF, JPG, PNG — 10 Mo max.)', open: 'Ouvrir',
    docStatus: { pending: 'En vérification', accepted: 'Acceptée', rejected: 'Refusée' }, noDocs: 'Aucune pièce envoyée.',
    oppIntro: 'Publiez vos projets, recherches de partenaires ou appels d’offres auprès des membres du club.', newOpp: 'Nouvelle opportunité', oppNeedApproval: 'Votre entreprise doit être validée pour publier des opportunités.',
    oppStatus: { pending: 'En relecture', published: 'Publiée', rejected: 'Refusée', closed: 'Clôturée' }, close: 'Clôturer', edit: 'Modifier', del: 'Supprimer', noOpps: 'Aucune opportunité publiée.',
    of: { type: 'Type', title: 'Titre', summary: 'Résumé (une phrase)', description: 'Description détaillée', location: 'Lieu', budget: 'Budget (facultatif)', deadline: 'Date limite' },
    inbox: 'Reçues', sent: 'Envoyées', noReq: 'Aucune demande pour le moment.', from: 'De', to: 'À', replyMail: 'Répondre par e-mail', markReplied: 'Marquer comme répondue', archive: 'Archiver',
    account: 'Mes informations', position: 'Fonction', lang: 'Langue', logout: 'Se déconnecter', logoutAll: 'Fermer toutes mes sessions', memberSince: 'Membre depuis',
    welcome: 'Bienvenue dans votre espace membre. Complétez maintenant la fiche de votre entreprise.', notLogged: 'Connectez-vous pour accéder à votre espace membre.', confirmDel: 'Confirmer la suppression ?',
  },
  en: {
    hello: (n) => `Hello ${n}`, tabs: { home: 'Dashboard', profile: 'My profile', media: 'Logo and images', docs: 'Supporting documents', opps: 'Opportunities', requests: 'Introductions', account: 'My account' },
    status: { draft: 'Draft', pending: 'Under review', approved: 'Approved member', rejected: 'Changes requested', suspended: 'Suspended' },
    statusText: {
      draft: 'Complete your profile and add your documents, then submit it to the club.',
      pending: 'Your profile is being reviewed by the club. You will be notified by email.',
      approved: 'Your company is listed in the directory. You can publish opportunities and contact other members.',
      rejected: 'The club has requested changes. Update your profile and submit it again.',
      suspended: 'Your profile has been temporarily removed from the directory. Please contact the club.',
    },
    complete: 'Profile completed at', missing: 'Still to complete:', submit: 'Submit my profile to the club', submitted: 'Profile submitted. The club will review it.', reason: 'Reason',
    view: 'View my public profile', saved: 'Saved.', savedAuto: 'Image saved.', profileSaved: 'Profile saved. Follow the steps below until “Submit”.', docSaved: 'Document saved: the club will check it once your profile is submitted.', saveProfile: 'Save my profile', locked: 'Only the club can change this after approval.',
    identity: 'Identity', presentation: 'Presentation', coords: 'Contact details', directorH: 'Managing director', socialsH: 'Social media',
    f: { name: 'Company name', acronym: 'Acronym', sector: 'Main sector', legalForm: 'Legal form', ninea: 'Tax ID (NINEA)', rccm: 'Trade register (RCCM)', foundedYear: 'Year founded', size: 'Staff', tagline: 'Tagline (one sentence)', description: 'Company presentation', services: 'Products and services (one per line)', country: 'Country', city: 'City', address: 'Address', phone: 'Phone', whatsapp: 'WhatsApp', email: 'Company email', website: 'Website', directorName: 'Director’s name', directorTitle: 'Position' },
    fr: 'Français', en: 'English', logo: 'Logo', logoHelp: 'Square, white or transparent background (PNG, JPG, WebP — 5 MB max).', cover: 'Cover image', coverHelp: 'Landscape format, e.g. 1600 × 600.', gallery: 'Gallery (12 images max)',
    choose: 'Choose an image', replace: 'Replace', add: 'Add', remove: 'Remove', uploading: 'Uploading…',
    docsIntro: 'Your documents stay private: only the club can view them.', required: 'Required documents:', docKind: 'Document type', docLabel: 'Label (optional)', docFile: 'Choose the file (PDF, JPG, PNG — 10 MB max)', open: 'Open',
    docStatus: { pending: 'Being checked', accepted: 'Accepted', rejected: 'Rejected' }, noDocs: 'No document uploaded.',
    oppIntro: 'Publish your projects, partner searches or tenders to club members.', newOpp: 'New opportunity', oppNeedApproval: 'Your company must be approved before publishing opportunities.',
    oppStatus: { pending: 'Under review', published: 'Published', rejected: 'Rejected', closed: 'Closed' }, close: 'Close', edit: 'Edit', del: 'Delete', noOpps: 'No opportunity published.',
    of: { type: 'Type', title: 'Title', summary: 'Summary (one sentence)', description: 'Detailed description', location: 'Location', budget: 'Budget (optional)', deadline: 'Deadline' },
    inbox: 'Received', sent: 'Sent', noReq: 'No request yet.', from: 'From', to: 'To', replyMail: 'Reply by email', markReplied: 'Mark as replied', archive: 'Archive',
    account: 'My details', position: 'Position', lang: 'Language', logout: 'Sign out', logoutAll: 'Close all my sessions', memberSince: 'Member since',
    welcome: 'Welcome to your member area. Now complete your company profile.', notLogged: 'Sign in to access your member area.', confirmDel: 'Confirm deletion?',
  },
};

const pickFile = (accept) =>
  new Promise((resolve) => {
    const i = document.createElement('input');
    i.type = 'file';
    i.accept = accept;
    i.onchange = () => resolve(i.files[0] || null);
    i.click();
  });

export default function MemberArea({ lang, image, welcome = '' }) {
  const t = dict(lang);
  const m = L[lang === 'en' ? 'en' : 'fr'];
  const router = useRouter();
  const sp = useSearchParams();
  const [me, setMe] = useState(undefined);
  const [sectors, setSectors] = useState([]);
  const [tab, setTab] = useState('home');
  const [flash, setFlash] = useState(sp.get('bienvenue') ? { ok: m.welcome } : null);

  const reload = useCallback(async () => {
    try {
      const r = await api('/member/me');
      setMe(r);
      return r;
    } catch {
      setMe({ member: null });
      return null;
    }
  }, []);
  useEffect(() => {
    reload();
    api('/public/sectors').then(setSectors).catch(() => {});
  }, [reload]);
  useEffect(() => {
    if (me && !me.member) router.replace('/connexion?next=/espace-membre');
  }, [me, router]);

  if (me === undefined || !me.member) return <PageHero eyebrow={t.nav.area} title={me === undefined ? t.common.loading : m.notLogged} image={image} />;
  const c = me.company;
  const tabs = [
    ['home', 'crown'], ['profile', 'edit'], ['media', 'image'], ['docs', 'file'], ['opps', 'briefcase'], ['requests', 'inbox'], ['account', 'user'],
  ];
  const ctx = { m, t, lang, me, c, reload, setFlash, sectors };
  return (
    <main>
      <PageHero eyebrow={t.nav.area} title={m.hello(me.member.name.split(' ')[0])} text={c ? c.name : ''} image={image} />
      <div className="container area">
        <nav className="area-nav" aria-label={t.nav.area}>
          {tabs.map(([k, ic]) => (
            <button key={k} type="button" className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setFlash(null); window.scrollTo({ top: 260, behavior: 'smooth' }); }}>
              <Icon name={ic} />{m.tabs[k]}
              {k === 'requests' && me.unreadRequests ? <span className="count">{me.unreadRequests}</span> : null}
              {k === 'docs' && me.missing?.some((x) => x.startsWith('Pièce')) ? <span className="count">!</span> : null}
            </button>
          ))}
        </nav>
        <div>
          {flash?.ok ? <div className="notice ok" style={{ marginBottom: 18 }}>{flash.ok}</div> : null}
          {flash?.ok ? <div key={flash.ok} className="flash-toast" role="status"><Icon name="check" />{flash.ok}</div> : null}
          {flash?.err ? <div className="notice err" style={{ marginBottom: 18 }}>{flash.err}</div> : null}
          {!c ? <div className="notice warn">{lang === 'en' ? 'No company is linked to your account. Please contact the club.' : 'Aucune entreprise n’est rattachée à votre compte. Contactez le club.'}</div> : null}
          {tab === 'home' && welcome ? (
            <div className="welcome-card">
              <span className="welcome-ic" aria-hidden="true"><Icon name="crown" /></span>
              <p>{welcome}</p>
            </div>
          ) : null}
          {c && ['draft', 'rejected'].includes(c.status) && ['profile', 'media', 'docs'].includes(tab) ? <Journey {...ctx} tab={tab} go={(k) => { setTab(k); setFlash(null); window.scrollTo({ top: 260, behavior: 'smooth' }); }} /> : null}
          {c && tab === 'home' ? <Dashboard {...ctx} go={setTab} /> : null}
          {c && tab === 'profile' ? <Profile {...ctx} /> : null}
          {c && tab === 'media' ? <Media {...ctx} /> : null}
          {c && tab === 'docs' ? <Docs {...ctx} /> : null}
          {c && tab === 'opps' ? <Opps {...ctx} /> : null}
          {c && tab === 'requests' ? <Requests {...ctx} /> : null}
          {tab === 'account' ? <Account {...ctx} /> : null}
        </div>
      </div>
    </main>
  );
}

/**
 * Parcours guidé de l'entreprise qui s'inscrit : 1. Ma fiche → 2. Logo → 3. Pièces → 4. Soumettre.
 * Indique ce qui s'enregistre tout seul et ce qui demande un clic, et propose toujours l'étape suivante.
 */
function Journey({ me, c, lang, tab, go, reload, setFlash }) {
  const en = lang === 'en';
  const missing = me.missing || [];
  const isDoc = (x) => x.startsWith('Pièce');
  const need = {
    profile: missing.filter((x) => !isDoc(x) && x !== 'Logo').length,
    media: missing.includes('Logo') ? 1 : 0,
    docs: missing.filter(isDoc).length,
  };
  const ready = missing.length === 0;
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try {
      await api('/member/company/submit', { method: 'POST' });
      setFlash({ ok: en ? 'Profile submitted. The club will review it.' : 'Fiche soumise. Le club va l’examiner.' });
      await reload();
      go('home');
    } catch (x) {
      setFlash({ err: errorText(x) });
    }
    setBusy(false);
  };
  const steps = [
    ['profile', en ? 'My profile' : 'Ma fiche'],
    ['media', en ? 'Logo' : 'Logo'],
    ['docs', en ? 'Documents' : 'Pièces'],
    ['submit', en ? 'Submit' : 'Soumettre'],
  ];
  const nextTab = ['profile', 'media', 'docs'].find((k) => need[k] > 0);
  const label = Object.fromEntries(steps);
  const hint = {
    profile: en ? 'Fill in the form below, then click “Save my profile” at the bottom.' : 'Remplissez le formulaire ci-dessous, puis cliquez sur « Enregistrer ma fiche » tout en bas.',
    media: en ? 'Each image is saved automatically as soon as it is uploaded: no extra button needed.' : 'Chaque image est enregistrée automatiquement dès son envoi : aucun autre bouton à cliquer.',
    docs: en ? 'Each document is saved automatically as soon as it is uploaded: no extra button needed.' : 'Chaque pièce est enregistrée automatiquement dès son envoi : aucun autre bouton à cliquer.',
  }[tab];
  return (
    <div className="journey">
      <ol className="journey-steps">
        {steps.map(([k, l], i) => {
          const done = k === 'submit' ? false : need[k] === 0;
          const cur = k === tab;
          return (
            <li key={k} className={`${done ? 'done' : ''}${cur ? ' cur' : ''}${k === 'submit' && ready ? ' ready' : ''}`}>
              <button type="button" onClick={() => (k === 'submit' ? (ready ? submit() : nextTab && go(nextTab)) : go(k))} disabled={busy}>
                <span className="n">{done ? <Icon name="check" /> : i + 1}</span>
                <span className="l">{l}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="journey-hint"><Icon name="check" />{hint}</p>
      <div className="journey-next">
        {ready ? (
          <>
            <span>{en ? 'Your profile is complete. Last step: submit it to the club so it can be validated.' : 'Votre fiche est complète. Dernière étape : soumettez-la au club pour validation.'}</span>
            <button type="button" className="btn btn-gold" disabled={busy} onClick={submit}><Icon name="send" />{en ? 'Submit my profile to the club' : 'Soumettre ma fiche au club'}</button>
          </>
        ) : need[tab] > 0 ? (
          <span>{en ? `Still missing on this step: ${need[tab]} item${need[tab] > 1 ? 's' : ''}.` : `Il manque encore ${need[tab]} élément${need[tab] > 1 ? 's' : ''} à cette étape.`}</span>
        ) : (
          <>
            <span>{en ? 'This step is complete.' : 'Cette étape est terminée.'}</span>
            {nextTab ? <button type="button" className="btn btn-line btn-sm" onClick={() => go(nextTab)}>{en ? 'Next step' : 'Étape suivante'} : {label[nextTab]}<Icon name="arrow" /></button> : null}
          </>
        )}
      </div>
    </div>
  );
}

function StatusCard({ m, c, me, lang }) {
  const total = 9 + (me.requiredDocuments?.length || 0);
  const pct = Math.max(5, Math.round(((total - (me.missing?.length || 0)) / total) * 100));
  return (
    <div className="status-card">
      <div className="lg">{c.logo ? <img src={cld(c.logo, 200)} alt="" /> : initials(c.name)}</div>
      <div style={{ flex: 1, minWidth: 220 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <h2 style={{ fontSize: 26 }}>{c.name}</h2>
          <span className={`status-pill st-${c.status}`}>{m.status[c.status]}</span>
        </div>
        <p style={{ margin: '6px 0 0', color: '#cfc7b4', fontSize: 16 }}>{m.statusText[c.status]}</p>
        {['draft', 'rejected'].includes(c.status) ? (
          <>
            <div className="sans small" style={{ marginTop: 12, color: '#cfc7b4' }}>{m.complete} {pct} %</div>
            <div className="progress"><span style={{ width: `${pct}%` }} /></div>
          </>
        ) : null}
      </div>
      {c.status === 'approved' ? <Link href={`/membres/${c.slug}`} className="btn btn-gold btn-sm">{m.view}</Link> : null}
    </div>
  );
}

function Dashboard({ m, me, c, reload, setFlash, lang, go }) {
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try {
      await api('/member/company/submit', { method: 'POST' });
      setFlash({ ok: m.submitted });
      await reload();
    } catch (x) {
      setFlash({ err: errorText(x) });
    }
    setBusy(false);
  };
  const canSubmit = ['draft', 'rejected'].includes(c.status);
  return (
    <>
      <StatusCard m={m} c={c} me={me} lang={lang} />
      {c.status === 'rejected' && c.rejectionReason ? <div className="notice warn" style={{ marginBottom: 18 }}>{m.reason} : {c.rejectionReason}</div> : null}
      {canSubmit ? (
        <div className="panel">
          {me.missing?.length ? (
            <>
              <h2>{m.missing}</h2>
              <ul style={{ margin: '0 0 20px', paddingLeft: 20 }}>{me.missing.map((x) => <li key={x}>{msg(x, lang)}</li>)}</ul>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-line btn-sm" onClick={() => go('profile')}>{m.tabs.profile}</button>
                <button type="button" className="btn btn-line btn-sm" onClick={() => go('media')}>{m.tabs.media}</button>
                <button type="button" className="btn btn-line btn-sm" onClick={() => go('docs')}>{m.tabs.docs}</button>
              </div>
            </>
          ) : (
            <button type="button" className="btn btn-gold" disabled={busy} onClick={submit}><Icon name="send" />{m.submit}</button>
          )}
        </div>
      ) : null}
      <div className="panel">
        <dl className="kv">
          <dt>{m.memberSince}</dt><dd>{fmtDate(me.member.since, lang)}</dd>
          {c.submittedAt ? <><dt>{lang === 'en' ? 'Submitted' : 'Soumise le'}</dt><dd>{fmtDate(c.submittedAt, lang)}</dd></> : null}
          {c.approvedAt ? <><dt>{lang === 'en' ? 'Approved' : 'Validée le'}</dt><dd>{fmtDate(c.approvedAt, lang)}</dd></> : null}
          <dt>{m.tabs.docs}</dt><dd>{c.documents.length}</dd>
          {c.status === 'approved' ? <><dt>{lang === 'en' ? 'Profile views' : 'Consultations de la fiche'}</dt><dd>{c.views}</dd></> : null}
        </dl>
      </div>
    </>
  );
}

function Field({ label, children, full, help }) {
  return (
    <label className={`lbl ${full ? 'full' : ''}`}>
      {label}
      {children}
      {help ? <span className="small" style={{ color: 'var(--muted)' }}>{help}</span> : null}
    </label>
  );
}

function Profile({ m, me, c, reload, setFlash, sectors, lang }) {
  const [d, setD] = useState(() => ({
    name: c.name, acronym: c.acronym, memberType: c.memberType || '', legalForm: c.legalForm, ninea: c.ninea, rccm: c.rccm, foundedYear: c.foundedYear || '', size: c.size,
    tagline: { fr: c.tagline?.fr || '', en: c.tagline?.en || '' }, description: { fr: c.description?.fr || '', en: c.description?.en || '' }, services: (c.services || []).join('\n'),
    country: c.country, city: c.city, address: c.address, phone: c.phone, whatsapp: c.whatsapp, email: c.email, website: c.website,
    director: { name: c.director?.name || '', title: c.director?.title || '' }, socials: { ...(c.socials || {}) },
  }));
  const [sec, setSec] = useState(() => toSectorValue(c));
  const [busy, setBusy] = useState(false);
  const locked = new Set(me.lockedFields || []);
  const inp = (k, props = {}) => (
    <input className="input" value={d[k] ?? ''} readOnly={locked.has(k)} title={locked.has(k) ? m.locked : undefined} onChange={(e) => setD({ ...d, [k]: e.target.value })} {...props} />
  );
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { ...d, ...sectorPayload(sec), services: d.services.split('\n').map((x) => x.trim()).filter(Boolean), foundedYear: d.foundedYear || null };
      for (const k of locked) delete body[k];
      await api('/member/company', { method: 'PUT', body });
      await reload();
      setFlash({ ok: m.profileSaved });
      window.scrollTo({ top: 200, behavior: 'smooth' });
    } catch (x) {
      setFlash({ err: errorText(x) });
      window.scrollTo({ top: 200, behavior: 'smooth' });
    }
    setBusy(false);
  };
  const pair = (k, label, area) => (
    <div className="full" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
      {['fr', 'en'].map((lg) => (
        <label key={lg} className="lbl">{label} — {m[lg]}
          {area ? <textarea className="input" rows={7} value={d[k][lg]} onChange={(e) => setD({ ...d, [k]: { ...d[k], [lg]: e.target.value } })} />
            : <input className="input" value={d[k][lg]} onChange={(e) => setD({ ...d, [k]: { ...d[k], [lg]: e.target.value } })} />}
        </label>
      ))}
    </div>
  );
  return (
    <form className="panel" onSubmit={save}>
      <h2>{m.identity}</h2>
      <div className="form-grid">
        <Field label={m.f.name} full help={locked.has('name') ? m.locked : undefined}>{inp('name', { required: true })}</Field>
        <Field label={m.f.acronym}>{inp('acronym')}</Field>
        <Field label={lang === 'en' ? 'Member category' : 'Catégorie de membre'}>
          <select className="input" value={d.memberType} onChange={(e) => setD({ ...d, memberType: e.target.value })}><option value="">—</option>{MEMBER_TYPES.map((x) => <option key={x.value} value={x.value}>{x[lang] || x.fr}</option>)}</select>
        </Field>
        <div className="lbl full">{lang === 'en' ? 'Business sectors' : 'Secteurs d’activité'}
          <SectorPicker sectors={sectors} value={sec} onChange={setSec} lang={lang} />
        </div>
        <Field label={m.f.legalForm}>{inp('legalForm', { placeholder: 'SARL, SA, SAS…' })}</Field>
        <Field label={m.f.foundedYear}>{inp('foundedYear', { type: 'number', min: 1800, max: new Date().getFullYear() })}</Field>
        <Field label={m.f.ninea}>{inp('ninea')}</Field>
        <Field label={m.f.rccm}>{inp('rccm')}</Field>
        <Field label={m.f.size}>
          <select className="input" value={d.size} onChange={(e) => setD({ ...d, size: e.target.value })}><option value="">—</option>{['1-10', '11-50', '51-200', '201-500', '500+'].map((x) => <option key={x} value={x}>{x}</option>)}</select>
        </Field>
      </div>
      <h2 style={{ marginTop: 34 }}>{m.presentation}</h2>
      <div className="form-grid">
        {pair('tagline', m.f.tagline)}
        {pair('description', m.f.description, true)}
        <Field label={m.f.services} full><textarea className="input" rows={4} value={d.services} onChange={(e) => setD({ ...d, services: e.target.value })} /></Field>
      </div>
      <h2 style={{ marginTop: 34 }}>{m.coords}</h2>
      <div className="form-grid">
        <Field label={m.f.country}>{inp('country')}</Field>
        <Field label={m.f.city}>{inp('city')}</Field>
        <Field label={m.f.address} full>{inp('address')}</Field>
        <Field label={m.f.phone}>{inp('phone', { type: 'tel' })}</Field>
        <Field label={m.f.whatsapp}>{inp('whatsapp', { type: 'tel' })}</Field>
        <Field label={m.f.email}>{inp('email', { type: 'email' })}</Field>
        <Field label={`${m.f.website} (${lang === 'en' ? 'optional' : 'facultatif'})`}>{inp('website', { placeholder: lang === 'en' ? 'e.g. www.mycompany.com' : 'ex. www.monentreprise.com' })}</Field>
      </div>
      <h2 style={{ marginTop: 34 }}>{m.directorH}</h2>
      <div className="form-grid">
        <Field label={m.f.directorName}><input className="input" value={d.director.name} onChange={(e) => setD({ ...d, director: { ...d.director, name: e.target.value } })} /></Field>
        <Field label={m.f.directorTitle}><input className="input" value={d.director.title} onChange={(e) => setD({ ...d, director: { ...d.director, title: e.target.value } })} /></Field>
      </div>
      <h2 style={{ marginTop: 34 }}>{m.socialsH}</h2>
      <div className="form-grid">
        {['facebook', 'linkedin', 'instagram', 'youtube', 'tiktok', 'x'].map((k) => (
          <Field key={k} label={k === 'x' ? 'X (Twitter)' : k[0].toUpperCase() + k.slice(1)}>
            <input className="input" placeholder="https://" value={d.socials[k] || ''} onChange={(e) => setD({ ...d, socials: { ...d.socials, [k]: e.target.value } })} />
          </Field>
        ))}
      </div>
      <button type="submit" className="btn btn-gold" style={{ marginTop: 28 }} disabled={busy}><Icon name="check" />{m.saveProfile}</button>
    </form>
  );
}

function Media({ m, c, reload, setFlash }) {
  const [busy, setBusy] = useState('');
  const up = async (field) => {
    const file = await pickFile('image/jpeg,image/png,image/webp');
    if (!file) return;
    setBusy(field);
    try {
      await uploadFile(`/company/${field}`, file);
      await reload();
      setFlash({ ok: m.savedAuto });
    } catch (x) {
      setFlash({ err: errorText(x) });
    }
    setBusy('');
  };
  const removeImg = async (id) => {
    try {
      await api(`/member/company/gallery/${id}`, { method: 'DELETE' });
      await reload();
    } catch (x) {
      setFlash({ err: errorText(x) });
    }
  };
  const box = (field, label, help, wide) => (
    <div className="panel">
      <h2>{label}</h2>
      <div className="upload-box">
        <div className={`pv ${wide ? 'wide' : ''}`}>{c[field] ? <img src={cld(c[field], 600)} alt="" /> : label}</div>
        <div>
          <button type="button" className="btn btn-line btn-sm" disabled={!!busy} onClick={() => up(field)}><Icon name="upload" />{busy === field ? m.uploading : c[field] ? m.replace : m.choose}</button>
          <p className="small muted sans" style={{ marginTop: 10 }}>{help}</p>
        </div>
      </div>
    </div>
  );
  return (
    <>
      {box('logo', m.logo, m.logoHelp)}
      {box('cover', m.cover, m.coverHelp, true)}
      <div className="panel">
        <h2>{m.gallery}</h2>
        <div className="thumbs" style={{ marginBottom: 16 }}>
          {(c.gallery || []).map((g) => <div className="t" key={g.id}><img src={cld(g.url, 400)} alt="" /><button type="button" onClick={() => removeImg(g.id)}>{m.remove}</button></div>)}
        </div>
        {(c.gallery || []).length < 12 ? <button type="button" className="btn btn-line btn-sm" disabled={!!busy} onClick={() => up('gallery')}><Icon name="plus" />{busy === 'gallery' ? m.uploading : m.add}</button> : null}
      </div>
    </>
  );
}

function Docs({ m, me, c, reload, setFlash, lang }) {
  const [kind, setKind] = useState(me.requiredDocuments?.find((r) => !c.documents.some((d) => d.kind === r.kind && d.status !== 'rejected'))?.kind || 'autre');
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const add = async () => {
    const file = await pickFile('application/pdf,image/jpeg,image/png,image/webp');
    if (!file) return;
    setBusy(true);
    try {
      await uploadFile('/company/documents', file, { kind, label });
      setLabel('');
      await reload();
      setFlash({ ok: m.docSaved });
    } catch (x) {
      setFlash({ err: errorText(x) });
    }
    setBusy(false);
  };
  const open = async (id) => {
    try {
      const r = await api(`/member/company/documents/${id}/url`);
      window.open(r.url, '_blank', 'noopener');
    } catch (x) {
      setFlash({ err: errorText(x) });
    }
  };
  const del = async (id) => {
    if (!window.confirm(m.confirmDel)) return;
    try {
      await api(`/member/company/documents/${id}`, { method: 'DELETE' });
      await reload();
    } catch (x) {
      setFlash({ err: errorText(x) });
    }
  };
  return (
    <div className="panel">
      <h2>{m.tabs.docs}</h2>
      <p className="muted">{m.docsIntro}</p>
      {me.requiredDocuments?.length ? <div className="notice info" style={{ marginBottom: 18 }}>{m.required} {me.requiredDocuments.map((r) => docKind(r.kind, lang, r.label)).join(', ')}</div> : null}
      {c.documents.length ? c.documents.map((d) => (
        <div className="doc-row" key={d.id}>
          <span className="fi">{d.format.toUpperCase()}</span>
          <div style={{ flex: 1, minWidth: 180 }}>
            <div>{d.label || docKind(d.kind, lang, d.kindLabel)}</div>
            <div className="small muted sans">{docKind(d.kind, lang, d.kindLabel)} · {d.fileName}</div>
            {d.note ? <div className="small sans" style={{ color: 'var(--bad)' }}>{d.note}</div> : null}
          </div>
          <span className={`pill ${d.status}`}>{m.docStatus[d.status]}</span>
          <button type="button" className="btn btn-line btn-sm" onClick={() => open(d.id)}><Icon name="eye" />{m.open}</button>
          {c.status !== 'pending' && !(d.status === 'accepted' && c.status === 'approved') ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => del(d.id)} aria-label={m.remove}><Icon name="trash" /></button> : null}
        </div>
      )) : <p className="muted">{m.noDocs}</p>}
      {c.status !== 'suspended' ? (
        <div className="form-grid" style={{ marginTop: 26, alignItems: 'end' }}>
          <Field label={m.docKind}><select className="input" value={kind} onChange={(e) => setKind(e.target.value)}>{me.documentKinds.map((k) => <option key={k.kind} value={k.kind}>{docKind(k.kind, lang, k.label)}</option>)}</select></Field>
          <Field label={m.docLabel}><input className="input" value={label} maxLength={160} onChange={(e) => setLabel(e.target.value)} /></Field>
          <div className="full"><button type="button" className="btn btn-gold" disabled={busy} onClick={add}><Icon name="upload" />{busy ? m.uploading : m.docFile}</button></div>
        </div>
      ) : null}
    </div>
  );
}

function Opps({ m, c, setFlash, sectors, lang }) {
  const [list, setList] = useState(null);
  const [edit, setEdit] = useState(null);
  const load = useCallback(() => api('/member/opportunities').then(setList).catch((x) => setFlash({ err: errorText(x) })), [setFlash]);
  useEffect(() => { load(); }, [load]);
  const act = async (fn) => {
    try {
      await fn();
      await load();
    } catch (x) {
      setFlash({ err: errorText(x) });
    }
  };
  const types = list?.types || [];
  return (
    <div className="panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>{m.tabs.opps}</h2>
        {c.status === 'approved' ? <button type="button" className="btn btn-gold btn-sm" onClick={() => setEdit({ type: types[0]?.value || 'projet', stage: 'idee', title: '', summary: '', description: '', sector: '', location: '', budget: '', deadline: '' })}><Icon name="plus" />{m.newOpp}</button> : null}
      </div>
      <p className="muted" style={{ marginTop: 10 }}>{c.status === 'approved' ? m.oppIntro : m.oppNeedApproval}</p>
      {list?.items?.length ? list.items.map((o) => (
        <div className="doc-row" key={o.id}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ fontSize: 20 }}>{o.title}</div>
            <div className="small muted sans">{oppType(o.type, lang, types.find((x) => x.value === o.type)?.label)} · {label(STAGES, o.stage, lang)} · {fmtDate(o.createdAt, lang)}{o.rejectionReason && o.status === 'rejected' ? ` · ${o.rejectionReason}` : ''}</div>
          </div>
          <span className={`pill ${o.status}`}>{m.oppStatus[o.status]}</span>
          {o.status !== 'closed' ? <button type="button" className="btn btn-line btn-sm" onClick={() => setEdit({ ...o, sector: o.sector?.id || '', deadline: o.deadline ? o.deadline.slice(0, 10) : '' })}>{m.edit}</button> : null}
          {o.status === 'published' ? <button type="button" className="btn btn-line btn-sm" onClick={() => act(() => api(`/member/opportunities/${o.id}/close`, { method: 'POST' }))}>{m.close}</button> : null}
          <button type="button" className="btn btn-ghost btn-sm" aria-label={m.del} onClick={() => window.confirm(m.confirmDel) && act(() => api(`/member/opportunities/${o.id}`, { method: 'DELETE' }))}><Icon name="trash" /></button>
        </div>
      )) : <p className="muted">{list ? m.noOpps : '…'}</p>}
      {edit ? (
        <div className="modal-back" onClick={(e) => e.target === e.currentTarget && setEdit(null)}>
          <form className="modal" onSubmit={(e) => { e.preventDefault(); act(async () => { await api(edit.id ? `/member/opportunities/${edit.id}` : '/member/opportunities', { method: edit.id ? 'PUT' : 'POST', body: { ...edit, deadline: edit.deadline || null } }); setEdit(null); }); }}>
            <h3>{edit.id ? m.edit : m.newOpp}</h3>
            <div className="form-grid">
              <Field label={m.of.type}><select className="input" value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value })}>{types.map((x) => <option key={x.value} value={x.value}>{oppType(x.value, lang, x.label)}</option>)}</select></Field>
              <Field label={lang === 'en' ? 'Stage (Opportunities Committee)' : 'Niveau (Comité des Opportunités)'}><select className="input" value={edit.stage || 'idee'} onChange={(e) => setEdit({ ...edit, stage: e.target.value })}>{STAGES.map((x) => <option key={x.value} value={x.value}>{x[lang] || x.fr}</option>)}</select></Field>
              <Field label={m.f.sector}><select className="input" value={edit.sector} onChange={(e) => setEdit({ ...edit, sector: e.target.value })}><option value="">—</option>{sectors.map((x) => <option key={x.id} value={x.id}>{tr(x.name, lang)}</option>)}</select></Field>
              <Field label={m.of.title} full><input className="input" required minLength={4} maxLength={200} value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
              <Field label={m.of.summary} full><input className="input" maxLength={400} value={edit.summary} onChange={(e) => setEdit({ ...edit, summary: e.target.value })} /></Field>
              <Field label={m.of.description} full><textarea className="input" required minLength={20} rows={6} value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></Field>
              <Field label={m.of.location}><input className="input" value={edit.location} onChange={(e) => setEdit({ ...edit, location: e.target.value })} /></Field>
              <Field label={m.of.budget}><input className="input" value={edit.budget} onChange={(e) => setEdit({ ...edit, budget: e.target.value })} /></Field>
              <Field label={m.of.deadline}><input className="input" type="date" value={edit.deadline} onChange={(e) => setEdit({ ...edit, deadline: e.target.value })} /></Field>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 22 }}>
              <button type="button" className="btn btn-line btn-sm" onClick={() => setEdit(null)}>{lang === 'en' ? 'Cancel' : 'Annuler'}</button>
              <button type="submit" className="btn btn-gold btn-sm">{lang === 'en' ? 'Save' : 'Enregistrer'}</button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}

function Requests({ m, setFlash, lang, reload }) {
  const [box, setBox] = useState('inbox');
  const [list, setList] = useState(null);
  const [open, setOpen] = useState(null);
  const load = useCallback(() => api(`/member/requests?box=${box}`).then(setList).catch((x) => setFlash({ err: errorText(x) })), [box, setFlash]);
  useEffect(() => { setList(null); load(); }, [load]);
  const show = async (r) => {
    try {
      setOpen(await api(`/member/requests/${r.id}`));
      if (r.status === 'new') { load(); reload(); }
    } catch (x) {
      setFlash({ err: errorText(x) });
    }
  };
  const setStatus = async (status) => {
    try {
      await api(`/member/requests/${open.id}`, { method: 'PATCH', body: { status } });
      setOpen(null);
      load();
    } catch (x) {
      setFlash({ err: errorText(x) });
    }
  };
  return (
    <div className="panel">
      <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
        {['inbox', 'sent'].map((k) => <button key={k} type="button" className={`btn btn-sm ${box === k ? 'btn-ink' : 'btn-line'}`} onClick={() => setBox(k)}>{m[k]}</button>)}
      </div>
      {list?.items?.length ? list.items.map((r) => (
        <div key={r.id} className={`msg ${box === 'inbox' && r.status === 'new' ? 'unread' : ''}`} onClick={() => show(r)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && show(r)}>
          <div className="top"><span>{box === 'inbox' ? `${m.from} ${r.from?.name}` : `${m.to} ${r.to?.name}`}</span><span>{fmtDate(r.createdAt, lang)}</span></div>
          <h4>{r.subject}</h4>
          <p className="muted small" style={{ margin: 0 }}>{r.message.slice(0, 140)}{r.message.length > 140 ? '…' : ''}</p>
        </div>
      )) : <p className="muted">{list ? m.noReq : '…'}</p>}
      {open ? (
        <div className="modal-back" onClick={(e) => e.target === e.currentTarget && setOpen(null)}>
          <div className="modal">
            <h3>{open.subject}</h3>
            <p className="small muted sans">{open.direction === 'inbox' ? `${m.from} ${open.from?.name} — ${open.fromMember?.name}` : `${m.to} ${open.to?.name}`} · {fmtDate(open.createdAt, lang)} · {open.ref}</p>
            {open.opportunity ? <p className="small sans">{lang === 'en' ? 'Opportunity' : 'Opportunité'} : {open.opportunity.title}</p> : null}
            <div className="panel" style={{ whiteSpace: 'pre-line', marginTop: 12 }}>{open.message}</div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {open.direction === 'inbox' && open.fromMember?.email ? <a className="btn btn-gold btn-sm" href={`mailto:${open.fromMember.email}?subject=${encodeURIComponent(`Re : ${open.subject}`)}`}><Icon name="mail" />{m.replyMail}</a> : null}
              {open.direction === 'inbox' ? <button type="button" className="btn btn-line btn-sm" onClick={() => setStatus('replied')}>{m.markReplied}</button> : null}
              {open.direction === 'inbox' ? <button type="button" className="btn btn-line btn-sm" onClick={() => setStatus('archived')}>{m.archive}</button> : null}
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(null)}>{lang === 'en' ? 'Close' : 'Fermer'}</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Account({ m, me, reload, setFlash, lang }) {
  const router = useRouter();
  const [d, setD] = useState({ name: me.member.name, phone: me.member.phone, position: me.member.position, lang: me.member.lang });
  const save = async (e) => {
    e.preventDefault();
    try {
      await api('/member/me', { method: 'PATCH', body: d });
      await reload();
      setFlash({ ok: m.saved });
    } catch (x) {
      setFlash({ err: errorText(x) });
    }
  };
  const out = async (all) => {
    await api(all ? '/member/logout-all' : '/member/logout', { method: 'POST' }).catch(() => {});
    router.push('/');
    router.refresh();
  };
  return (
    <form className="panel" onSubmit={save}>
      <h2>{m.account}</h2>
      <div className="form-grid">
        <Field label={lang === 'en' ? 'Full name' : 'Nom et prénom'} full><input className="input" required minLength={2} value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} /></Field>
        <Field label="E-mail"><input className="input" value={me.member.email} readOnly /></Field>
        <Field label={m.f.phone}><input className="input" type="tel" value={d.phone} onChange={(e) => setD({ ...d, phone: e.target.value })} /></Field>
        <Field label={m.position}><input className="input" value={d.position} onChange={(e) => setD({ ...d, position: e.target.value })} /></Field>
        <Field label={m.lang}><select className="input" value={d.lang} onChange={(e) => setD({ ...d, lang: e.target.value })}><option value="fr">Français</option><option value="en">English</option></select></Field>
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 26 }}>
        <button type="submit" className="btn btn-gold"><Icon name="check" />{lang === 'en' ? 'Save' : 'Enregistrer'}</button>
        <button type="button" className="btn btn-line" onClick={() => out(false)}><Icon name="logout" />{m.logout}</button>
        <button type="button" className="btn btn-ghost" onClick={() => out(true)}>{m.logoutAll}</button>
      </div>
    </form>
  );
}
