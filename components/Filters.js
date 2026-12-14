'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useRef } from 'react';

/** Barre de filtres de l'annuaire : met à jour l'adresse (pages indexables, partageables). */
export default function Filters({ fields }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const timer = useRef();
  const go = (k, v) => {
    const q = new URLSearchParams(sp.toString());
    if (v) q.set(k, v);
    else q.delete(k);
    q.delete('page');
    router.replace(`${path}${q.toString() ? `?${q}` : ''}`, { scroll: false });
  };
  return (
    <div className="filters" role="search">
      {fields.map((f) =>
        f.type === 'search' ? (
          <div className="field" key={f.key} style={{ flex: '2 1 280px' }}>
            <label className="sr-only" htmlFor={`f-${f.key}`}>{f.label}</label>
            <input id={`f-${f.key}`} className="input" type="search" placeholder={f.placeholder} defaultValue={sp.get(f.key) || ''} onChange={(e) => { clearTimeout(timer.current); const v = e.target.value; timer.current = setTimeout(() => go(f.key, v.trim()), 400); }} />
          </div>
        ) : f.type === 'toggle' ? (
          <label className="chk" key={f.key} style={{ flex: '0 0 auto', padding: '0 8px' }}>
            <input type="checkbox" defaultChecked={sp.get(f.key) === '1'} onChange={(e) => go(f.key, e.target.checked ? '1' : '')} />
            {f.label}
          </label>
        ) : (
          <div className="field" key={f.key}>
            <label className="sr-only" htmlFor={`f-${f.key}`}>{f.label}</label>
            <select id={`f-${f.key}`} className="input" defaultValue={sp.get(f.key) || ''} onChange={(e) => go(f.key, e.target.value)}>
              {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
        )
      )}
    </div>
  );
}
