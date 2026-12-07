/** Rótulos de status de pedido e de solicitações de troca/devolução. */
export const ORDER_STATUS = {
  awaiting_payment: { label: 'Aguardando pagamento InfinitePay', tone: 'warn' },
  received: { label: 'Pedido recebido', tone: 'neutral' },
  paid: { label: 'Pago', tone: 'neutral' },
  preparing: { label: 'Em separação', tone: 'neutral' },
  shipped: { label: 'Enviado', tone: 'info' },
  in_transit: { label: 'Em trânsito', tone: 'info' },
  delivered: { label: 'Entregue', tone: 'ok' },
  canceled: { label: 'Cancelado', tone: 'muted' },
  refunded: { label: 'Reembolsado', tone: 'muted' },
}

export const RETURN_STATUS = {
  requested: { label: 'Solicitada · em análise', tone: 'warn' },
  approved: { label: 'Aprovada · aguardando postagem', tone: 'info' },
  received: { label: 'Peça recebida', tone: 'info' },
  completed: { label: 'Concluída', tone: 'ok' },
  rejected: { label: 'Recusada', tone: 'muted' },
}

export const RETURN_TYPES = [
  { value: 'troca', label: 'Troca de tamanho ou modelo' },
  { value: 'arrependimento', label: 'Devolução (arrependimento — até 7 dias)' },
  { value: 'defeito', label: 'Produto com defeito' },
]

export const RETURN_REASONS = ['Tamanho pequeno', 'Tamanho grande', 'Cor diferente do esperado', 'Não gostei do caimento', 'Defeito ou avaria', 'Outro']

export const orderTotal = (o) => o.items.reduce((n, i) => n + i.price * i.quantity, 0) + (o.shipping?.price || 0)

export function StatusBadge({ status, map = ORDER_STATUS }) {
  const s = map[status] || { label: status, tone: 'neutral' }
  return <span className={`badge badge--${s.tone}`}>{s.label}</span>
}
