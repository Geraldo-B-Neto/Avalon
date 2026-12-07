/**
 * /conta/pedidos/:id — detalhe do pedido: status, linha do tempo de entrega, rastreio,
 * itens, endereço, totais e solicitação de troca/devolução.
 */
import { useRef, useState } from 'react'
import { createReturn, getOrder, listReturns } from '../../services/account'
import { useAuth } from '../../context/AuthContext'
import { formatPrice } from '../../lib/format'
import { RETURN_STATUS, RETURN_TYPES, StatusBadge, orderTotal } from '../../lib/orderStatus'
import AccountLayout, { LoadState, useAccountData } from '../../components/account/AccountLayout'
import ReturnDialog, { availableReturnTypes } from '../../components/account/ReturnDialog'
import OrderTimeline, { TrackingCode, formatDate } from '../../components/orders/OrderTimeline'
import Media from '../../components/ui/Media'
import BracketButton from '../../components/ui/BracketButton'

export default function OrderDetailPage({ code }) {
  const { session } = useAuth()
  const order = useAccountData((s) => getOrder(s, code), [code])
  const returns = useAccountData(listReturns)
  const dialogRef = useRef(null)
  const [justSent, setJustSent] = useState(null)

  const o = order.data
  const orderReturns = (returns.data || []).filter((r) => r.orderCode === code.toUpperCase())
  const types = o ? availableReturnTypes(o) : []

  const submitReturn = async (payload) => {
    const created = await createReturn(session, payload)
    returns.setData([created, ...(returns.data || [])])
    setJustSent(created.id)
  }

  return (
    <AccountLayout title={o ? o.code : 'Pedido'} eyebrow="Pedido">
      <a href="/conta/pedidos" className="account__back">← Todos os pedidos</a>
      <LoadState
        status={order.status}
        empty={order.status === 'ready' && !o && (
          <div className="account__empty">
            <p>Pedido não encontrado nesta conta.</p>
            <BracketButton href="/conta/pedidos">Ver pedidos</BracketButton>
          </div>
        )}
      >
        {o && (
          <div className="order-detail">
            <div className="order-detail__main">
              <div className="order-detail__status">
                <StatusBadge status={o.status} />
                <span className="account__note">Feito em <time dateTime={o.createdAt}>{formatDate(o.createdAt)}</time></span>
              </div>

              {o.status === 'awaiting_payment' && (
                <div className="notice" role="note">
                  <p>
                    Estamos aguardando a confirmação do pagamento pela InfinitePay. Pagamentos via Pix costumam ser confirmados em
                    minutos; o pedido é reservado por 24 h.
                  </p>
                  {/* 🔌 paymentUrl: link de pagamento gerado em api/checkout.js e salvo em orders.payment_url */}
                  {o.paymentUrl ? (
                    <BracketButton href={o.paymentUrl} size="sm">Pagar agora</BracketButton>
                  ) : (
                    <p className="account__note">O link de pagamento chega por e-mail quando o checkout InfinitePay estiver ativo.</p>
                  )}
                </div>
              )}

              <section aria-labelledby="od-delivery">
                <h2 id="od-delivery" className="account__section-title">Entrega</h2>
                <dl className="buy__info">
                  <div><dt>Envio</dt><dd>{o.carrier || o.shipping?.label}</dd></div>
                  <div><dt>Rastreio</dt><dd><TrackingCode code={o.trackingCode} /></dd></div>
                  {o.address && (
                    <div>
                      <dt>Endereço</dt>
                      <dd>
                        {o.address.street}, {o.address.number}{o.address.complement ? ` — ${o.address.complement}` : ''} · {o.address.district} ·{' '}
                        {o.address.city}/{o.address.state}
                      </dd>
                    </div>
                  )}
                </dl>
                <OrderTimeline order={o} />
              </section>
            </div>

            <aside className="order-detail__aside">
              <section aria-labelledby="od-items">
                <h2 id="od-items" className="account__section-title">Itens</h2>
                <ul className="order-items">
                  {o.items.map((i) => (
                    <li key={`${i.productId}-${i.size}-${i.color}`}>
                      {/* 📸 miniatura: foto do produto (Sanity) quando existir */}
                      <Media ratio="4 / 5" label="" alt="" className="order-items__thumb" />
                      <div>
                        <a href={`/produto/${i.slug || i.productId}`} className="order-items__name">{i.name}</a>
                        <p className="account__note">{i.color} · {i.size} · {i.quantity}×</p>
                      </div>
                      <span>{formatPrice(i.price * i.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="order-totals">
                  <div><dt>Subtotal</dt><dd>{formatPrice(orderTotal(o) - (o.shipping?.price || 0))}</dd></div>
                  <div><dt>Frete {o.shipping?.label && `· ${o.shipping.label}`}</dt><dd>{formatPrice(o.shipping?.price || 0)}</dd></div>
                  <div className="order-totals__total"><dt>Total</dt><dd>{formatPrice(orderTotal(o))}</dd></div>
                </dl>
              </section>

              <section aria-labelledby="od-returns" className="account__section">
                <h2 id="od-returns" className="account__section-title">Trocas e devoluções</h2>
                {orderReturns.length > 0 && (
                  <ul className="return-list">
                    {orderReturns.map((r) => (
                      <li key={r.id} className="return-row">
                        <span className="return-row__id">{r.id}</span>
                        <span>{RETURN_TYPES.find((t) => t.value === r.type)?.label}</span>
                        <span className="return-row__items">{r.items.map((i) => `${i.name} (${i.size}${i.desiredSize ? ` → ${i.desiredSize}` : ''})`).join(', ')}</span>
                        <StatusBadge status={r.status} map={RETURN_STATUS} />
                      </li>
                    ))}
                  </ul>
                )}
                <p className="account__note" role="status">
                  {justSent && `Solicitação ${justSent} enviada. Responderemos por e-mail em até 2 dias úteis.`}
                </p>
                {types.length > 0 ? (
                  <BracketButton size="sm" onClick={() => dialogRef.current?.showModal()}>Solicitar troca ou devolução</BracketButton>
                ) : (
                  <p className="account__note">
                    {o.status === 'delivered'
                      ? 'O prazo para trocas deste pedido terminou. Em caso de defeito, fale com a gente.'
                      : 'Trocas e devoluções ficam disponíveis após a entrega.'}{' '}
                    <a href="/trocas-e-devolucoes">Ver política</a>
                  </p>
                )}
              </section>
            </aside>

            {types.length > 0 && <ReturnDialog ref={dialogRef} order={o} types={types} onSubmit={submitReturn} />}
          </div>
        )}
      </LoadState>
    </AccountLayout>
  )
}
