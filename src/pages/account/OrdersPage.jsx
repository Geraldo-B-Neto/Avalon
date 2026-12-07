/**
 * /conta/pedidos — histórico de pedidos + solicitações de troca/devolução.
 * 🔌 Supabase: orders (customer_id = auth.uid()) e return_requests.
 */
import { listOrders, listReturns } from '../../services/account'
import { formatPrice } from '../../lib/format'
import { RETURN_STATUS, RETURN_TYPES, StatusBadge, orderTotal } from '../../lib/orderStatus'
import AccountLayout, { LoadState, useAccountData } from '../../components/account/AccountLayout'
import { formatDate } from '../../components/orders/OrderTimeline'
import BracketButton from '../../components/ui/BracketButton'

const itemCount = (o) => o.items.reduce((n, i) => n + i.quantity, 0)

export default function OrdersPage() {
  const orders = useAccountData(listOrders)
  const returns = useAccountData(listReturns)

  return (
    <AccountLayout title="Pedidos">
      <section aria-labelledby="orders-title">
        <h2 id="orders-title" className="account__section-title">Histórico</h2>
        <LoadState
          status={orders.status}
          empty={orders.data?.length === 0 && (
            <div className="account__empty">
              <p>Você ainda não fez pedidos.</p>
              <BracketButton href="/drops">Ver drops</BracketButton>
            </div>
          )}
        >
          <ul className="order-list">
            {orders.data?.map((o) => (
              <li key={o.code}>
                <a href={`/conta/pedidos/${o.code}`} className="order-row">
                  <span className="order-row__code">{o.code}</span>
                  <span className="order-row__date"><time dateTime={o.createdAt}>{formatDate(o.createdAt)}</time></span>
                  <span className="order-row__items">
                    {itemCount(o)} {itemCount(o) === 1 ? 'item' : 'itens'} · {o.items.map((i) => i.name).join(', ')}
                  </span>
                  <span className="order-row__total">{formatPrice(orderTotal(o))}</span>
                  <span className="order-row__status"><StatusBadge status={o.status} /></span>
                  <span className="order-row__go" aria-hidden="true">→</span>
                </a>
              </li>
            ))}
          </ul>
        </LoadState>
      </section>

      <section aria-labelledby="returns-title" className="account__section">
        <h2 id="returns-title" className="account__section-title">Trocas e devoluções</h2>
        <LoadState status={returns.status} empty={returns.data?.length === 0 && <p className="account__note">Nenhuma solicitação. Para pedir uma troca, abra um pedido entregue.</p>}>
          <ul className="return-list">
            {returns.data?.map((r) => (
              <li key={r.id} className="return-row">
                <span className="return-row__id">{r.id}</span>
                <span>
                  {RETURN_TYPES.find((t) => t.value === r.type)?.label} · pedido{' '}
                  <a href={`/conta/pedidos/${r.orderCode}`}>{r.orderCode}</a>
                </span>
                <span className="return-row__items">{r.items.map((i) => `${i.name} (${i.size}${i.desiredSize ? ` → ${i.desiredSize}` : ''})`).join(', ')}</span>
                <StatusBadge status={r.status} map={RETURN_STATUS} />
              </li>
            ))}
          </ul>
        </LoadState>
        <p className="account__note">
          Prazos e condições em <a href="/trocas-e-devolucoes">Trocas e devoluções</a>.
        </p>
      </section>
    </AccountLayout>
  )
}
