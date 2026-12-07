import Media from '../ui/Media'

/** Mosaico 2x2 full-bleed. Cada quadro leva à peça do look. */
export default function Lookbook({ looks }) {
  return (
    <section className="lookbook" aria-label="Lookbook">
      {looks.slice(0, 4).map((look) => (
        <a key={look._key} href={`/produto/${look.productSlug}`} className="lookbook__item">
          {/* 📸 look.image ← foto oficial (Sanity: homePage.lookbook[].image) */}
          <Media image={look.image} ratio="5 / 6" label={`Foto · ${look.label}`} width={900} />
          <span className="lookbook__cta">
            Ver peça <span aria-hidden="true">→</span>
          </span>
        </a>
      ))}
    </section>
  )
}
