/**
 * Pós-compra — /pedido-confirmado?pedido=AVL-000000
 * redirect_url de retorno da InfinitePay (ver api/checkout.js).
 * ⚠️ Parâmetros devolvidos pelo gateway (ex.: transaction_nsu, receipt_url) NÃO comprovam
 *    pagamento: a confirmação oficial vem do webhook no servidor, que grava em order_events.
 */
import { useEffect } from 'react'
import { useBag } from '../context/BagContext'
import { useRouter } from '../router'
import { pageSeo } from '../data/seo'
import { getLastOrder } from '../services/orders'
import SEOHead from '../seo/SEOHead'
import OrderSummary from '../components/checkout/OrderSummary'
import BracketButton from '../components/ui/BracketButton'

export default function OrderConfirmedPage() {
  const { query } = useRouter()
  const { clear } = useBag()
  const code = query.get('pedido')
  const order = getLastOrder(code)

  // Voltou do pagamento com o pedido desta sessão → esvazia a sacola.
  useEffect(() => {
    if (order) clear()
  }, [order?.code]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <SEOHead {...pageSeo.orderConfirmed} noindex />
      <section className="container page-head confirmed">
        <p className="eyebrow">Pedido confirmado</p>
        <h1 className="page-title page-title--md">Obrigado. Seu pedido foi recebido.</h1>
        {code ? (
          <p className="confirmed__code">
            <span className="eyebrow">Número do pedido</span>
            <strong>{code}</strong>
          </p>
        ) : (
          <p className="page-intro">Enviamos a confirmação e o número do pedido para o seu e-mail.</p>
        )}
      </section>

      <div className="container confirmed__grid">
        <section aria-labelledby="next-title">
          <h2 id="next-title" className="eyebrow">Próximos passos</h2>
          <ol className="next-steps">
            <li>
              <strong>Confirmação por e-mail</strong>
              {order?.email ? `Enviamos os detalhes para ${order.email}.` : 'Você receberá os detalhes do pedido por e-mail.'}
            </li>
            <li>
              <strong>Separação</strong>
              Seu pedido é postado em até 3 dias úteis após a aprovação do pagamento.
            </li>
            <li>
              <strong>Código de rastreio</strong>
              Assim que postado, enviamos o código de rastreio por e-mail.
            </li>
            <li>
              <strong>Acompanhe a entrega</strong>
              Consulte o status a qualquer momento na página de rastreamento.
            </li>
          </ol>
          <div className="confirmed__actions">
            <BracketButton href={`/rastrear-pedido${code ? `?pedido=${encodeURIComponent(code)}` : ''}`}>Rastrear pedido</BracketButton>
            <BracketButton href="/catalogo" size="sm">
              Continuar comprando
            </BracketButton>
          </div>
        </section>

        {order && (
          <aside>
            <OrderSummary items={order.items} subtotal={order.subtotal} shipping={order.shipping} title="Seu pedido">
              {order.address && (
                <p className="checkout__note">
                  Entrega: {order.address.street}, {order.address.number}
                  {order.address.complement ? ` – ${order.address.complement}` : ''} · {order.address.city}/{order.address.state}
                </p>
              )}
            </OrderSummary>
          </aside>
        )}
      </div>
    </>
  )
}
