/** En-tête des pages intérieures : photo en arrière-plan, voile léger pour la lisibilité du texte. */
export default function PageHero({ eyebrow, title, text, image, children }) {
  return (
    <section className={`page-hero ${image ? 'with-photo' : ''}`}>
      {image ? (
        <div className="page-hero-photo" aria-hidden="true">
          <img src={image} alt="" fetchPriority="high" />
        </div>
      ) : (
        <div className="hero-bg"><div className="glow1" /><div className="lattice" /></div>
      )}
      <div className="container">
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        <h1>{title}</h1>
        {text ? <p>{text}</p> : null}
        {children}
      </div>
    </section>
  );
}
