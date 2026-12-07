import { formatPrice } from '../lib/format'
import Media from './ui/Media'

const sizeRange = (sizes = []) => (sizes.length > 1 ? `${sizes[0]}–${sizes[sizes.length - 1]}` : sizes[0])

/** Card de produto para catálogo e cross-sell: foto, nome, preço e variações disponíveis. */
export default function ProductTile({ product: p, ratio = '4 / 5', featured = false, className = '', as: Tag = 'li', headingLevel = 3 }) {
  const Heading = `h${headingLevel}`
  const colors = p.colors || []
  return (
    <Tag className={`tile ${featured ? 'tile--featured' : ''} ${className}`}>
      <a href={`/produto/${p.slug}`} className="tile__link">
        {/* 📸 product.image ← foto de capa */}
        <Media
          image={p.image}
          ratio={ratio}
          label={`Foto · ${p.name}`}
          alt={`${p.name}${colors[0] ? ` na cor ${colors[0].name}` : ''}`}
          width={featured ? 1200 : 600}
          className="tile__img"
        />
        <Heading className="tile__name">{p.name}</Heading>
      </a>
      {p.drop && <span className="tile__drop">Drop {p.drop.number} · {p.drop.title}</span>}
      <span className="tile__price">{formatPrice(p.price)}</span>
      <span className="tile__variants">
        <span className="tile__dots" aria-hidden="true">
          {colors.map((c) => (
            <span key={c.name} style={{ background: c.value }} />
          ))}
        </span>
        {colors.length || 1} {colors.length === 1 ? 'cor' : 'cores'} · {sizeRange(p.sizes)}
        {!p.inStock && <strong className="tile__soldout">Esgotado</strong>}
      </span>
    </Tag>
  )
}
