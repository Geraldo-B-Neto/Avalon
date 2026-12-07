import { formatPrice } from '../../lib/format'
import Media from '../ui/Media'

/** Resumo do pedido (checkout e confirmação). */
export default function OrderSummary({ items, subtotal, shipping, title = 'Resumo do pedido', children }) {
  const total = subtotal + (shipping?.price || 0)
  return (
    <section className="summary" aria-labelledby="summary-title">
      <h2 id="summary-title" className="eyebrow">{title}</h2>
      <ul className="summary__items">
        {items.map((item, i) => (
          <li key={item.key || i} className="summary__item">
            <Media image={item.image} ratio="3 / 4" label="" alt="" className="summary__img" width={160} />
            <div>
              <p className="summary__name">{item.name}</p>
              <p className="summary__meta">
                {[item.color, item.size && `Tam. ${item.size}`, `Qtd. ${item.quantity}`].filter(Boolean).join(' · ')}
              </p>
            </div>
            <p className="summary__price">{formatPrice(item.price * item.quantity)}</p>
          </li>
        ))}
      </ul>
      <dl className="summary__totals">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatPrice(subtotal)}</dd>
        </div>
        <div>
          <dt>Frete{shipping ? ` · ${shipping.label}` : ''}</dt>
          <dd>{shipping ? formatPrice(shipping.price) : 'Informe o CEP'}</dd>
        </div>
        <div className="summary__total">
          <dt>Total</dt>
          <dd>{formatPrice(total)}</dd>
        </div>
      </dl>
      {children}
    </section>
  )
}
