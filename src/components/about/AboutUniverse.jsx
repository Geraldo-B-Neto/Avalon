import Media from '../ui/Media'
import BracketButton from '../ui/BracketButton'
import { SocialLinks } from '../Footer'

/** Universo de drops + comunidade, CTA para drops/catálogo e link discreto para contato. */
export default function AboutUniverse({ universe, settings }) {
  return (
    <section className="container universe" aria-labelledby="universe-title">
      <div className="universe__head">
        <p className="eyebrow">{universe.eyebrow}</p>
        <h2 id="universe-title" className="universe__title">{universe.title}</h2>
        <p className="universe__text">{universe.text}</p>
      </div>

      <ul className="universe__drops">
        {universe.drops.map((drop) => {
          const soon = drop.status === 'Em breve'
          const inner = (
            <>
              {/* 📸 aboutPage.universe.drops[].image */}
              <Media image={drop.image} ratio="3 / 4" label={`Foto · Drop ${drop.number}`} tone={soon ? 'light' : 'mid'} width={800} />
              <span className="universe__drop-meta eyebrow">
                Drop {drop.number} · {drop.status}
              </span>
              <span className="universe__drop-title">{drop.title}</span>
              <span className="universe__drop-tag">{drop.tagline}</span>
            </>
          )
          return (
            <li key={drop.slug} className={`universe__drop ${soon ? 'is-soon' : ''}`}>
              {soon ? <div>{inner}</div> : <a href={`/#drop-${drop.slug}`}>{inner}</a>}
            </li>
          )
        })}
      </ul>

      <div className="universe__actions">
        <BracketButton href="/#drops">
          Explorar os drops <span aria-hidden="true">→</span>
        </BracketButton>
        <BracketButton href="/#catalogo" size="sm">
          Ver catálogo
        </BracketButton>
      </div>

      <div className="community">
        <div>
          <h3 className="eyebrow">{universe.community.title}</h3>
          <p className="community__text">
            {universe.community.text} <strong>{settings.instagramHandle}</strong>
          </p>
        </div>
        <SocialLinks socials={settings.socials} size={22} className="community__social" />
      </div>

      <p className="universe__contact">
        Parcerias, imprensa ou dúvidas? <a href="/contato">Fale com a gente →</a>
      </p>
    </section>
  )
}
