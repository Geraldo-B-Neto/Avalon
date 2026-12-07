/**
 * Pedidos e rastreamento.
 *
 * 🔌 Supabase: com env definido, `trackOrder` chama a função RPC `track_order`
 *    (supabase/schema.sql), que só devolve o pedido se código + e-mail/CPF baterem.
 *    A tabela `orders` nunca fica exposta ao público.
 * 🧪 Mock: pedidos criados no checkout de teste ficam no localStorage. Há também um
 *    os pedidos da conta demo (src/data/demoAccount.js), ex.: AVL-1001 + demo@avalon.com.br.
 */
import { isSupabaseConfigured, supabaseConfig } from './config'
import { onlyDigits } from '../lib/validators'
import { DEMO_ORDERS } from '../data/demoAccount'

const MOCK_KEY = 'avalon.orders.mock'
const LAST_KEY = 'avalon.lastOrder'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// Etapas da linha do tempo (awaiting_payment/canceled ficam fora da régua).
export const ORDER_STEPS = [
  { status: 'received', label: 'Pedido recebido' },
  { status: 'paid', label: 'Pagamento aprovado' },
  { status: 'preparing', label: 'Em separação' },
  { status: 'shipped', label: 'Enviado' },
  { status: 'in_transit', label: 'Em trânsito' },
  { status: 'delivered', label: 'Entregue' },
]

export const readMockOrders = () => JSON.parse(localStorage.getItem(MOCK_KEY) || '[]')

/** Usado pelo checkout em modo mock. */
export function saveMockOrder(order) {
  localStorage.setItem(MOCK_KEY, JSON.stringify([...readMockOrders(), order]))
}

/** Último pedido da sessão — exibido em /pedido-confirmado (funciona com mock e com InfinitePay). */
export function rememberLastOrder(summary) {
  sessionStorage.setItem(LAST_KEY, JSON.stringify(summary))
}
export function getLastOrder(code) {
  try {
    const last = JSON.parse(sessionStorage.getItem(LAST_KEY))
    return last && (!code || last.code === code) ? last : null
  } catch {
    return null
  }
}

/** Gera um código legível. Em produção quem gera é o banco/servidor. */
export const newOrderCode = () => `AVL-${String(Date.now()).slice(-6)}`

export async function trackOrder({ code, contact }) {
  const normCode = code.trim().toUpperCase()
  const normContact = contact.includes('@') ? contact.trim().toLowerCase() : onlyDigits(contact)

  if (isSupabaseConfigured) {
    const res = await fetch(`${supabaseConfig.url}/rest/v1/rpc/track_order`, {
      method: 'POST',
      headers: {
        apikey: supabaseConfig.anonKey,
        Authorization: `Bearer ${supabaseConfig.anonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ p_code: normCode, p_contact: normContact }),
    })
    if (!res.ok) throw new Error(`Supabase ${res.status}`)
    return (await res.json()) || null
  }

  await wait(700)
  const all = [...DEMO_ORDERS, ...readMockOrders()]
  return (
    all.find((o) => o.code === normCode && (o.email === normContact || (o.cpf && onlyDigits(o.cpf) === normContact))) || null
  )
}
