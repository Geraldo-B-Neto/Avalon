import { forwardRef, useState } from 'react'
import { RETURN_REASONS, RETURN_TYPES } from '../../lib/orderStatus'
import { CloseIcon } from '../ui/Icons'
import BracketButton from '../ui/BracketButton'
import { products } from '../../data/products'

const SIZES = ['P', 'M', 'G', 'GG']
// 🔌 Com Sanity, troque pela grade do produto vinda do catálogo (product.sizes).
const sizesFor = (item) => products.find((p) => p.slug === (item.slug || item.productId))?.sizes || SIZES

/**
 * Solicitação de troca/devolução em <dialog> nativo (foco, Esc e backdrop do navegador).
 * `types`: tipos ainda dentro do prazo (ver OrderDetailPage). `onSubmit` recebe o payload de
 * services/account.js#createReturn e deve lançar erro em caso de falha.
 */
const ReturnDialog = forwardRef(function ReturnDialog({ order, types, onSubmit }, ref) {
  const [picked, setPicked] = useState([])
  const [desired, setDesired] = useState({})
  const [type, setType] = useState(types[0]?.value || '')
  const [reason, setReason] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)

  const close = () => ref.current?.close()
  const key = (i) => `${i.productId}-${i.size}-${i.color}`
  const toggle = (k) => setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]))

  const submit = async (e) => {
    e.preventDefault()
    const found = {}
    if (!picked.length) found.items = 'Selecione ao menos uma peça.'
    if (!type) found.type = 'Escolha o tipo de solicitação.'
    if (!reason) found.reason = 'Escolha um motivo.'
    if (type === 'troca' && picked.some((k) => !desired[k])) found.items = 'Escolha o novo tamanho de cada peça.'
    setErrors(found)
    if (Object.keys(found).length) return
    setSending(true)
    try {
      await onSubmit({
        orderCode: order.code,
        type,
        reason,
        notes: notes.trim(),
        items: order.items
          .filter((i) => picked.includes(key(i)))
          .map((i) => ({ name: i.name, color: i.color, size: i.size, ...(type === 'troca' ? { desiredSize: desired[key(i)] } : {}) })),
      })
      setPicked([])
      setReason('')
      setNotes('')
      close()
    } catch {
      setErrors({ form: 'Não foi possível enviar agora. Tente novamente.' })
    } finally {
      setSending(false)
    }
  }

  return (
    <dialog ref={ref} className="sheet-dialog" aria-labelledby="return-title" onClick={(e) => e.target === e.currentTarget && close()}>
      <form className="sheet-dialog__inner" onSubmit={submit} noValidate>
        <div className="sheet-dialog__head">
          <h2 id="return-title" className="eyebrow">Troca ou devolução · {order.code}</h2>
          <button type="button" onClick={close} aria-label="Fechar">
            <CloseIcon />
          </button>
        </div>

        <fieldset className="sheet-dialog__block">
          <legend className="field__legend">Peças</legend>
          <ul className="return-items">
            {order.items.map((i) => {
              const k = key(i)
              const on = picked.includes(k)
              return (
                <li key={k} className={on ? 'is-active' : ''}>
                  <label className="check">
                    <input type="checkbox" checked={on} onChange={() => toggle(k)} />
                    <span>
                      {i.name} <small>{i.color} · {i.size}</small>
                    </span>
                  </label>
                  {on && type === 'troca' && (
                    <div className="field field--inline">
                      <label htmlFor={`size-${k}`}>Novo tamanho</label>
                      <select id={`size-${k}`} value={desired[k] || ''} onChange={(e) => setDesired((d) => ({ ...d, [k]: e.target.value }))}>
                        <option value="">—</option>
                        {sizesFor(i).filter((s) => s !== i.size).map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
          {errors.items && <p className="field__error">{errors.items}</p>}
        </fieldset>

        <div className="sheet-dialog__grid">
          <div className="field">
            <label htmlFor="rt-type">Tipo</label>
            <select id="rt-type" value={type} onChange={(e) => setType(e.target.value)} aria-invalid={errors.type ? true : undefined}>
              {types.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="rt-reason">Motivo</label>
            <select id="rt-reason" value={reason} onChange={(e) => setReason(e.target.value)} aria-invalid={errors.reason ? true : undefined}>
              <option value="">Selecione</option>
              {RETURN_REASONS.map((r) => <option key={r}>{r}</option>)}
            </select>
            {errors.reason && <span className="field__error">{errors.reason}</span>}
          </div>
          <div className="field field--full">
            <label htmlFor="rt-notes">
              Observações <span className="field__opt">(opcional)</span>
            </label>
            <textarea id="rt-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={600} />
          </div>
        </div>

        <p className="account__note">
          Após a análise enviamos o código de postagem por e-mail. A primeira troca de cada pedido tem frete de devolução grátis.
        </p>
        {errors.form && <p className="field__error" role="alert">{errors.form}</p>}
        <BracketButton type="submit" disabled={sending}>{sending ? 'Enviando…' : 'Enviar solicitação'}</BracketButton>
      </form>
    </dialog>
  )
})

/** Tipos de solicitação ainda dentro do prazo (CDC + política da loja). */
export function availableReturnTypes(order, now = Date.now()) {
  if (order.status !== 'delivered') return []
  const delivered = order.events?.find((e) => e.status === 'delivered')?.date
  if (!delivered) return []
  const days = (now - new Date(delivered).getTime()) / 86_400_000
  const limits = { arrependimento: 7, troca: 30, defeito: 90 }
  return RETURN_TYPES.filter((t) => days <= limits[t.value])
}

export default ReturnDialog
