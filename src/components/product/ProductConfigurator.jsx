import { useEffect, useRef, useState } from 'react'
import { useBag } from '../../context/BagContext'
import { useAuth } from '../../context/AuthContext'
import { HeartIcon } from '../ui/Icons'
import { formatPrice } from '../../lib/format'
import BracketButton from '../ui/BracketButton'
import SizeGuide from './SizeGuide'

/**
 * Coluna de compra da PDP: drop, nome, preço, cor, tamanho, guia de medidas e botão.
 * 🔌 InfinitePay: o botão só alimenta a sacola (BagContext). O pagamento externo é
 *    iniciado no BagDrawer → services/checkout.js → api/checkout.js.
 */
export default function ProductConfigurator({ product, colorIndex, onColorChange, purchaseInfo }) {
  const { add, open } = useBag()
  const { isSaved, toggleSaved } = useAuth()
  const saved = isSaved(product.slug)
  const singleSize = product.sizes.length === 1 // ex.: ['Único']
  const [size, setSize] = useState(singleSize ? product.sizes[0] : null)
  const [error, setError] = useState('')
  const [added, setAdded] = useState(false)
  const guideRef = useRef(null)
  const color = product.colors[colorIndex]

  useEffect(() => {
    if (!added) return
    const t = setTimeout(() => setAdded(false), 4000)
    return () => clearTimeout(t)
  }, [added])

  const handleAdd = () => {
    if (!size) {
      setError('Selecione um tamanho.')
      return
    }
    add(product, size, color?.name)
    setError('')
    setAdded(true)
  }

  return (
    <div className="buy">
      <nav className="buy__crumbs eyebrow" aria-label="Você está em">
        <a href="/">Home</a> / <a href="/catalogo">Catálogo</a>
      </nav>

      {product.drop && (
        <a href={`/drops/${product.drop.slug}`} className="buy__drop eyebrow">
          Drop {product.drop.number} · {product.drop.title}
        </a>
      )}
      <h1 className="buy__name">{product.name}</h1>
      <p className="buy__price">{formatPrice(product.price)}</p>

      {/* Cor / variante */}
      {product.colors.length > 0 && (
        <fieldset className="buy__field">
          <legend className="buy__label">
            Cor <span>{color?.name}</span>
          </legend>
          <div className="swatches">
            {product.colors.map((c, i) => (
              <label key={c.name} className={`swatch ${i === colorIndex ? 'is-active' : ''}`} title={c.name}>
                <input type="radio" name="color" value={c.name} checked={i === colorIndex} onChange={() => onColorChange(i)} />
                <span className="swatch__chip" style={{ background: c.value }} />
                <span className="sr-only">{c.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {/* Tamanho */}
      <fieldset className="buy__field" aria-describedby={error ? 'size-error' : undefined}>
        <legend className="buy__label">
          Tamanho <span>{size || 'Selecione'}</span>
        </legend>
        <div className="sizes">
          {product.sizes.map((s) => (
            <label key={s} className={`size ${s === size ? 'is-active' : ''}`}>
              <input
                type="radio"
                name="size"
                value={s}
                checked={s === size}
                onChange={() => {
                  setSize(s)
                  setError('')
                }}
              />
              {s}
            </label>
          ))}
        </div>
        {product.sizeGuide && (
          <button type="button" className="buy__guide" onClick={() => guideRef.current?.showModal()}>
            Guia de medidas
          </button>
        )}
        {error && (
          <p id="size-error" className="buy__error" role="alert">
            {error}
          </p>
        )}
      </fieldset>

      <div className="buy__actions">
        <BracketButton className="buy__cta" onClick={handleAdd} disabled={!product.inStock}>
          {product.inStock ? 'Adicionar à sacola' : 'Esgotado'}
        </BracketButton>
        {/* Lista de desejos: deslogado → /entrar?next=… (AuthContext) · 🔌 Supabase wishlist_items */}
        <button type="button" className={`buy__save ${saved ? 'is-saved' : ''}`} onClick={() => toggleSaved(product.slug)} aria-pressed={saved}>
          <HeartIcon filled={saved} width={18} height={18} />
          <span>{saved ? 'Salvo' : 'Salvar'}</span>
        </button>
      </div>

      <p className={`buy__added ${added ? 'is-visible' : ''}`} role="status">
        {added && (
          <>
            Adicionado · {color?.name} · {size}.{' '}
            <button type="button" onClick={open}>
              Ver sacola
            </button>
          </>
        )}
      </p>

      <dl className="buy__info">
        {purchaseInfo.map((info) => (
          <div key={info.label}>
            <dt>{info.label}</dt>
            <dd>
              {info.text}
              {info.href && (
                <>
                  {" "}
                  <a href={info.href}>Saiba mais</a>
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>

      <SizeGuide ref={guideRef} guide={product.sizeGuide} productName={product.name} />
    </div>
  )
}
