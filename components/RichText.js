import { Icon } from './Icons';
import { Reveal } from './Motion';

/**
 * Mise en page des pages de texte (charte, à propos, mentions…) à partir d'un balisage simple,
 * saisi dans l'administration :
 *   ## Titre          → article numéroté        - Titre | texte  → carte avec icône
 *   - texte           → liste élégante          1. Titre | texte → étape numérotée
 *   > texte           → citation                !! texte         → encadré important
 * Les anciens textes « Terme — description » (deux lignes ou plus) deviennent aussi des cartes.
 */

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// Icône choisie selon le mot-clé du titre (français ou anglais).
const ICONS = [
  [['developpement des affaires', 'business development'], 'briefcase'],
  [['relations internationales', 'international relations'], 'globe'],
  [['communication', 'evenement', 'event'], 'send'],
  [['ethique', 'ethic', 'integrit'], 'shield'],
  [['confidentialit'], 'lock'],
  [['contournement', 'circumvention'], 'link'],
  [['reciprocit', 'reunir', 'bring together', 'relation'], 'users'],
  [['responsabilit', 'accountab'], 'award'],
  [['respect', 'accompagner', 'support'], 'handshake'],
  [['porteur', 'project owner', 'projet', 'project', 'structur'], 'building'],
  [['honneur', 'honorary', 'nom', 'name'], 'crown'],
  [['fondateur', 'founder'], 'star'],
  [['entrepreneur', 'entreprise', 'compan'], 'briefcase'],
  [['investiss', 'investor', 'financ', 'developper', 'develop'], 'chart'],
  [['partenaire', 'partner', 'international'], 'globe'],
  [['expert', 'innovation'], 'cpu'],
  [['opportunit', 'positionnement', 'positioning'], 'target'],
  [['zone', 'area'], 'pin'],
  [['visibilit'], 'eye'],
  [['connecter', 'connect'], 'link'],
  [['mobiliser', 'mobilis'], 'zap'],
  [['nature'], 'gem'],
];
function iconFor(title) {
  const t = norm(title);
  const words = ` ${t.replace(/[^a-z0-9 ]+/g, ' ')}`;
  for (const [keys, icon] of ICONS) if (keys.some((k) => words.includes(` ${k}`))) return icon;
  return 'gem';
}

const LEGACY = /^(.{2,48}?) — (.+)$/;

function split(line) {
  const i = line.indexOf(' | ');
  return i < 0 ? [line.trim(), ''] : [line.slice(0, i).trim(), line.slice(i + 3).trim()];
}

/** Transforme le texte en une liste de blocs regroupés. */
export function parse(text) {
  const lines = String(text || '').replace(/\r/g, '').split('\n');
  const out = [];
  const push = (type, item) => {
    const last = out[out.length - 1];
    if (last && last.type === type && Array.isArray(last.items)) last.items.push(item);
    else out.push({ type, items: [item] });
  };
  for (let k = 0; k < lines.length; k += 1) {
    const raw = lines[k];
    const l = raw.trim();
    if (!l) { out.push({ type: 'gap' }); continue; }
    if (l.startsWith('## ')) out.push({ type: 'h', text: l.slice(3).trim() });
    else if (l.startsWith('!! ')) out.push({ type: 'call', text: l.slice(3).trim() });
    else if (l.startsWith('> ')) out.push({ type: 'quote', text: l.slice(2).trim() });
    else if (/^[-•]\s+/.test(l)) {
      const body = l.replace(/^[-•]\s+/, '');
      if (body.includes(' | ')) push('cards', split(body));
      else push('chips', body);
    } else if (/^\d{1,2}[.)]\s+/.test(l)) push('steps', split(l.replace(/^\d{1,2}[.)]\s+/, '')));
    else if (LEGACY.test(l) && (LEGACY.test((lines[k + 1] || '').trim()) || LEGACY.test((lines[k - 1] || '').trim()))) {
      const [, a, b] = l.match(LEGACY);
      push('cards', [a.trim(), b.trim()]);
    } else out.push({ type: 'p', text: l });
  }
  return out.filter((b) => b.type !== 'gap');
}

function Block({ b }) {
  switch (b.type) {
    case 'p':
      return <p className="rt-p">{b.text}</p>;
    case 'quote':
      return (
        <blockquote className="rt-quote">
          <span className="rt-qmark" aria-hidden="true">“</span>
          <p>{b.text}</p>
        </blockquote>
      );
    case 'call':
      return (
        <div className="rt-call">
          <span className="rt-call-ic" aria-hidden="true"><Icon name="star" /></span>
          <p>{b.text}</p>
        </div>
      );
    case 'chips':
      return (
        <ul className="rt-chips">
          {b.items.map((x, i) => <li key={i}><span className="rt-dia" aria-hidden="true" />{x}</li>)}
        </ul>
      );
    case 'cards':
      return (
        <ul className={`rt-cards${b.items.length % 2 ? ' odd' : ''}`}>
          {b.items.map(([t, d], i) => (
            <li key={i}>
              <span className="rt-ic" aria-hidden="true"><Icon name={iconFor(t)} /></span>
              <div><b>{t}</b>{d ? <span>{d}</span> : null}</div>
            </li>
          ))}
        </ul>
      );
    case 'steps':
      return (
        <ol className="rt-steps">
          {b.items.map(([t, d], i) => (
            <li key={i}>
              <span className="rt-sn" aria-hidden="true">{i + 1}</span>
              <div><b>{t}</b>{d ? <span>{d}</span> : null}</div>
            </li>
          ))}
        </ol>
      );
    default:
      return null;
  }
}

export default function RichText({ text, lang, kicker = 'Article' }) {
  const blocks = parse(text);
  const intro = [];
  const arts = [];
  for (const b of blocks) {
    if (b.type === 'h') arts.push({ title: b.text, blocks: [] });
    else if (arts.length) arts[arts.length - 1].blocks.push(b);
    else intro.push(b);
  }
  const en = lang === 'en';
  const pad = (n) => String(n).padStart(2, '0');
  const toc = arts.length >= 3 ? (
    <ol className="rt-toc-list">
      {arts.map((a, i) => (
        <li key={i}><a href={`#article-${i + 1}`}><span>{pad(i + 1)}</span>{a.title}</a></li>
      ))}
    </ol>
  ) : null;

  return (
    <div className={`rt ${toc ? 'with-toc' : ''}`}>
      {toc ? (
        <aside className="rt-toc" aria-label={en ? 'Contents' : 'Sommaire'}>
          <span className="rt-toc-t">{en ? 'Contents' : 'Sommaire'}</span>
          {toc}
        </aside>
      ) : null}
      <div className="rt-body">
        {intro.length ? (
          <Reveal className="rt-intro">
            {intro.map((b, i) => <Block key={i} b={b} />)}
          </Reveal>
        ) : null}
        {toc ? (
          <details className="rt-toc-m">
            <summary>{en ? 'Contents' : 'Sommaire'} · {arts.length} articles</summary>
            {toc}
          </details>
        ) : null}
        {arts.map((a, i) => (
          <Reveal as="section" key={i} className="rt-art">
            <div id={`article-${i + 1}`} className="rt-anchor" />
            <header className="rt-head">
              <span className="rt-num" aria-hidden="true">{pad(i + 1)}</span>
              <div>
                {kicker ? <span className="rt-kicker">{kicker} {i + 1}</span> : null}
                <h2>{a.title}</h2>
              </div>
            </header>
            {a.blocks.map((b, k) => <Block key={k} b={b} />)}
          </Reveal>
        ))}
      </div>
    </div>
  );
}
