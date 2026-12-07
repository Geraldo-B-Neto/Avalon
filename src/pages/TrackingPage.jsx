/**
 * Rastreamento — /rastrear-pedido(?pedido=AVL-000000)
 * 🔌 Supabase: services/orders.js → RPC track_order (código + e-mail ou CPF).
 */
import { useState } from 'react'
import { useRouter } from '../router'
import { pageSeo } from '../data/seo'
import { isSupabaseConfigured } from '../services/config'
import { trackOrder } from '../services/orders'
import { onlyDigits, isEmail } from '../lib/validators'
import SEOHead from '../seo/SEOHead'
import BracketButton from '../components/ui/BracketButton'
import OrderTimeline, { TrackingCode } from '../components/orders/OrderTimeline'
import { ORDER_STATUS } from '../lib/orderStatus'

export default function TrackingPage() {
  const { query } = useRouter()
  const [code, setCode] = useState(query.get('pedido') || '')
  const [contact, setContact] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | found | notfound | error | invalid
  const [order, setOrder] = useState(null)

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!code.trim() || !(isEmail(contact) || onlyDigits(contact).length === 11)) {
      setStatus('invalid')
      return
    }
    setStatus('loading')
    try {
      const result = await trackOrder({ code, contact })
      setOrder(result)
      setStatus(result ? 'found' : 'notfound')
    } catch (err) {
      console.warn('[rastreio]', err.message)
      setStatus('error')
    }
  }

  return (
    <>
      <SEOHead {...pageSeo.tracking} noindex />
      <section className="container page-head">
        <p className="eyebrow">Rastrear pedido</p>
        <h1 className="page-title page-title--md">Onde está meu pedido?</h1>
        <p className="page-intro">Informe o número do pedido e o e-mail ou CPF usado na compra.</p>
      </section>

      <div className="container tracking">
        <form className="tracking__form" onSubmit={onSubmit} noValidate aria-busy={status === 'loading'}>
          <div className="field">
            <label htmlFor="tr-code">Número do pedido</label>
            <input id="tr-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="AVL-000000" autoComplete="off" />
          </div>
          <div className="field">
            <label htmlFor="tr-contact">E-mail ou CPF</label>
            <input id="tr-contact" value={contact} onChange={(e) => setContact(e.target.value)} autoComplete="email" />
          </div>
          <BracketButton type="submit" disabled={status === 'loading'}>
            {status === 'loading' ? 'Consultando…' : 'Consultar'}
          </BracketButton>
          <div aria-live="polite" className="tracking__msg">
            {status === 'invalid' && <p className="field__error">Preencha o número do pedido e um e-mail ou CPF válido.</p>}
            {status === 'notfound' && <p className="field__error">Não encontramos um pedido com esses dados. Confira e tente novamente.</p>}
            {status === 'error' && <p className="field__error">Não foi possível consultar agora. Tente novamente em instantes.</p>}
          </div>
          {!isSupabaseConfigured && (
            <p className="checkout__note">Modo demonstração: use AVL-1001 e demo@avalon.com.br (ou o CPF 529.982.247-25).</p>
          )}
        </form>

        {status === 'found' && order && (
          <section className="tracking__result" aria-labelledby="tr-result-title">
            <div className="tracking__head">
              <p className="eyebrow">Pedido</p>
              <h2 id="tr-result-title" className="tracking__code">{order.code}</h2>
              <p className="tracking__status">{ORDER_STATUS[order.status]?.label || order.status}</p>
            </div>
            <dl className="buy__info">
              <div>
                <dt>Envio</dt>
                <dd>{order.carrier}</dd>
              </div>
              <div>
                <dt>Rastreio</dt>
                <dd>
                  <TrackingCode code={order.trackingCode} />
                </dd>
              </div>
              <div>
                <dt>Itens</dt>
                <dd>{order.items.map((i) => `${i.quantity}× ${i.name}${i.size ? ` (${i.size})` : ''}`).join(', ')}</dd>
              </div>
            </dl>
            <OrderTimeline order={order} />
          </section>
        )}
      </div>
    </>
  )
}
