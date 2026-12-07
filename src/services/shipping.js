/**
 * Frete e endereço.
 * - lookupCep: consulta pública ViaCEP (preenche rua/bairro/cidade/UF).
 * - quoteShipping: MOCK por região do CEP. 🔌 Substituir por uma função serverless
 *   (ex.: api/shipping.js) integrada a Correios / Melhor Envio — o token nunca vai no front.
 */
import { onlyDigits } from '../lib/validators'

export async function lookupCep(cep) {
  const digits = onlyDigits(cep)
  if (digits.length !== 8) throw new Error('CEP inválido')
  const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`)
  if (!res.ok) throw new Error('Falha na consulta do CEP')
  const data = await res.json()
  if (data.erro) throw new Error('CEP não encontrado')
  return { street: data.logradouro, district: data.bairro, city: data.localidade, state: data.uf }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

export async function quoteShipping(cep, items) {
  await wait(500)
  const region = Number(onlyDigits(cep)[0] ?? 9)
  const near = region === 3 // MG (origem)
  const far = region >= 6 // N/NE/CO
  const qty = items.reduce((n, i) => n + i.quantity, 0)
  const extra = Math.max(0, qty - 1) * 2
  return [
    { id: 'pac', label: 'PAC', price: (near ? 18 : far ? 34 : 24) + extra, days: near ? '3 a 5' : far ? '8 a 12' : '5 a 8' },
    { id: 'sedex', label: 'SEDEX', price: (near ? 28 : far ? 58 : 39) + extra, days: near ? '1 a 2' : far ? '3 a 5' : '2 a 3' },
  ]
}
