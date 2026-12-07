import Media from '../ui/Media'
import BracketButton from '../ui/BracketButton'

export default function Hero({ hero }) {
  return (
    <section className="hero" aria-label="Destaque">
      {/* 📸 hero.image ← foto oficial (Sanity: homePage.hero.image) */}
      <Media image={hero.image} ratio="1 / 1" label="Foto · Hero" className="hero__media" width={900} />
      <p className="hero__text">{hero.text}</p>
      <BracketButton href="#catalogo">{hero.ctaLabel}</BracketButton>
    </section>
  )
}
