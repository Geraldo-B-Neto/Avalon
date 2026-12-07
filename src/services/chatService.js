/**
 * AVALON Assist — motor do Concierge (camada única: o componente só chama `askConcierge`).
 *
 * Hoje: motor local de intenções/palavras-chave, 100% offline, usando o mesmo catálogo
 * (Sanity → mocks) e os mesmos pedidos (Supabase → mocks) que o resto do site.
 *
 * 🔌 IA real: defina VITE_CHAT_API=true e implemente api/chat.js. O front envia
 *    { messages, userId } e espera o MESMO formato de resposta abaixo. Se a API falhar,
 *    caímos no motor local — o chat nunca fica mudo.
 *    No servidor, o contexto do modelo deve vir de:
 *      • Sanity  → catálogo (ALL_PRODUCTS_QUERY), drops, FAQ e políticas (siteSettings/legalPage);
 *      • Supabase → pedidos do usuário (orders/order_events, com o token dele) e track_order.
 *
 * Formato da resposta:
 *   { text: string, links?: [{ label, href, external? }], chips?: string[],
 *     products?: [{ slug, name, price, drop }], state?: object }
 * `state` guarda contexto curto entre mensagens (ex.: aguardando e-mail/CPF do rastreio).
 */
import { FIT_GUIDES, DROP_LIST } from '../data/products'
import { ORDER_STATUS } from '../lib/orderStatus'
import { isEmail, onlyDigits, isCpf } from '../lib/validators'
import { trackOrder } from './orders'
import { listOrders } from './account'

export const QUICK_CHIPS = ['Guia de medidas', 'Drops & Estoque', 'Rastrear pedido', 'Trocas e devoluções', 'Como funciona o pagamento']

export const WELCOME = {
  text: 'Olá. Sou o AVALON Assist. Posso ajudar com medidas e caimento, drops, seu pedido, trocas ou pagamento. Por onde começamos?',
  chips: QUICK_CHIPS,
}

const remoteEnabled = import.meta.env.VITE_CHAT_API === 'true'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/** Minúsculas, sem acento — para casar palavras-chave. */
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const has = (text, words) => words.some((w) => (w instanceof RegExp ? w.test(text) : text.includes(w)))

const HUMAN_CHIPS = ['Falar com uma pessoa']

// ── Intenções ──────────────────────────────────────────────
const INTENTS = [
  { name: 'human', words: ['humano', 'atendente', 'pessoa', 'whatsapp', 'falar com', 'contato', 'reclama', 'suporte'] },
  { name: 'returns', words: ['troca', 'trocar', 'devol', 'arrepend', 'defeito', 'reembols', 'estorno', 'cancelar'] },
  { name: 'payment', words: ['pagamento', 'pagar', 'paguei', 'pix', 'cartao', 'parcel', 'infinitepay', 'boleto', 'seguro', 'credito'] },
  { name: 'tracking', words: ['rastre', 'meu pedido', 'meus pedidos', 'cade', 'onde esta', 'status', 'chegou', 'codigo de rastreio', /\bavl-?\d+/] },
  { name: 'shipping', words: ['prazo', 'frete', 'entrega', 'envio', 'enviam', 'correios', 'sedex', 'pac', 'demora', 'chega em', 'dias'] },
  { name: 'size', words: ['tamanho', 'medida', 'veste', 'vestir', 'caimento', 'oversized', 'boxy', 'box', 'fit', 'forma', 'apertad', 'largo', 'altura', 'peso', /\d+\s?(kg|cm)/, /1[,.]\d{2}/] },
  { name: 'drops', words: ['drop', 'scorpion', 'kingdoms', 'estoque', 'disponivel', 'esgot', 'lancamento', 'novidade', 'reposicao', 'colecao'] },
  { name: 'products', words: ['camisa', 'camiseta', 'kit', 'peca', 'preco', 'quanto custa', 'valor', /\bcor(es)?\b/, 'preto', 'off-white', 'grafite'] },
  { name: 'greeting', words: [/^(oi|ola|opa|e ai|eai|hey|bom dia|boa tarde|boa noite)\b/] },
  { name: 'thanks', words: ['obrigad', 'valeu', 'show', 'perfeito', /\btop\b/] },
]

