/**
 * Pré-checkout — /checkout
 * Revisão da sacola + dados de contato + entrega (CEP → ViaCEP) + frete, e então
 * redirecionamento para o pagamento externo. 🔌 InfinitePay isolado em services/checkout.js.
 */
import { useEffect, useRef, useState } from 'react'
import { useBag } from '../context/BagContext'
import { useAuth } from '../context/AuthContext'
import { listAddresses } from '../services/account'
import { useRouter } from '../router'
import { pageSeo } from '../data/seo'
import SEOHead from '../seo/SEOHead'
import { formatPrice } from '../lib/format'
import { isCpf, isEmail, maskCep, maskCpf, maskPhone, onlyDigits } from '../lib/validators'
import { lookupCep, quoteShipping } from '../services/shipping'
import { createCheckout } from '../services/checkout'
import OrderSummary from '../components/checkout/OrderSummary'
import BracketButton from '../components/ui/BracketButton'

const EMPTY = {
  email: '', name: '', cpf: '', phone: '',
  cep: '', street: '', number: '', complement: '', district: '', city: '', state: '',
  accept: false,
}

function validate(v, shippingId) {
  const e = {}
  if (!isEmail(v.email)) e.email = 'Informe um e-mail válido.'
  if (v.name.trim().split(/\s+/).length < 2) e.name = 'Informe nome e sobrenome.'
  if (!isCpf(v.cpf)) e.cpf = 'CPF inválido.'
  if (onlyDigits(v.phone).length < 10) e.phone = 'Informe um telefone com DDD.'
  if (onlyDigits(v.cep).length !== 8) e.cep = 'CEP inválido.'
  if (!v.street.trim()) e.street = 'Informe a rua.'
  if (!v.number.trim()) e.number = 'Informe o número.'
  if (!v.district.trim()) e.district = 'Informe o bairro.'
  if (!v.city.trim()) e.city = 'Informe a cidade.'
  if (!/^[A-Za-z]{2}$/.test(v.state.trim())) e.state = 'UF'
  if (!shippingId) e.shipping = 'Escolha uma opção de frete.'
  if (!v.accept) e.accept = 'É preciso aceitar os termos para continuar.'
  return e
}

