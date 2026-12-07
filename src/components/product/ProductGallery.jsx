import { useState } from 'react'
import Media from '../ui/Media'

/**
 * Galeria da PDP: imagem principal + miniaturas (frente, costas, detalhe, look).
 * Desktop: miniaturas em coluna à esquerda. Mobile: em linha abaixo.
 * 📸 Fotos: product.colors[].gallery[].image (Sanity) — troca junto com a cor selecionada.
 */
export default function ProductGallery({ views, productName, colorName }) {
  const [index, setIndex] = useState(0)
  const current = views[Math.min(index, views.length - 1)]
  const go = (delta) => setIndex((i) => (i + delta + views.length) % views.length)

  return (
    <div className="gallery" aria-roledescription="galeria" aria-label={`Fotos de ${productName}`}>
      <div className="gallery__thumbs" role="tablist" aria-label="Escolher foto">
        {views.map((view, i) => (
          <button
            key={view.label}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={view.label}
            className={`gallery__thumb ${i === index ? 'is-active' : ''}`}
            onClick={() => setIndex(i)}
          >
            <Media image={view.image} ratio={view.ratio} label="" width={200} />
          </button>
        ))}
      </div>

      <div className="gallery__main" tabIndex={0} aria-label="Use as setas para trocar a foto" onKeyDown={(e) => (e.key === 'ArrowRight' ? go(1) : e.key === 'ArrowLeft' ? go(-1) : null)}>
        <Media
          key={`${colorName}-${current.label}`}
          image={current.image}
          ratio={current.ratio}
          label={`Foto · ${current.label} · ${colorName}`}
          className="gallery__img"
          width={1400}
        />
        <div className="gallery__bar">
          <span className="eyebrow">
            {String(index + 1).padStart(2, '0')} / {String(views.length).padStart(2, '0')} · {current.label}
          </span>
          <span className="gallery__arrows">
            <button type="button" onClick={() => go(-1)} aria-label="Foto anterior">←</button>
            <button type="button" onClick={() => go(1)} aria-label="Próxima foto">→</button>
          </span>
        </div>
      </div>
    </div>
  )
}
