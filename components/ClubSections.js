import Link from 'next/link';
import { Reveal } from './Motion';
import { tr } from '../lib/util';

/** Lignes d'une liste saisie dans l'administration : « Titre | Texte | puce ; puce ». */
export function rows(value) {
  return String(value || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [title = '', text = '', bullets = ''] = l.split('|').map((x) => x.trim());
      return { title, text, bullets: bullets ? bullets.split(';').map((x) => x.trim()).filter(Boolean) : [] };
    });
}
const paras = (v) => String(v || '').split('\n').map((x) => x.trim()).filter(Boolean);
const pad = (n) => String(n).padStart(2, '0');

function Head({ s, lang, center }) {
  const kicker = tr(s.kicker, lang);
  return (
    <div className={`club-head${center ? ' center' : ''}`}>
      {kicker ? <span className="eyebrow">{s.number ? `${s.number} — ` : ''}{kicker}</span> : null}
      {tr(s.title, lang) ? <h2>{tr(s.title, lang)}</h2> : null}
      {tr(s.intro, lang) && !['mission', 'grid', 'closing'].includes(s.layout) ? <p className="club-intro">{tr(s.intro, lang)}</p> : null}
    </div>
  );
}

function Cta({ s, lang }) {
  const label = tr(s.ctaLabel, lang);
  if (!label || !s.ctaLink) return null;
  const ext = s.ctaLink.startsWith('https://');
  return (
    <div className="club-cta">
      {ext ? <a className="btn btn-gold" href={s.ctaLink} target="_blank" rel="noopener noreferrer">{label}</a> : <Link className="btn btn-gold" href={s.ctaLink}>{label}</Link>}
    </div>
  );
}

function Quote({ text }) {
  return text ? <blockquote className="club-quote">« {text} »</blockquote> : null;
}

function Body({ s, lang }) {
  const p = paras(tr(s.body, lang));
  return p.length ? <div className="club-body">{p.map((x, i) => <p key={i}>{x}</p>)}</div> : null;
}

