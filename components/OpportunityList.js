'use client';

import { dict } from '../lib/i18n';
import { STAGES, label, oppType, options } from '../lib/club';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '../lib/client';
import { cld, fmtDate, initials, tr } from '../lib/util';
import Filters from './Filters';
import { Icon } from './Icons';

/** Opportunités : chargées depuis le navigateur pour tenir compte de la connexion du membre. */
export default function OpportunityList({ lang}) {
  const t = dict(lang);
  const sp = useSearchParams();
  const [d, setD] = useState(null);
  const [sectors, setSectors] = useState([]);
  useEffect(() => {
    api('/public/sectors').then(setSectors).catch(() => {});
  }, []);
  useEffect(() => {
    setD(null);
    api(`/public/opportunities?${sp.toString()}`).then(setD).catch(() => setD({ error: true }));
  }, [sp]);
  return (
    <>
      <Filters
        fields={[
          { key: 'q', type: 'search', label: t.common.search, placeholder: t.common.search },
          { key: 'type', label: 'Type', options: [['', t.opp.allTypes], ...(d?.types || []).map((x) => [x.value, oppType(x.value, lang, x.label)])] },
          { key: 'stage', label: lang === 'en' ? 'Stage' : 'Niveau', options: [['', lang === 'en' ? 'All stages' : 'Tous les niveaux'], ...options(STAGES, lang)] },
          { key: 'sector', label: t.dir.sector, options: [['', t.dir.allSectors], ...sectors.map((x) => [x.id, tr(x.name, lang)])] },
        ]}
      />
      {!d ? <div className="empty">{t.common.loading}</div> : d.error ? <div className="empty">{t.common.unavailable}</div> : null}
      {d && !d.error && !d.viewer?.fullAccess ? <div className="lock-note" style={{ margin: '0 0 26px' }}><Icon name="lock" />{t.opp.locked}<Link href="/connexion?next=/opportunites" className="link-arrow" style={{ marginLeft: 'auto' }}>{t.nav.login}</Link></div> : null}
      {d?.items?.length ? (
        <div className="opps">
          {d.items.map((o) => (
            <Link key={o.id} href={`/opportunites/${o.id}`} className="opp">
              <span className="type">{oppType(o.type, lang, o.typeLabel)}{o.stage ? <em className="stage">{label(STAGES, o.stage, lang)}</em> : null}</span>
              <h3>{lang === 'en' && o.translations?.en?.title ? o.translations.en.title : o.title}</h3>
              {o.summary ? <p className="muted" style={{ margin: 0 }}>{lang === 'en' && o.translations?.en?.summary ? o.translations.en.summary : o.summary}</p> : null}
              <span className="muted small sans">{[o.location, o.deadline ? `${t.opp.deadline} : ${fmtDate(o.deadline, lang)}` : ''].filter(Boolean).join(' · ')}</span>
              <span className="by">{o.company?.logo ? <img src={cld(o.company.logo, 80)} alt="" /> : <span className="ini">{initials(o.company?.name)}</span>}{o.company?.name}</span>
            </Link>
          ))}
        </div>
      ) : d && !d.error ? <div className="empty">{t.opp.none}</div> : null}
    </>
  );
}
