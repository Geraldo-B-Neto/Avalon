import Media from '../ui/Media'
import BracketButton from '../ui/BracketButton'

/** "Quem é a AVALON?" — título, texto e "Ler mais" agrupados no mesmo eixo de leitura. */
export default function About({ about }) {
  return (
    <section id="sobre" className="about container" aria-labelledby="about-title">
      <div className="about__grid">
        <h2 id="about-title" className="about__title">
          <span className="about__title-line">
            QUEM É{' '}
            {/* 📸 about.inlineImage ← mini foto dentro do título */}
            <Media image={about.inlineImage} ratio="4 / 3" label="" className="about__inline" tone="dark" width={160} /> A
          </span>
          <span className="about__title-line">AVALON?</span>
        </h2>

        {/* 📸 about.mainImage ← foto principal */}
        <Media image={about.mainImage} ratio="16 / 7" label="Foto · Sobre" className="about__main" tone="dark" width={1400} />

        <div className="about__copy">
          <p className="about__text">{about.text}</p>
          <BracketButton href="/sobre" size="sm">
            {about.ctaLabel}
          </BracketButton>
        </div>

        {/* 📸 about.sideImage ← foto vertical */}
        <Media image={about.sideImage} ratio="3 / 4" label="Foto" className="about__side" width={600} />
      </div>

      <div className="about__gallery">
        {/* 📸 about.gallery[0..2] ← três fotos */}
        {[0, 1, 2].map((i) => (
          <Media key={i} image={about.gallery?.[i]} ratio="4 / 3" label={`Foto ${i + 1}`} width={600} />
        ))}
      </div>
    </section>
  )
}
