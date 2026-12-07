import FitText from '../ui/FitText'
import Media from '../ui/Media'
import Ticker from '../ui/Ticker'
import BracketButton from '../ui/BracketButton'

const dropHref = (drop) => `/drops/${drop.slug}`

function Drop({ drop }) {
  return (
    <article className="drop" id={`drop-${drop.slug}`} aria-labelledby={`drop-title-${drop.slug}`}>
      <FitText as="h2" id={`drop-title-${drop.slug}`} lines={[drop.title]} className="drop__title" />
      <Ticker items={drop.ticker} />
      <a href={dropHref(drop)} className="drop__media" tabIndex={-1} aria-hidden="true">
        {/* 📸 drop.image ← foto oficial (Sanity: drop.image) */}
        <Media image={drop.image} ratio="1 / 1" label={`Foto · Drop ${drop.title}`} className="drop__img" width={1600} />
      </a>
      <FitText as="p" lines={drop.tagline} className="drop__tagline" />
      <BracketButton href={dropHref(drop)} size="sm" className="drop__cta">
        {drop.ctaLabel} <span aria-hidden="true">→</span>
      </BracketButton>
    </article>
  )
}

export default function DropShowcase({ drops }) {
  return (
    <section id="drops" className="drops container" aria-label="Drops">
      {drops.map((drop) => (
        <Drop key={drop._id} drop={drop} />
      ))}
      <div className="drops__all">
        <BracketButton href="/drops">
          All Drops <span aria-hidden="true">→</span>
        </BracketButton>
      </div>
    </section>
  )
}