function Inner({ s, lang }) {
  const items = rows(tr(s.items, lang));
  const items2 = rows(tr(s.items2, lang));
  const quote = tr(s.quote, lang);
  switch (s.layout) {
    case 'statement':
      return (
        <div className="club-statement">
          <img src="/logo-embleme.png" alt="" className="club-emblem" loading="lazy" />
          <Head s={s} lang={lang} center />
          {paras(tr(s.body, lang)).map((x, i) => <p key={i} className="club-big">{x}</p>)}
          <Quote text={quote} />
        </div>
      );
    case 'text':
      return (<><Head s={s} lang={lang} /><div className="club-cols">{paras(tr(s.body, lang)).map((x, i) => <p key={i}>{x}</p>)}</div><Quote text={quote} /></>);
    case 'table':
      return (<><Head s={s} lang={lang} /><dl className="club-table">{items.map((r, i) => <div key={i}><dt>{r.title}</dt><dd>{r.text}</dd></div>)}</dl></>);
    case 'figure':
      return (
        <>
          <Head s={s} lang={lang} />
          <div className="club-figure">
            <img src="/logo-embleme.png" alt="" loading="lazy" />
            <Body s={s} lang={lang} />
          </div>
          {items.length ? <div className="club-taglines">{items.map((r, i) => <span key={i}>{r.title}</span>)}</div> : null}
        </>
      );
    case 'grid':
      return (
        <>
          <Head s={s} lang={lang} />
          <div className="club-grid">
            <div className="club-grid-text">
              {tr(s.intro, lang) ? <p className="club-lead">{tr(s.intro, lang)}</p> : null}
              <Body s={s} lang={lang} />
            </div>
            <ul className="club-list two">{items.map((r, i) => <li key={i}>{r.title}</li>)}</ul>
          </div>
        </>
      );
    case 'mission':
      return (
        <>
          <Head s={s} lang={lang} />
          <div className="club-words">
            {tr(s.intro, lang).split('◆').map((w, i, a) => (
              <span key={i}><b>{w.trim()}</b>{i < a.length - 1 ? <i aria-hidden="true">◆</i> : null}</span>
            ))}
          </div>
          {quote ? <p className="club-lead center">{quote}</p> : null}
          <div className="club-two">
            <div><h3>{tr(s.itemsTitle, lang)}</h3><ul className="club-list">{items.map((r, i) => <li key={i}>{r.title}</li>)}</ul></div>
            <div><h3>{tr(s.items2Title, lang)}</h3><ul className="club-list">{items2.map((r, i) => <li key={i}>{r.title}</li>)}</ul></div>
          </div>
        </>
      );
    case 'steps':
      return (
        <>
          <Head s={s} lang={lang} />
          <div className="club-steps">
            {items.map((r, i) => (
              <Reveal key={i} delay={(i % 3) * 0.06} className="club-step">
                <span className="club-num">{pad(i + 1)}</span>
                <div><h3>{r.title}</h3>{r.text ? <p>{r.text}</p> : null}</div>
              </Reveal>
            ))}
          </div>
          <Quote text={quote} />
        </>
      );
    case 'cards':
      return (
        <>
          <Head s={s} lang={lang} />
          <div className="club-cards">
            {items.map((r, i) => (
              <Reveal key={i} delay={(i % 4) * 0.05} className="club-card">
                <h3>{r.title}</h3>
                {r.text ? <p>{r.text}</p> : null}
              </Reveal>
            ))}
          </div>
          <Quote text={quote} />
        </>
      );
    case 'equation':
      return (
        <>
          <Head s={s} lang={lang} />
          <div className="club-equations">
            {items.map((r, i) => {
              const [left, right] = r.title.split('=').map((x) => x.trim());
              return (
                <div key={i}>
                  {i > 0 ? <div className="club-then">{lang === 'en' ? 'then' : 'puis'}</div> : null}
                  <div className={`club-eq${i === items.length - 1 ? ' gold' : ''}`}>
                    {left.split('+').map((w, j, a) => (<span key={j}><b>{w.trim()}</b>{j < a.length - 1 ? <i>+</i> : null}</span>))}
                    {right ? (<><i>=</i><b className="res">{right}</b></>) : null}
                  </div>
                </div>
              );
            })}
          </div>
          {quote ? <p className="club-lead center">{quote}</p> : null}
        </>
      );
    case 'split': {
      const chain = items.length <= 5 && items.every((r) => !r.text);
      return (
        <>
          <Head s={s} lang={lang} />
          <div className="club-split">
            <div>
              {tr(s.itemsTitle, lang) ? <h3 className="club-sub">{tr(s.itemsTitle, lang)}</h3> : null}
              {chain ? (
                <ol className="club-chain">{items.map((r, i) => <li key={i} className={i === 1 ? 'on' : ''}>{r.title}</li>)}</ol>
              ) : items.some((r) => r.text) ? (
                <ul className="club-rows">{items.map((r, i) => <li key={i}><b>{r.title}</b>{r.text ? <span>{r.text}</span> : null}</li>)}</ul>
              ) : (
                <ul className="club-list two">{items.map((r, i) => <li key={i}>{r.title}</li>)}</ul>
              )}
              <Body s={s} lang={lang} />
            </div>
            <div>
              {tr(s.items2Title, lang) ? <h3 className="club-sub">{tr(s.items2Title, lang)}</h3> : null}
              <ul className={`club-rows${items2.every((r) => !r.text) ? ' quotes' : ''}`}>
                {items2.map((r, i) => <li key={i}><b>{r.title}</b>{r.text ? <span>{r.text}</span> : null}</li>)}
              </ul>
            </div>
          </div>
          <Quote text={quote} />
        </>
      );
    }
    case 'timeline':
      return (
        <>
          <Head s={s} lang={lang} />
          <ol className={`club-timeline${items.some((r) => r.text) ? ' numbered' : ''}`}>
            {items.map((r, i) => (
              <li key={i} className={i === items.length - 1 ? 'last' : ''}>
                <span className="dot">{items.some((x) => x.text) ? i + 1 : ''}</span>
                <h3>{r.title}</h3>
                {r.text ? <p>{r.text}</p> : null}
              </li>
            ))}
          </ol>
          {quote ? <p className="club-lead center">{quote}</p> : null}
        </>
      );
    case 'columns':
      return (
        <>
          <Head s={s} lang={lang} />
          <div className="club-columns">
            {items.map((r, i) => (
              <Reveal key={i} delay={i * 0.07} className="club-column">
                <h3>{r.title}</h3>
                {r.text ? <p>{r.text}</p> : null}
                {r.bullets.length ? <ul>{r.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul> : null}
              </Reveal>
            ))}
          </div>
        </>
      );
    case 'pillars':
      return (
        <>
          <Head s={s} lang={lang} />
          {quote ? <blockquote className="club-quote big">« {quote} »</blockquote> : null}
          <Body s={s} lang={lang} />
          <div className="club-pillars">{items.map((r, i) => <div key={i}><b>{r.title}</b> {r.text}</div>)}</div>
        </>
      );
    case 'closing':
      return (
        <div className="club-closing">
          <img src="/logo-embleme.png" alt="" loading="lazy" />
          <h2>{tr(s.title, lang)}</h2>
          {tr(s.intro, lang) ? <p className="club-motto">{tr(s.intro, lang)}</p> : null}
          {tr(s.body, lang) ? <p className="club-lead center">{tr(s.body, lang)}</p> : null}
          <span className="club-rule" />
          <Quote text={quote} />
          {items.map((r, i) => <p key={i} className={i === 0 ? 'club-sign' : 'club-zones'}>{r.title}</p>)}
        </div>
      );
    default:
      return (<><Head s={s} lang={lang} /><Body s={s} lang={lang} /><Quote text={quote} /></>);
  }
}

export default function ClubSections({ sections, lang }) {
  return sections.map((s, i) => (
    <section key={s.id} id={s.key || undefined} className={`club-sec l-${s.layout} ${i % 2 ? 'alt' : ''}`}>
      {s.number ? <span className="club-watermark" aria-hidden="true">{s.number}</span> : null}
      <div className="container">
        <Reveal>
          <Inner s={s} lang={lang} />
        </Reveal>
        <Cta s={s} lang={lang} />
      </div>
    </section>
  ));
}
