import BracketButton from '../ui/BracketButton'

export default function Manifesto({ manifesto }) {
  return (
    <section className="manifesto container" aria-labelledby="manifesto-title">
      <h2 id="manifesto-title" className="manifesto__title">
        {manifesto.title.map((line, i) => (
          <span key={i}>{line}</span>
        ))}
      </h2>
      <p className="manifesto__words">
        {manifesto.words.map((word, i) => (
          <span key={word}>
            {i > 0 && <span className="manifesto__sep" aria-hidden="true">*</span>}
            {word}
          </span>
        ))}
      </p>
      <p className="manifesto__text">{manifesto.text}</p>
      <BracketButton href="/sobre" size="sm">
        {manifesto.ctaLabel}
      </BracketButton>
    </section>
  )
}
