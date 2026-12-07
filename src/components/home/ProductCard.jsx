import { useEffect, useState } from 'react'
import { useBag } from '../../context/BagContext'
import { formatPrice } from '../../lib/format'
import Media from '../ui/Media'
import { CloseIcon, PlusIcon } from '../ui/Icons'

/**
 * Card do catálogo com ação rápida:
 *  - desktop: hover/foco na foto revela os tamanhos → clique adiciona à sacola;
 *  - touch: botão "+" abre o mesmo painel.
 */
export default function ProductCard({ product, slot, featured }) {
  const { add } = useBag()
  const [quickOpen, setQuickOpen] = useState(false)
  const [added, setAdded] = useState(null)

  useEffect(() => {
    if (!added) return
    const t = setTimeout(() => setAdded(null), 1800)
    return () => clearTimeout(t)
  }, [added])

  const choose = (size) => {
    add(product, size)
    setAdded(size)
    setQuickOpen(false)
  }

  return (
    <article
      id={`produto-${product.slug}`}
      className={`product ${featured ? 'product--featured' : 'product--pair'} ${quickOpen ? 'is-quick' : ''}`}
    >
      <div className="product__media">
        <a href={`/produto/${product.slug}`} className="product__link" tabIndex={-1} aria-hidden="true">
          {/* 📸 product.image ← foto oficial (Sanity: product.image) */}
          <Media image={product.image} ratio={slot.ratio} label={`Foto · ${product.name}`} width={featured ? 1200 : 700} />
        </a>

        <div className="product__quick" role="group" aria-label={`Adicionar ${product.name} à sacola`}>
          <span className="product__quick-label">Adicionar · Tamanho</span>
          <div className="product__sizes">
            {product.sizes.map((size) => (
              <button key={size} type="button" onClick={() => choose(size)} aria-label={`Tamanho ${size}`}>
                {size}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="product__toggle"
          aria-expanded={quickOpen}
          aria-label={quickOpen ? 'Fechar tamanhos' : `Escolher tamanho de ${product.name}`}
          onClick={() => setQuickOpen((v) => !v)}
        >
          {quickOpen ? <CloseIcon width={16} height={16} /> : <PlusIcon width={16} height={16} />}
        </button>

        <span className={`product__toast ${added ? 'is-visible' : ''}`} role="status">
          {added ? `Adicionado · ${added}` : ''}
        </span>
      </div>

      <h3 className="product__name">
        <a href={`/produto/${product.slug}`}>{product.name}</a>
      </h3>
      <p className="product__price">{formatPrice(product.price)}</p>
    </article>
  )
}
