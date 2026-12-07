import { ORDER_STEPS } from '../../services/orders'

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export const formatDate = (iso) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })

/**
 * Régua de status do pedido (rastreio público e /conta/pedidos/:id).
 * Pedidos "awaiting_payment" mostram todas as etapas pendentes.
 */
export default function OrderTimeline({ order }) {
  const currentIndex = ORDER_STEPS.findIndex((s) => s.status === order.status)
  return (
    <ol className="timeline">
      {ORDER_STEPS.map((step, i) => {
        const event = order.events?.find((e) => e.status === step.status)
        const state = i < currentIndex ? 'done' : i === currentIndex ? 'current' : 'pending'
        return (
          <li key={step.status} className={`timeline__step is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="timeline__dot" aria-hidden="true" />
            <span className="timeline__label">{step.label}</span>
            {event && (
              <span className="timeline__meta">
                <time dateTime={event.date}>{formatDateTime(event.date)}</time>
                {event.location && ` · ${event.location}`}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

/** Link de rastreio dos Correios (ou texto de espera). */
export function TrackingCode({ code }) {
  if (!code) return 'Disponível após a postagem'
  return (
    <a href="https://rastreamento.correios.com.br/app/index.php" target="_blank" rel="noreferrer">
      {code} ↗
    </a>
  )
}
