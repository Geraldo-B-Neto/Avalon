/** Pilares da marca (numerados) + citação/manifesto em destaque. */
export default function AboutPillars({ pillars, quote }) {
  return (
    <>
      <section className="container pillars" aria-labelledby="pillars-title">
        <div className="pillars__head">
          <p className="eyebrow">Essência</p>
          <h2 id="pillars-title" className="pillars__title">Cinco pilares. Uma mentalidade.</h2>
        </div>
        <ol className="pillars__list">
          {pillars.map((pillar, i) => (
            <li key={pillar.title} className="pillar">
              <span className="pillar__num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="pillar__title">{pillar.title}</h3>
              <p className="pillar__text">{pillar.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <figure className="container quote">
        <blockquote className="quote__text">“{quote.text}”</blockquote>
        <figcaption className="eyebrow">{quote.attribution}</figcaption>
      </figure>
    </>
  )
}
