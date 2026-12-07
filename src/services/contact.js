/**
 * Envio do formulário de contato.
 *
 * 🔌 Supabase: com VITE_SUPABASE_URL/ANON_KEY definidos, grava em `contact_messages`
 *    (supabase/schema.sql — RLS permite apenas INSERT para anon).
 * 🧪 Mock (sem Supabase): simula latência e guarda no localStorage.
 *    Para testar o estado de erro, use um e-mail terminado em "@erro.test".
 */
import { isSupabaseConfigured } from './config'
import { rest } from './supabase'

const MOCK_KEY = 'avalon.contact.mock'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

export function validateContact(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Informe seu nome.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Informe um e-mail válido.'
  if (!values.subject) errors.subject = 'Escolha um assunto.'
  if (values.message.trim().length < 10) errors.message = 'Escreva pelo menos 10 caracteres.'
  return errors
}

export async function submitContactMessage(values) {
  const row = {
    name: values.name.trim(),
    email: values.email.trim().toLowerCase(),
    subject: values.subject,
    order_number: values.orderNumber.trim() || null,
    message: values.message.trim(),
    source: 'site/contato',
  }

  if (isSupabaseConfigured) {
    await rest('contact_messages', { method: 'POST', prefer: 'return=minimal', body: row })
    return { ok: true }
  }

  // ── Mock funcional ──
  await wait(900)
  if (row.email.endsWith('@erro.test')) throw new Error('Falha simulada no envio')
  const saved = JSON.parse(localStorage.getItem(MOCK_KEY) || '[]')
  saved.push({ ...row, created_at: new Date().toISOString() })
  localStorage.setItem(MOCK_KEY, JSON.stringify(saved))
  return { ok: true }
}
