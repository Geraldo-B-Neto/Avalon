import Media from '../ui/Media'

/** Abertura (título + intro + foto full-bleed) e narrativa (história / visão criativa). */
export default function AboutIntro({ hero, story, vision }) {
  return (
    <>
      <section className="container page-head" aria-labelledby="about-page-title">
        <p className="eyebrow">{hero.eyebrow}</p>
        <h1 id="about-page-title" className="page-title">
          {hero.title.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h1>
        <p className="page-intro">{hero.intro}</p>
      </section>

      {/* 📸 aboutPage.hero.image ← foto de abertura */}
      <Media image={hero.image} ratio="21 / 9" label="Foto · Abertura Sobre" className="about-hero__img" width={2000} />

      {[story, vision].map((block, i) => (
        <section key={block.eyebrow} className={`container narrative ${i % 2 ? 'narrative--reverse' : ''}`}>
          {/* 📸 aboutPage.story.image / aboutPage.vision.image */}
          <Media image={block.image} ratio="4 / 5" label={`Foto · ${block.eyebrow}`} className="narrative__media" width={1000} />
          <div className="narrative__copy">
            <p className="eyebrow">{block.eyebrow}</p>
            <h2 className="narrative__title">{block.title}</h2>
            {block.paragraphs.map((p, j) => (
              <p key={j} className="narrative__text">{p}</p>
            ))}
          </div>
        </section>
      ))}
    </>
  )
}