const detectIntent = (t) => INTENTS.find((i) => has(t, i.words))?.name || 'fallback'

// ── Respostas ──────────────────────────────────────────────
const productCard = (p) => ({ slug: p.slug, name: p.name, price: p.price, drop: p.drop ? `Drop ${p.drop.number} · ${p.drop.title}` : null, inStock: p.inStock })

/** Sugestão aproximada por altura (m) — o guia da peça é a referência final. */
function sizeByHeight(h) {
  if (!h) return null
  return h < 1.68 ? 'P' : h < 1.76 ? 'M' : h < 1.84 ? 'G' : 'GG'
}

function answerSize(t) {
  const heightMatch = t.match(/(1[,.]\d{2})\s?m?|(\b1\d{2})\s?cm/)
  const height = heightMatch ? Number((heightMatch[1] || `${heightMatch[2] / 100}`).replace(',', '.')) : null
  const wantsOversized = has(t, ['oversized', 'over'])
  const wantsBox = has(t, ['box'])
  const guides = FIT_GUIDES.filter((g) => (wantsOversized ? g.key === 'oversized' : wantsBox ? g.key === 'box' : g.key !== 'kit'))
  const fitLines = guides.map((g) => `• ${g.product} (${g.fit}): ${g.description}`).join('\n')
  const base = sizeByHeight(height)

  const text = base
    ? `Para ${height.toFixed(2).replace('.', ',')} m, o tamanho de referência é ${base}.\n${fitLines}\nSe prefere menos volume, desça um número. Para confirmar, compare a largura do peito da tabela com uma camiseta sua estendida.`
    : `Oversized e Boxy vestem maiores por proposta:\n${fitLines}\nMe diga sua altura (ex.: 1,78 m) que eu sugiro um tamanho.`

  return {
    text,
    links: [{ label: 'Guia de medidas completo', href: '/guia-de-medidas' }],
    chips: ['Drops & Estoque', 'Trocas e devoluções'],
  }
}

function answerDrops(t, products) {
  const drop = DROP_LIST.find((d) => t.includes(d.slug))
  const pool = drop ? products.filter((p) => p.drop?.slug === drop.slug) : products
  const inStock = pool.filter((p) => p.inStock)
  const soldOut = pool.length - inStock.length

  if (drop) {
    return {
      text: `Drop ${drop.number} · ${drop.title} — ${drop.tagline}. ${drop.description} ${inStock.length} ${inStock.length === 1 ? 'peça disponível' : 'peças disponíveis'}${soldOut ? `, ${soldOut} esgotada(s)` : ''}. Estoque limitado: quando acaba, não volta igual.`,
      products: inStock.slice(0, 3).map(productCard),
      links: [{ label: `Ver Drop ${drop.number}`, href: `/drops/${drop.slug}` }],
      chips: ['Guia de medidas'],
    }
  }
  const lines = DROP_LIST.map((d) => {
    const n = products.filter((p) => p.drop?.slug === d.slug && p.inStock).length
    return `• Drop ${d.number} · ${d.title} — ${d.tagline} (${n} ${n === 1 ? 'peça' : 'peças'} em estoque)`
  }).join('\n')
  return {
    text: `Trabalhamos em drops limitados, sem reposição garantida:\n${lines}`,
    links: [{ label: 'All Drops', href: '/drops' }, ...DROP_LIST.map((d) => ({ label: d.title, href: `/drops/${d.slug}` }))],
    chips: ['Scorpion', 'Kingdoms'],
  }
}

