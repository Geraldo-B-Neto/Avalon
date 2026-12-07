/**
 * Cliente Supabase mínimo via REST (PostgREST), sem dependências.
 * Tabelas: supabase/schema.sql. Auth (GoTrue) em services/auth.js. Se precisar de Realtime, troque por @supabase/supabase-js.
 */
import { supabaseConfig, isSupabaseConfigured } from './config'

/**
 * `token`: access token do usuário logado (Supabase Auth) → as políticas RLS por auth.uid()
 * passam a valer. Sem token, a requisição usa a anon key (somente o que é público/insert anônimo).
 */
export async function rest(path, { method = 'GET', body, prefer, token } = {}) {
  if (!isSupabaseConfigured) return null
  const res = await fetch(`${supabaseConfig.url}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: supabaseConfig.anonKey,
      Authorization: `Bearer ${token || supabaseConfig.anonKey}`,
      'Content-Type': 'application/json',
      ...(prefer ? { Prefer: prefer } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) throw new Error(`Supabase ${res.status}`)
  return res.status === 204 ? null : res.json().catch(() => null)
}

/** 🔌 Tabela `carts`: espelha a sacola local (ids, cor, tamanho e quantidade — nunca preços). */
export function syncCart(cartId, items) {
  const payload = items.map(({ productId, color, size, quantity }) => ({ productId, color, size, quantity }))
  return rest('carts', {
    method: 'POST',
    prefer: 'resolution=merge-duplicates,return=minimal',
    body: { id: cartId, items: payload, updated_at: new Date().toISOString() },
  }).catch((err) => console.warn('[supabase] syncCart:', err.message))
}

/** 🔌 Tabela `leads`. */
export function saveLead(email, source = 'site') {
  return rest('leads', { method: 'POST', prefer: 'return=minimal', body: { email, source } })
}
