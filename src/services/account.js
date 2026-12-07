/**
 * Área do cliente — perfil, endereços, pedidos, trocas/devoluções e lista de desejos.
 *
 * 🔌 Supabase (supabase/schema.sql): todas as chamadas usam o access token do usuário,
 *    então as políticas RLS `auth.uid() = user_id` garantem que cada cliente só lê e
 *    escreve os próprios dados. Tabelas: profiles, addresses, wishlist_items,
 *    return_requests, orders (+ order_items, order_events).
 * 🧪 Mock: um "documento" por usuário no localStorage (`avalon.account.<id>`),
 *    pré-preenchido para a conta demo (src/data/demoAccount.js).
 *
 * Todas as funções recebem a sessão (de AuthContext) como primeiro argumento.
 */
import { isSupabaseConfigured } from './config'
import { rest } from './supabase'
import { readMockOrders } from './orders'
import { DEMO_ADDRESSES, DEMO_ORDERS, DEMO_PROFILE, DEMO_RETURNS, DEMO_USER, DEMO_WISHLIST } from '../data/demoAccount'

const wait = (ms = 300) => new Promise((r) => setTimeout(r, ms))
const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`

// ── Mock store ─────────────────────────────────────────────
const key = (userId) => `avalon.account.${userId}`

function load(session) {
  const id = session.user.id
  try {
    const saved = JSON.parse(localStorage.getItem(key(id)))
    if (saved) return saved
  } catch { /* recria */ }
  const isDemo = id === DEMO_USER.id
  return {
    profile: isDemo ? { ...DEMO_PROFILE } : { name: session.user.name || '', email: session.user.email, cpf: '', phone: '', whatsappOptIn: false },
    addresses: isDemo ? DEMO_ADDRESSES.map((a) => ({ ...a })) : [],
    returns: isDemo ? DEMO_RETURNS.map((r) => ({ ...r })) : [],
    wishlist: isDemo ? [...DEMO_WISHLIST] : [],
  }
}
function save(session, patch) {
  const next = { ...load(session), ...patch }
  localStorage.setItem(key(session.user.id), JSON.stringify(next))
  return next
}

// ── Mapeamento snake_case (Postgres) ⇄ camelCase (front) ───
const addrFromDb = (r) => ({
  id: r.id, label: r.label, recipient: r.recipient, cep: r.cep, street: r.street, number: r.number,
  complement: r.complement || '', district: r.district, city: r.city, state: r.state, isDefault: r.is_default,
})
const addrToDb = (a, userId) => ({
  user_id: userId, label: a.label, recipient: a.recipient, cep: a.cep, street: a.street, number: a.number,
  complement: a.complement, district: a.district, city: a.city, state: a.state, is_default: a.isDefault,
})
const orderFromDb = (o) => ({
  id: o.id,
  code: o.order_number,
  status: o.status,
  createdAt: o.created_at,
  carrier: o.carrier,
  trackingCode: o.tracking_code,
  paymentUrl: o.payment_url,
  shipping: { label: (o.shipping_method || '').toUpperCase(), price: (o.shipping_cents || 0) / 100 },
  address: o.shipping_address,
  items: (o.order_items || []).map((i) => ({ productId: i.product_id, slug: i.product_slug, name: i.product_name, color: i.color, size: i.size, price: i.unit_cents / 100, quantity: i.quantity })),
  events: (o.order_events || []).sort((a, b) => a.created_at.localeCompare(b.created_at)).map((e) => ({ status: e.status, date: e.created_at, location: e.location })),
})
const returnFromDb = (r) => ({ id: r.id, orderCode: r.order_number, type: r.type, items: r.items, reason: r.reason, notes: r.notes, status: r.status, createdAt: r.created_at })

const ORDER_SELECT = 'select=*,order_items(*),order_events(*)'

// ── Perfil ─────────────────────────────────────────────────
export async function getProfile(session) {
  if (isSupabaseConfigured) {
    const [p] = (await rest(`profiles?id=eq.${session.user.id}&select=*`, { token: session.accessToken })) || []
    return { name: p?.name || session.user.name || '', email: session.user.email, cpf: p?.cpf || '', phone: p?.phone || '', whatsappOptIn: Boolean(p?.whatsapp_opt_in) }
  }
  return load(session).profile
}

export async function updateProfile(session, profile) {
  if (isSupabaseConfigured) {
    await rest(`profiles?id=eq.${session.user.id}`, {
      method: 'PATCH',
      token: session.accessToken,
      prefer: 'return=minimal',
      body: { name: profile.name, cpf: profile.cpf, phone: profile.phone, whatsapp_opt_in: profile.whatsappOptIn, updated_at: new Date().toISOString() },
    })
    return profile
  }
  await wait()
  return save(session, { profile }).profile
}

// ── Endereços ──────────────────────────────────────────────
const sortAddresses = (list) => [...list].sort((a, b) => Number(b.isDefault) - Number(a.isDefault))

export async function listAddresses(session) {
  if (isSupabaseConfigured) {
    const rows = await rest(`addresses?user_id=eq.${session.user.id}&select=*&order=created_at.asc`, { token: session.accessToken })
    return sortAddresses((rows || []).map(addrFromDb))
  }
  return sortAddresses(load(session).addresses)
}

/** Cria (sem id) ou atualiza (com id). O primeiro endereço vira o principal. */
export async function saveAddress(session, address) {
  const current = await listAddresses(session)
  const isDefault = address.isDefault || current.length === 0 || (current.length === 1 && current[0].id === address.id)
  if (isDefault && current.some((a) => a.isDefault && a.id !== address.id)) await clearDefault(session)

  if (isSupabaseConfigured) {
    const body = addrToDb({ ...address, isDefault }, session.user.id)
    if (address.id) await rest(`addresses?id=eq.${address.id}`, { method: 'PATCH', token: session.accessToken, body, prefer: 'return=minimal' })
    else await rest('addresses', { method: 'POST', token: session.accessToken, body, prefer: 'return=minimal' })
    return listAddresses(session)
  }
  await wait()
  const list = load(session).addresses.map((a) => (isDefault ? { ...a, isDefault: false } : a))
  const next = address.id
    ? list.map((a) => (a.id === address.id ? { ...address, isDefault } : a))
    : [...list, { ...address, id: uid('addr'), isDefault }]
  return sortAddresses(save(session, { addresses: next }).addresses)
}

async function clearDefault(session) {
  if (isSupabaseConfigured) {
    await rest(`addresses?user_id=eq.${session.user.id}&is_default=eq.true`, { method: 'PATCH', token: session.accessToken, body: { is_default: false }, prefer: 'return=minimal' })
  }
}

export async function setDefaultAddress(session, id) {
  const address = (await listAddresses(session)).find((a) => a.id === id)
  return address ? saveAddress(session, { ...address, isDefault: true }) : listAddresses(session)
}

export async function removeAddress(session, id) {
  if (isSupabaseConfigured) {
    await rest(`addresses?id=eq.${id}`, { method: 'DELETE', token: session.accessToken })
  } else {
    await wait()
    save(session, { addresses: load(session).addresses.filter((a) => a.id !== id) })
  }
  const list = await listAddresses(session)
  // Removeu o principal → promove o próximo
  return list.length && !list.some((a) => a.isDefault) ? setDefaultAddress(session, list[0].id) : list
}

// ── Pedidos ────────────────────────────────────────────────
export async function listOrders(session) {
  if (isSupabaseConfigured) {
    const rows = await rest(`orders?customer_id=eq.${session.user.id}&${ORDER_SELECT}&order=created_at.desc`, { token: session.accessToken })
    return (rows || []).map(orderFromDb)
  }
  await wait()
  const mine = readMockOrders().filter((o) => o.userId === session.user.id)
  const demo = session.user.id === DEMO_USER.id ? DEMO_ORDERS : []
  return [...mine, ...demo].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function getOrder(session, code) {
  const norm = code.toUpperCase()
  if (isSupabaseConfigured) {
    const [row] = (await rest(`orders?order_number=eq.${encodeURIComponent(norm)}&customer_id=eq.${session.user.id}&${ORDER_SELECT}`, { token: session.accessToken })) || []
    return row ? orderFromDb(row) : null
  }
  return (await listOrders(session)).find((o) => o.code === norm) || null
}

// ── Trocas e devoluções ────────────────────────────────────
export async function listReturns(session) {
  if (isSupabaseConfigured) {
    const rows = await rest(`return_requests?user_id=eq.${session.user.id}&select=*&order=created_at.desc`, { token: session.accessToken })
    return (rows || []).map(returnFromDb)
  }
  return [...load(session).returns].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** { orderCode, type, items: [{ name, size, desiredSize? }], reason, notes } → status "requested". */
export async function createReturn(session, request) {
  const record = { ...request, status: 'requested', createdAt: new Date().toISOString() }
  if (isSupabaseConfigured) {
    // 🔌 Um trigger/Edge Function pode notificar a equipe e gerar a etiqueta de postagem reversa.
    const [row] = await rest('return_requests', {
      method: 'POST',
      token: session.accessToken,
      prefer: 'return=representation',
      body: { user_id: session.user.id, order_number: request.orderCode, type: request.type, items: request.items, reason: request.reason, notes: request.notes, status: 'requested' },
    })
    return returnFromDb(row)
  }
  await wait(600)
  const created = { ...record, id: `RT-${String(Date.now()).slice(-4)}` }
  save(session, { returns: [created, ...load(session).returns] })
  return created
}

// ── Lista de desejos (slugs de produto) ────────────────────
export async function getWishlist(session) {
  if (isSupabaseConfigured) {
    const rows = await rest(`wishlist_items?user_id=eq.${session.user.id}&select=product_slug&order=created_at.desc`, { token: session.accessToken })
    return (rows || []).map((r) => r.product_slug)
  }
  return load(session).wishlist
}

export async function setWishlisted(session, slug, saved) {
  if (isSupabaseConfigured) {
    if (saved) {
      await rest('wishlist_items', { method: 'POST', token: session.accessToken, prefer: 'resolution=ignore-duplicates,return=minimal', body: { user_id: session.user.id, product_slug: slug } })
    } else {
      await rest(`wishlist_items?user_id=eq.${session.user.id}&product_slug=eq.${encodeURIComponent(slug)}`, { method: 'DELETE', token: session.accessToken })
    }
    return
  }
  const list = load(session).wishlist.filter((s) => s !== slug)
  save(session, { wishlist: saved ? [slug, ...list] : list })
}
