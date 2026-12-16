'use client';

import { useState } from 'react';
import { tr } from '../lib/util';
import { Icon } from './Icons';

const MAX = 6; // 1 secteur principal + 5 secondaires (limite du serveur)
const isCatchAll = (x) => /^autres?\s+secteurs?$|^other\s+sectors?$/i.test(String(tr(x.name, 'fr') || x.name || '').trim());

const T = {
  fr: {
    help: 'Choisissez un ou plusieurs secteurs. Le premier choisi est votre secteur principal.',
    max: `${MAX} secteurs au maximum.`,
    main: 'Principal',
    makeMain: 'Mettre en principal',
    other: 'Autre : mon domaine n’est pas dans la liste',
    otherLabel: 'Votre domaine d’activité',
    otherPh: 'ex. Pêche artisanale, apiculture, événementiel…',
    otherHelp: 'Écrivez-le librement (plusieurs domaines séparés par des virgules). Le club l’ajoutera à la liste.',
    chosen: 'Vos secteurs',
  },
  en: {
    help: 'Choose one or more sectors. The first one you pick is your main sector.',
    max: `${MAX} sectors maximum.`,
    main: 'Main',
    makeMain: 'Make main',
    other: 'Other: my field is not in the list',
    otherLabel: 'Your field of activity',
    otherPh: 'e.g. Artisanal fishing, beekeeping, events…',
    otherHelp: 'Type it freely (separate several fields with commas). The club will add it to the list.',
    chosen: 'Your sectors',
  },
};

/** Valeur attendue : { ids: [principal, ...secondaires], other: 'texte libre' }. */
export function toSectorValue(c = {}) {
  const id = (x) => (x && typeof x === 'object' ? x.id : x);
  const ids = [id(c.sector), ...(c.otherSectors || []).map(id)].filter(Boolean);
  return { ids: [...new Set(ids)], other: c.sectorOther || '' };
}

export function sectorPayload(v) {
  return { sector: v.ids[0] || null, otherSectors: v.ids.slice(1), sectorOther: v.other.trim() };
}

export default function SectorPicker({ sectors = [], value, onChange, lang = 'fr' }) {
  const t = T[lang] || T.fr;
  const [open, setOpen] = useState(Boolean(value.other));
  const list = sectors.filter((x) => !isCatchAll(x) || value.ids.includes(x.id));
  const name = (x) => (typeof x.name === 'string' ? x.name : tr(x.name, lang));
  const byId = Object.fromEntries(sectors.map((x) => [x.id, x]));
  const full = value.ids.length >= MAX;

  const toggle = (id) => {
    const on = value.ids.includes(id);
    if (!on && full) return;
    onChange({ ...value, ids: on ? value.ids.filter((x) => x !== id) : [...value.ids, id] });
  };
  const makeMain = (id) => onChange({ ...value, ids: [id, ...value.ids.filter((x) => x !== id)] });
  const toggleOther = () => {
    if (open) onChange({ ...value, other: '' });
    setOpen(!open);
  };

  return (
    <div className="sector-picker">
      <p className="sp-help">{t.help} <span className="sp-max">{t.max}</span></p>
      <div className="sp-chips" role="group">
        {list.map((x) => {
          const i = value.ids.indexOf(x.id);
          const on = i >= 0;
          return (
            <button key={x.id} type="button" className={`sp-chip${on ? ' on' : ''}`} aria-pressed={on} disabled={!on && full} onClick={() => toggle(x.id)}>
              <span className="sp-ic"><Icon name={on ? 'check' : x.icon || 'briefcase'} /></span>
              {name(x)}
              {i === 0 ? <em className="sp-main">{t.main}</em> : null}
            </button>
          );
        })}
        <button type="button" className={`sp-chip sp-other${open ? ' on' : ''}`} aria-pressed={open} aria-expanded={open} onClick={toggleOther}>
          <span className="sp-ic"><Icon name={open ? 'check' : 'plus'} /></span>
          {t.other}
        </button>
      </div>

      {value.ids.length > 1 ? (
        <div className="sp-chosen">
          <span className="sp-chosen-t">{t.chosen} :</span>
          {value.ids.map((id, i) => (byId[id] ? (
            <span key={id} className={`sp-tag${i === 0 ? ' main' : ''}`}>
              {name(byId[id])}
              {i === 0 ? <em>{t.main}</em> : <button type="button" onClick={() => makeMain(id)}>{t.makeMain}</button>}
            </span>
          ) : null))}
        </div>
      ) : null}

      {open ? (
        <label className="lbl sp-other-field">{t.otherLabel}
          <input className="input" maxLength={160} autoFocus placeholder={t.otherPh} value={value.other} onChange={(e) => onChange({ ...value, other: e.target.value })} />
          <span className="sp-help small">{t.otherHelp}</span>
        </label>
      ) : null}
    </div>
  );
}
