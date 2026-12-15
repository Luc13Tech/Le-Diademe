import { tr } from '../lib/util';

/** Questions fréquentes en accordéon (fonctionne même sans JavaScript). */
export default function FaqList({ items, lang, open = 0 }) {
  return (
    <div className="faq">
      {items.map((f, i) => (
        <details key={f.id} className="faq-item" open={i === open || undefined}>
          <summary>
            <span className="faq-n">{String(i + 1).padStart(2, '0')}</span>
            <span className="faq-q">{tr(f.question, lang)}</span>
            <span className="faq-i" aria-hidden="true" />
          </summary>
          <div className="faq-a">{tr(f.answer, lang)}</div>
        </details>
      ))}
    </div>
  );
}
