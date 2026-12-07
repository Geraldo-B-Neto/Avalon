import { imageUrl } from '../../services/sanity'

/**
 * Espaço de mídia.
 * 📸 Sem `image` → placeholder leve (bloco neutro na proporção certa + rótulo).
 *    Com `image` ({ url, alt }) vindo do Sanity ou de /public/images → <img> responsiva.
 * Acessibilidade: o alt usa, em ordem, image.alt (Sanity) → prop `alt` → rótulo do placeholder.
 * Passe alt="" (decorative) para imagens puramente decorativas.
 */
export default function Media({ image, ratio = '1 / 1', label = 'Foto', alt, tone = 'mid', className = '', width = 1200, priority = false }) {
  const style = { '--ratio': ratio } // via variável para que o CSS possa sobrescrever por breakpoint
  const altText = image?.alt || alt || (alt === '' ? '' : label.replace(/^Foto\s*·?\s*/i, ''))

  if (image?.url) {
    return (
      <div className={`media ${className}`} style={style}>
        <img
          src={imageUrl(image.url, width)}
          alt={altText}
          loading={priority ? 'eager' : 'lazy'}
          fetchpriority={priority ? 'high' : undefined}
          decoding="async"
        />
      </div>
    )
  }
  return (
    <div
      className={`media media--placeholder media--${tone} ${className}`}
      style={style}
      {...(altText ? { role: 'img', 'aria-label': `Espaço reservado para foto: ${altText}` } : { 'aria-hidden': true })}
    >
      {label && <span className="media__label">{label}</span>}
    </div>
  )
}
