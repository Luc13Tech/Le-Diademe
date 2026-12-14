/** Données structurées schema.org (référencement). Le contenu est échappé pour rester dans la balise. */
export default function JsonLd({ data }) {
  if (!data) return null;
  const list = Array.isArray(data) ? data : [data];
  return list.map((d, i) => (
    <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, '\\u003c') }} />
  ));
}