export default function CheckoutPage() {
  const { cartId, items, subtotal } = useBag()
  const { user, session, profile } = useAuth()
  const [addresses, setAddresses] = useState([])
  const [addressId, setAddressId] = useState(null)
  const prefilled = useRef(false)
  const { navigate } = useRouter()
  const [v, setV] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [cepState, setCepState] = useState('idle') // idle | loading | done | error
  const [options, setOptions] = useState([])
  const [shippingId, setShippingId] = useState(null)
  const [status, setStatus] = useState('idle') // idle | sending | error
  const lastCep = useRef('')

  const shipping = options.find((o) => o.id === shippingId) || null

  const set = (field, mask) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : mask ? mask(e.target.value) : e.target.value
    setV((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  // Logado: preenche contato pelo perfil e sugere o endereço principal (campos seguem editáveis)
  useEffect(() => {
    if (!session || !profile || prefilled.current) return
    prefilled.current = true
    setV((p) => ({
      ...p,
      email: p.email || session.user.email,
      name: p.name || profile.name || '',
      cpf: p.cpf || maskCpf(profile.cpf || ''),
      phone: p.phone || maskPhone(profile.phone || ''),
    }))
    listAddresses(session)
      .then((list) => {
        setAddresses(list)
        const main = list.find((a) => a.isDefault) || list[0]
        if (main) applyAddress(main)
      })
      .catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, profile])

  function applyAddress(a) {
    setAddressId(a.id)
    setV((p) => ({ ...p, cep: maskCep(a.cep), street: a.street, number: a.number, complement: a.complement || '', district: a.district, city: a.city, state: a.state }))
  }

  // CEP completo → endereço (ViaCEP) + cotação de frete
  useEffect(() => {
    const cep = onlyDigits(v.cep)
    if (cep.length !== 8 || cep === lastCep.current) return
    lastCep.current = cep
    setCepState('loading')
    setShippingId(null)
    lookupCep(cep)
      .then((addr) => {
        setV((prev) => ({ ...prev, ...Object.fromEntries(Object.entries(addr).filter(([, val]) => val)) }))
        setCepState('done')
      })
      .catch(() => setCepState('error'))
    quoteShipping(cep, items).then((opts) => {
      setOptions(opts)
      setShippingId(opts[0]?.id ?? null)
    })
  }, [v.cep, items])

  if (!items.length && status !== 'sending') {
    return (
      <>
        <SEOHead {...pageSeo.checkout} noindex />
        <section className="container page-head page-head--center">
          <p className="eyebrow">Checkout</p>
          <h1 className="page-title page-title--md">Sua sacola está vazia</h1>
          <p className="page-intro">Escolha suas peças no catálogo para finalizar a compra.</p>
          <BracketButton href="/catalogo">Ver catálogo</BracketButton>
        </section>
      </>
    )
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const found = validate(v, shippingId)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      e.currentTarget.querySelector(`[name="${first}"]`)?.focus()
      return
    }
    setStatus('sending')
    try {
      const { accept, email, name, cpf, phone, ...address } = v
      const result = await createCheckout({
        cartId,
        userId: user?.id || null,
        accessToken: session?.accessToken || null,
        items,
        subtotal,
        shipping,
        customer: { email: email.trim(), name: name.trim(), cpf: onlyDigits(cpf), phone: onlyDigits(phone) },
        address: { ...address, cep: onlyDigits(address.cep), state: address.state.toUpperCase() },
      })
      if (result.redirect) navigate(result.redirect) // mock; no fluxo real o navegador já saiu para a InfinitePay
    } catch (err) {
      console.warn('[checkout]', err.message)
      setStatus('error')
    }
  }

  const field = (name, { label, mask, className = '', optional, ...rest } = {}) => (
    <div className={`field ${className}`}>
      <label htmlFor={`co-${name}`}>
        {label} {optional && <span className="field__opt">(opcional)</span>}
      </label>
      <input
        id={`co-${name}`}
        name={name}
        value={v[name]}
        onChange={set(name, mask)}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `co-${name}-error` : undefined}
        {...rest}
      />
      {errors[name] && (
        <span id={`co-${name}-error`} className="field__error">
          {errors[name]}
        </span>
      )}
    </div>
  )

  return (
    <>
      <SEOHead {...pageSeo.checkout} noindex />
      <section className="container page-head checkout-head">
        <p className="eyebrow">Checkout</p>
        <h1 className="page-title page-title--md">Finalizar compra</h1>
        <ol className="checkout-steps" aria-label="Etapas">
          <li aria-current="step">01 Revisão e entrega</li>
          <li>02 Pagamento · InfinitePay</li>
          <li>03 Confirmação</li>
        </ol>
      </section>

      {!user && (
        <p className="container checkout__guest">
          Já tem conta? <a href="/entrar?next=/checkout">Entrar</a> — ou continue como convidado.
        </p>
      )}

      <form className="container checkout" onSubmit={onSubmit} noValidate aria-busy={status === 'sending'}>
        <div className="checkout__form">
          <fieldset className="checkout__block">
            <legend className="eyebrow">Contato</legend>
            <div className="checkout__grid">
              {field('email', { label: 'E-mail', type: 'email', autoComplete: 'email', className: 'field--full' })}
              {field('name', { label: 'Nome completo', autoComplete: 'name', className: 'field--full' })}
              {field('cpf', { label: 'CPF', mask: maskCpf, inputMode: 'numeric', placeholder: '000.000.000-00' })}
              {field('phone', { label: 'Telefone', mask: maskPhone, type: 'tel', autoComplete: 'tel', placeholder: '(00) 00000-0000' })}
            </div>
            <p className="checkout__note">O CPF é usado para a nota fiscal e para o envio, conforme nossa <a href="/politica-de-privacidade">Política de Privacidade</a>.</p>
          </fieldset>

          <fieldset className="checkout__block">
            <legend className="eyebrow">Entrega</legend>
            {addresses.length > 0 && (
              <div className="saved-addresses" role="radiogroup" aria-label="Endereços salvos">
                {addresses.map((a) => (
                  <label key={a.id} className={`ship-option ${a.id === addressId ? 'is-active' : ''}`}>
                    <input type="radio" name="savedAddress" checked={a.id === addressId} onChange={() => applyAddress(a)} />
                    <span className="ship-option__label">{a.label}</span>
                    <span className="ship-option__days">{a.street}, {a.number} · {a.city}/{a.state}</span>
                  </label>
                ))}
                <a href="/conta/enderecos" className="saved-addresses__manage">Gerenciar endereços</a>
              </div>
            )}
            <div className="checkout__grid">
              {field('cep', { label: 'CEP', mask: maskCep, inputMode: 'numeric', autoComplete: 'postal-code', placeholder: '00000-000' })}
              <p className="checkout__cep" aria-live="polite">
                {cepState === 'loading' && 'Buscando endereço…'}
                {cepState === 'error' && 'Não encontramos o CEP. Preencha o endereço manualmente.'}
              </p>
              {field('street', { label: 'Rua', autoComplete: 'address-line1', className: 'field--full' })}
              {field('number', { label: 'Número', inputMode: 'numeric' })}
              {field('complement', { label: 'Complemento', optional: true, autoComplete: 'address-line2' })}
              {field('district', { label: 'Bairro' })}
              {field('city', { label: 'Cidade', autoComplete: 'address-level2' })}
              {field('state', { label: 'UF', maxLength: 2, autoComplete: 'address-level1', className: 'field--uf' })}
            </div>
          </fieldset>

          <fieldset className="checkout__block" aria-describedby={errors.shipping ? 'shipping-error' : undefined}>
            <legend className="eyebrow">Frete</legend>
            {options.length === 0 ? (
              <p className="checkout__note">Informe o CEP para calcular o frete.</p>
            ) : (
              <div className="ship-options">
                {options.map((o) => (
                  <label key={o.id} className={`ship-option ${o.id === shippingId ? 'is-active' : ''}`}>
                    <input type="radio" name="shipping" value={o.id} checked={o.id === shippingId} onChange={() => setShippingId(o.id)} />
                    <span className="ship-option__label">{o.label}</span>
                    <span className="ship-option__days">{o.days} dias úteis após a postagem</span>
                    <span className="ship-option__price">{formatPrice(o.price)}</span>
                  </label>
                ))}
              </div>
            )}
            {errors.shipping && <p id="shipping-error" className="field__error">{errors.shipping}</p>}
          </fieldset>
        </div>

        <aside className="checkout__aside">
          <OrderSummary items={items} subtotal={subtotal} shipping={shipping}>
            <label className="checkout__accept">
              <input type="checkbox" name="accept" checked={v.accept} onChange={set('accept')} aria-invalid={errors.accept ? true : undefined} />
              <span>
                Li e aceito os <a href="/termos-de-servico" target="_blank" rel="noreferrer">Termos de Serviço</a> e a{' '}
                <a href="/politica-de-privacidade" target="_blank" rel="noreferrer">Política de Privacidade</a>.
              </span>
            </label>
            {errors.accept && <p className="field__error">{errors.accept}</p>}

            <BracketButton type="submit" className="checkout__pay" disabled={status === 'sending'}>
              {status === 'sending' ? 'Redirecionando…' : 'Ir para pagamento'}
            </BracketButton>
            <p className="checkout__note">
              Você será direcionado ao ambiente seguro da InfinitePay para pagar com Pix ou cartão. Não armazenamos dados de cartão.
            </p>
            {status === 'error' && (
              <p className="field__error" role="alert">
                Não foi possível iniciar o pagamento. Tente novamente em instantes.
              </p>
            )}
          </OrderSummary>
        </aside>
      </form>
    </>
  )
}
