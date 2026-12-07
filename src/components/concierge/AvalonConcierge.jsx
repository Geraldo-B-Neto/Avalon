/**
 * AVALON Assist — Concierge editorial (global, renderizado no App shell).
 * Gatilho fixo no canto inferior direito → painel compacto (folha em tela cheia no mobile).
 * Lógica de respostas: src/services/chatService.js (motor local hoje, /api/chat amanhã).
 * Conversa persistida na aba (sessionStorage); Esc fecha e devolve o foco ao gatilho.
 */
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useSite } from '../../context/SiteContext'
import { useRouter } from '../../router'
import { WELCOME, askConcierge } from '../../services/chatService'
import { formatPrice } from '../../lib/format'
import { CloseIcon, SendIcon } from '../ui/Icons'
import Media from '../ui/Media'

const STORE_KEY = 'avalon.concierge'
const HIDDEN_ON = ['checkout'] // no checkout o botão fixo competiria com o CTA de pagamento

let seq = 0
const msg = (role, data) => ({ id: `${Date.now()}-${seq++}`, role, ...data })
const initial = () => ({ messages: [msg('bot', WELCOME)], state: null })

function load() {
  try {
    return JSON.parse(sessionStorage.getItem(STORE_KEY)) || initial()
  } catch {
    return initial()
  }
}

function Message({ m, isLast, onChip, onNavigate }) {
  return (
    <li className={`concierge__msg concierge__msg--${m.role}`}>
      <p className="concierge__bubble">{m.text}</p>

      {m.products?.length > 0 && (
        <ul className="concierge__products">
          {m.products.map((p) => (
            <li key={p.slug}>
              <a href={`/produto/${p.slug}`} onClick={onNavigate}>
                {/* 📸 miniatura do produto (Sanity) quando houver foto */}
                <Media ratio="4 / 5" label="" alt="" className="concierge__thumb" />
                <span className="concierge__pname">{p.name}</span>
                <span className="concierge__pmeta">{p.inStock === false ? 'Esgotado' : formatPrice(p.price)}</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      {m.links?.length > 0 && (
        <ul className="concierge__links">
          {m.links.map((l) => (
            <li key={l.href + l.label}>
              <a href={l.href} {...(l.external ? { target: '_blank', rel: 'noreferrer' } : { onClick: onNavigate })}>
                {l.label} {l.external ? '↗' : '→'}
              </a>
            </li>
          ))}
        </ul>
      )}

      {isLast && m.chips?.length > 0 && (
        <div className="concierge__chips" role="group" aria-label="Sugestões">
          {m.chips.map((c) => (
            <button key={c} type="button" onClick={() => onChip(c)}>
              {c}
            </button>
          ))}
        </div>
      )}
    </li>
  )
}

export default function AvalonConcierge({ products }) {
  const { session } = useAuth()
  const settings = useSite()
  const { route } = useRouter()
  const [open, setOpen] = useState(false)
  const [conv, setConv] = useState(load)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const triggerRef = useRef(null)
  const inputRef = useRef(null)
  const listRef = useRef(null)
  const wasOpen = useRef(false)

  useEffect(() => {
    sessionStorage.setItem(STORE_KEY, JSON.stringify(conv))
  }, [conv])

  // Foco: entra no campo ao abrir, volta ao gatilho ao fechar
  useEffect(() => {
    if (open) inputRef.current?.focus()
    else if (wasOpen.current) triggerRef.current?.focus()
    wasOpen.current = open
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // Rola para a última mensagem
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [conv.messages.length, typing, open])

  const send = async (text) => {
    const clean = text.trim()
    if (!clean || typing) return
    setInput('')
    const userMsg = msg('user', { text: clean })
    setConv((c) => ({ ...c, messages: [...c.messages, userMsg] }))
    setTyping(true)
    try {
      const history = conv.messages.slice(-10).map((m) => ({ role: m.role === 'bot' ? 'assistant' : 'user', text: m.text }))
      const { state, ...reply } = await askConcierge(clean, { session, products, settings, history, state: conv.state })
      setConv((c) => ({ messages: [...c.messages, msg('bot', reply)], state: state || null }))
    } catch {
      setConv((c) => ({ ...c, messages: [...c.messages, msg('bot', { text: 'Tive um problema para responder agora. Tente de novo ou fale com a equipe.', chips: ['Falar com uma pessoa'] })] }))
    } finally {
      setTyping(false)
    }
  }

  const reset = () => {
    setConv(initial())
    inputRef.current?.focus()
  }

  // Links internos navegam pela SPA; no mobile o painel ocupa a tela, então fecha
  const onNavigate = () => window.matchMedia('(max-width: 699px)').matches && setOpen(false)

  if (HIDDEN_ON.includes(route.name) && !open) return null

  const last = conv.messages[conv.messages.length - 1]

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`concierge__trigger bracket-btn bracket-btn--sm ${open ? 'is-hidden' : ''}`}
        aria-expanded={open}
        aria-controls="concierge-panel"
        onClick={() => setOpen(true)}
      >
        <span className="concierge__pulse" aria-hidden="true" />
        AVALON Assist
      </button>

      <section
        id="concierge-panel"
        className={`concierge ${open ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="false"
        aria-labelledby="concierge-title"
        hidden={!open}
      >
        <header className="concierge__head">
          <div>
            <h2 id="concierge-title" className="concierge__title">AVALON Assist</h2>
            <p className="concierge__sub">Concierge · automático</p>
          </div>
          <div className="concierge__tools">
            <button type="button" onClick={reset} className="concierge__reset">Nova conversa</button>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fechar assistente" className="concierge__close">
              <CloseIcon width={18} height={18} />
            </button>
          </div>
        </header>

        <ol ref={listRef} className="concierge__log" role="log" aria-live="polite" aria-relevant="additions">
          {conv.messages.map((m) => (
            <Message key={m.id} m={m} isLast={m === last && !typing} onChip={send} onNavigate={onNavigate} />
          ))}
          {typing && (
            <li className="concierge__msg concierge__msg--bot">
              <p className="concierge__bubble concierge__typing">
                <span className="sr-only">Digitando…</span>
                <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
              </p>
            </li>
          )}
        </ol>

        <form
          className="concierge__form"
          onSubmit={(e) => {
            e.preventDefault()
            send(input)
          }}
        >
          <label htmlFor="concierge-input" className="sr-only">Escreva sua pergunta</label>
          <input
            id="concierge-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pergunte sobre tamanhos, drops, pedidos…"
            autoComplete="off"
            maxLength={400}
          />
          <button type="submit" aria-label="Enviar" disabled={!input.trim() || typing}>
            <SendIcon width={18} height={18} />
          </button>
        </form>
        <p className="concierge__foot">
          Prefere uma pessoa? <a href="/contato" onClick={onNavigate}>Fale com a equipe</a>
        </p>
      </section>
    </>
  )
}