function answerProducts(t, products) {
  const words = t.split(/\W+/).filter((w) => w.length > 2)
  const scored = products
    .map((p) => {
      const hay = norm(`${p.name} ${p.fit} ${p.category} ${p.colors?.map((c) => c.name).join(' ')} ${p.drop?.title || ''}`)
      return { p, score: words.filter((w) => hay.includes(w)).length }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
  const seen = new Set()
  const picks = scored.map((x) => x.p).filter((p) => !seen.has(p.model) && seen.add(p.model)).slice(0, 3)
  if (!picks.length) return null
  return {
    text: 'Encontrei estas peças:',
    products: picks.map(productCard),
    links: [{ label: 'Ver catálogo completo', href: '/catalogo' }],
    chips: ['Guia de medidas'],
  }
}

const orderLine = (o) => `${o.code} — ${ORDER_STATUS[o.status]?.label || o.status}${o.trackingCode ? ` · rastreio ${o.trackingCode}` : ''}`

function findContact(raw) {
  const email = raw.match(/[^\s@]+@[^\s@]+\.[^\s@]+/)?.[0]
  if (email && isEmail(email)) return email
  const cpf = raw.match(/\d{3}\.?\d{3}\.?\d{3}-?\d{2}/)?.[0]
  return cpf && isCpf(cpf) ? onlyDigits(cpf) : null
}

async function answerTracking(raw, t, { session, state }) {
  const code = (t.match(/avl-?(\d+)/)?.[1] && `AVL-${t.match(/avl-?(\d+)/)[1]}`) || state?.code || null
  const contact = findContact(raw)

  // Logado: procura nos pedidos da conta primeiro (sem pedir e-mail/CPF)
  if (session) {
    const orders = await listOrders(session).catch(() => [])
    const mine = code ? orders.find((o) => o.code === code) : null
    if (mine) {
      return {
        text: `Pedido ${orderLine(mine)}.`,
        links: [{ label: 'Ver detalhes do pedido', href: `/conta/pedidos/${mine.code}` }],
        chips: ['Trocas e devoluções'],
      }
    }
    if (!code) {
      if (!orders.length) return { text: 'Não encontrei pedidos nesta conta. Se comprou como convidado, me mande o número do pedido (AVL-…) e o e-mail ou CPF da compra.' }
      return {
        text: `Seus pedidos mais recentes:\n${orders.slice(0, 3).map((o) => `• ${orderLine(o)}`).join('\n')}`,
        links: [{ label: 'Todos os pedidos', href: '/conta/pedidos' }],
      }
    }
  }

  if (!code) {
    return {
      text: 'Me envie o número do pedido (ex.: AVL-1001) e o e-mail ou CPF usado na compra — pode ser tudo na mesma mensagem.',
      state: { awaiting: 'tracking' },
      links: [{ label: 'Rastrear pela página', href: '/rastrear-pedido' }],
    }
  }
  if (!contact) {
    return { text: `Certo, pedido ${code}. Agora o e-mail ou CPF da compra, por favor.`, state: { awaiting: 'tracking', code } }
  }

  const order = await trackOrder({ code, contact }).catch(() => null)
  if (!order) {
    return {
      text: 'Não encontrei um pedido com esses dados. Confira o número e o e-mail/CPF, ou fale com a equipe.',
      chips: ['Rastrear pedido', ...HUMAN_CHIPS],
    }
  }
  return {
    text: `Pedido ${orderLine(order)}.${order.carrier ? ` Envio: ${order.carrier}.` : ''}`,
    links: [{ label: 'Ver linha do tempo', href: `/rastrear-pedido?pedido=${order.code}` }],
  }
}

function answerHuman(settings) {
  const wa = settings?.socials?.find((s) => s.network === 'whatsapp')
  const hours = settings?.serviceHours?.join(' · ')
  return {
    text: `Claro. Nossa equipe atende ${hours ? `${hours}` : 'em horário comercial'}. Escolha o canal:`,
    links: [
      { label: 'Formulário de contato', href: '/contato' },
      // 🔌 Sanity siteSettings.socials[whatsapp].url (ex.: https://wa.me/5534…?text=…)
      ...(wa?.url && wa.url !== '#' ? [{ label: 'WhatsApp', href: wa.url, external: true }] : [{ label: 'WhatsApp', href: '/contato' }]),
      ...(settings?.email ? [{ label: settings.email, href: `mailto:${settings.email}`, external: true }] : []),
    ],
  }
}

const STATIC = {
  returns: (ctx) => ({
    text: 'Você pode:\n• Desistir da compra em até 7 dias corridos após receber (reembolso integral).\n• Trocar tamanho ou modelo em até 30 dias, conforme estoque — a primeira troca tem frete grátis.\n• Em caso de defeito, avisar em até 90 dias.\nA peça deve estar sem uso, com tag e embalagem.',
    links: [
      ctx.session ? { label: 'Solicitar pela minha conta', href: '/conta/pedidos' } : { label: 'Entrar para solicitar', href: '/entrar?next=/conta/pedidos' },
      { label: 'Política completa', href: '/trocas-e-devolucoes' },
    ],
  }),
  payment: () => ({
    text: 'O pagamento acontece fora do site, no ambiente seguro da InfinitePay: ao finalizar a sacola, você revisa entrega e frete aqui e é redirecionado para pagar com Pix ou cartão de crédito. Não armazenamos dados de cartão. Pedidos “Aguardando pagamento InfinitePay” ficam reservados por 24 h.',
    links: [{ label: 'Ir para a sacola', href: '/checkout' }],
    chips: ['Prazos de entrega'],
  }),
  shipping: () => ({
    text: 'Postamos em até 3 dias úteis após o pagamento, saindo de Patrocínio — MG. Prazos estimados após a postagem:\n• Sudeste: PAC 3 a 8 dias · SEDEX 1 a 3 dias\n• Sul: PAC 5 a 8 · SEDEX 2 a 3\n• Norte, Nordeste e Centro-Oeste: PAC 8 a 12 · SEDEX 3 a 5\nO valor exato aparece no checkout ao informar o CEP.',
    chips: ['Rastrear pedido', 'Como funciona o pagamento'],
  }),
  greeting: () => WELCOME,
  thanks: () => ({ text: 'Por nada. Se precisar, é só chamar.', chips: QUICK_CHIPS.slice(0, 3) }),
  fallback: () => ({
    text: 'Ainda não sei responder isso com segurança. Posso ajudar com estes temas — ou te conecto com a equipe:',
    chips: [...QUICK_CHIPS, ...HUMAN_CHIPS],
  }),
}

async function localReply(raw, ctx) {
  const t = norm(raw)
  // Continuação do rastreio: o usuário só mandou o e-mail/CPF ou o código
  if (ctx.state?.awaiting === 'tracking' && (findContact(raw) || /avl-?\d+/.test(t))) return answerTracking(raw, t, ctx)

  const intent = detectIntent(t)
  switch (intent) {
    case 'human':
      return answerHuman(ctx.settings)
    case 'tracking':
      return answerTracking(raw, t, ctx)
    case 'size':
      return answerSize(t)
    case 'drops':
      return answerDrops(t, ctx.products)
    case 'products':
      return answerProducts(t, ctx.products) || STATIC.fallback()
    default:
      return STATIC[intent](ctx)
  }
}

/**
 * @param {string} message  texto do cliente
 * @param {object} ctx      { session, products, settings, history, state }
 */
export async function askConcierge(message, ctx) {
  if (remoteEnabled) {
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(ctx.session?.accessToken ? { Authorization: `Bearer ${ctx.session.accessToken}` } : {}) },
        body: JSON.stringify({
          messages: [...(ctx.history || []), { role: 'user', text: message }].slice(-12),
          userId: ctx.session?.user?.id || null,
        }),
      })
      if (res.ok) return await res.json()
    } catch (err) {
      console.warn('[concierge] /api/chat indisponível, usando motor local —', err.message)
    }
  }
  await wait(450 + Math.min(message.length * 8, 500)) // ritmo de digitação
  return localReply(message, ctx)
}
