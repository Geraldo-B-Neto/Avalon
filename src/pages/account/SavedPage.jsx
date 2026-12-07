/**
 * /conta/salvos — lista de desejos: atalho para a PDP e adição rápida à sacola.
 * 🔌 Supabase: tabela `wishlist_items` (slugs). Dados das peças vêm do catálogo (Sanity/mocks).
 */
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useBag } from '../../context/BagContext'
import { useContent } from '../../hooks/useContent'
import { getAllProducts } from '../../services/content'
import { products as mockProducts } from '../../data/products'
import { formatPrice } from '../../lib/format'
import AccountLayout from '../../components/account/AccountLayout'
import Media from '../../components/ui/Media'
import BracketButton from '../../components/ui/BracketButton'

function SavedCard({ product }) {
  const { toggleSaved } = useAuth()
  const { add, open } = useBag()
  const single = product.sizes.length === 1
  const [size, setSize] = useState(single ? product.sizes[0] : '')
  const [error, setError] = useState(false)

  const addToBag = () => {
    if (!size) return setError(true)
    add(product, size)
    open()
  }

  return (
    <li className="saved-card">
      <a href={`/produto/${product.slug}`} className="saved-card__media" tabIndex={-1} aria-hidden="true">
        <Media image={product.image} ratio="4 / 5" label={product.name} alt="" />
      </a>
      <div className="saved-card__info">
        <a href={`/produto/${product.slug}`} className="saved-card__name">{product.name}</a>
        <span>{formatPrice(product.price)}</span>
      </div>
      {product.drop && <p className="account__note">Drop {product.drop.number} · {product.drop.title}</p>}
      {product.inStock ? (
        <div className="saved-card__buy">
          {!single && (
            <select
              aria-label={`Tamanho — ${product.name}`}
              value={size}
              onChange={(e) => {
                setSize(e.target.value)
                setError(false)
              }}
              aria-invalid={error || undefined}
            >
              <option value="">Tamanho</option>
              {product.sizes.map((s) => <option key={s}>{s}</option>)}
            </select>
          )}
          <BracketButton size="sm" onClick={addToBag}>Adicionar</BracketButton>
        </div>
      ) : (
        <p className="account__note">Esgotado</p>
      )}
      {error && <p className="field__error">Escolha um tamanho.</p>}
      <button type="button" className="saved-card__remove" onClick={() => toggleSaved(product.slug)}>
        Remover dos salvos
      </button>
    </li>
  )
}

export default function SavedPage() {
  const { wishlist } = useAuth()
  const catalog = useContent(getAllProducts, () => mockProducts)
  const items = wishlist.map((slug) => catalog.find((p) => p.slug === slug)).filter(Boolean)

  return (
    <AccountLayout title="Salvos">
      {items.length === 0 ? (
        <div className="account__empty">
          <p>Nenhuma peça salva. Toque em “Salvar” na página do produto para guardar para depois.</p>
          <BracketButton href="/catalogo">Ver catálogo</BracketButton>
        </div>
      ) : (
        <ul className="saved-grid">
          {items.map((p) => <SavedCard key={p.slug} product={p} />)}
        </ul>
      )}
    </AccountLayout>
  )
}
