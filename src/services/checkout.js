/**
 * Checkout externo — InfinitePay (camada isolada: nenhum outro módulo fala com o gateway).
 *
 * Fluxo:
 *   /checkout (revisão, entrega e frete) → createCheckout()
 *     ├─ VITE_CHECKOUT_ENABLED=true → POST /api/checkout (api/checkout.js)
 *     │     servidor valida preços no Sanity, cria o pedido no Supabase e devolve a URL
 *     │     de pagamento da InfinitePay → redirecionamos o navegador.
 *     │     A InfinitePay retorna para /pedido-confirmado?pedido=CODIGO.
 *     └─ mock → grava o pedido no localStorage e simula o retorno em /pedido-confirmado.
 */
import { isCheckoutEnabled } from './config'
import { newOrderCode, rememberLastOrder, saveMockOrder } from './orders'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

export async function createCheckout({ cartId, userId = null, accessToken = null, items, customer, address, shipping, subtotal }) {
  const payload = {
    cartId,
    userId, // 🔌 servidor confirma pelo token (Authorization) antes de gravar orders.customer_id
    items: items.map(({ productId, color, size, quantity }) => ({ productId, color, size, quantity })),
    customer,
    address,
    shippingMethod: shipping.id,
  }
  const summary = {
    email: customer.email,
    items: items.map(({ productId, slug, name, color, size, quantity, price }) => ({ productId, slug: slug || productId, name, color, size, quantity, price })),
    subtotal,
    shipping: { label: shipping.label, price: shipping.price, days: shipping.days },
    total: subtotal + shipping.price,
    address,
  }

  if (isCheckoutEnabled) {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}) },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error(`checkout ${res.status}`)
    const { orderCode, url } = await res.json()
    rememberLastOrder({ code: orderCode, ...summary })
    window.location.assign(url) // 🔌 InfinitePay: página de pagamento externa
    return { external: true }
  }

  // ── Mock: simula pedido + retorno do gateway ──
  await wait(900)
  const code = newOrderCode()
  const now = new Date().toISOString()
  saveMockOrder({
    code,
    userId, // aparece em /conta/pedidos quando o cliente está logado
    email: customer.email.toLowerCase(),
    cpf: customer.cpf,
    status: 'paid',
    carrier: `Correios · ${shipping.label}`,
    trackingCode: null,
    createdAt: now,
    items: summary.items,
    shipping: { label: shipping.label, price: shipping.price },
    address,
    events: [
      { status: 'received', date: now },
      { status: 'paid', date: now },
    ],
  })
  rememberLastOrder({ code, ...summary })
  return { redirect: `/pedido-confirmado?pedido=${code}` }
}
