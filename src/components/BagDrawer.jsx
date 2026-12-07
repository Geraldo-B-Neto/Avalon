import { useEffect, useRef } from 'react'
import { useBag } from '../context/BagContext'
import { formatPrice } from '../lib/format'
import Media from './ui/Media'
import BracketButton from './ui/BracketButton'
import { CloseIcon } from './ui/Icons'

export default function BagDrawer() {
  const { items, subtotal, isOpen, close, setQty, remove } = useBag()
  const panelRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return
    panelRef.current?.focus()
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, close])

  return (
    <div className={`drawer ${isOpen ? 'is-open' : ''}`} aria-hidden={!isOpen}>
      <div className="drawer__scrim" onClick={close} />
      <aside ref={panelRef} className="drawer__panel" role="dialog" aria-modal="true" aria-label="Sacola" tabIndex={-1}>
        <div className="drawer__head">
          <h2 className="eyebrow">Sacola</h2>
          <button type="button" onClick={close} aria-label="Fechar sacola">
            <CloseIcon />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="drawer__empty">
            <p>Sua sacola está vazia.</p>
            <BracketButton href="/#catalogo" size="sm" onClick={close}>
              Ver catálogo
            </BracketButton>
          </div>
        ) : (
          <>
            <ul className="drawer__items">
              {items.map((item) => (
                <li key={item.key} className="bag-item">
                  <Media image={item.image} ratio="3 / 4" label="" className="bag-item__img" width={200} />
                  <div className="bag-item__info">
                    <p className="bag-item__name">
                      {item.slug ? <a href={`/produto/${item.slug}`} onClick={close}>{item.name}</a> : item.name}
                    </p>
                    <p className="bag-item__meta">
                      {item.color ? `${item.color} · ` : ''}Tamanho {item.size}
                    </p>
                    <div className="bag-item__qty">
                      <button type="button" onClick={() => setQty(item.key, item.quantity - 1)} aria-label="Diminuir quantidade">−</button>
                      <span aria-live="polite">{item.quantity}</span>
                      <button type="button" onClick={() => setQty(item.key, item.quantity + 1)} aria-label="Aumentar quantidade">+</button>
                    </div>
                  </div>
                  <div className="bag-item__end">
                    <p>{formatPrice(item.price * item.quantity)}</p>
                    <button type="button" className="bag-item__remove" onClick={() => remove(item.key)}>
                      Remover
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="drawer__foot">
              <div className="drawer__total">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <p className="drawer__hint">Frete e pagamento no checkout externo da InfinitePay.</p>
              {/* 🔌 InfinitePay: revisão + frete em /checkout, depois pagamento externo */}
              <BracketButton href="/checkout" onClick={close} className="drawer__checkout">
                Finalizar compra
              </BracketButton>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
