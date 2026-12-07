import { useState } from 'react'
import { submitContactMessage, validateContact } from '../../services/contact'
import BracketButton from '../ui/BracketButton'

const EMPTY = { name: '', email: '', subject: '', orderNumber: '', message: '', website: '' }

/**
 * Formulário de contato com estados: idle → sending → success | error.
 * 🔌 Supabase: services/contact.js grava em `contact_messages` (mock funcional sem env).
 */
export default function ContactForm({ subjects }) {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }))
  }

  const subject = subjects.find((s) => s.value === values.subject)

  const onSubmit = async (e) => {
    e.preventDefault()
    if (values.website) return // honeypot anti-spam: humanos não veem este campo
    const found = validateContact(values)
    setErrors(found)
    if (Object.keys(found).length) {
      e.currentTarget.querySelector(`[name="${Object.keys(found)[0]}"]`)?.focus()
      return
    }
    setStatus('sending')
    try {
      await submitContactMessage(values)
      setStatus('success')
      setValues(EMPTY)
    } catch (err) {
      console.warn('[contato]', err.message)
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="form-done" role="status">
        <p className="eyebrow">Mensagem enviada</p>
        <p className="form-done__title">Recebemos sua mensagem.</p>
        <p className="form-done__text">Respondemos em até 1 dia útil no e-mail informado.</p>
        <BracketButton size="sm" onClick={() => setStatus('idle')}>
          Enviar outra mensagem
        </BracketButton>
      </div>
    )
  }

  const field = (name) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    onChange: set(name),
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
  })
  const Error = ({ name }) =>
    errors[name] ? (
      <span id={`contact-${name}-error`} className="field__error">
        {errors[name]}
      </span>
    ) : null

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate aria-busy={status === 'sending'}>
      <div className="field">
        <label htmlFor="contact-name">Nome</label>
        <input type="text" autoComplete="name" {...field('name')} />
        <Error name="name" />
      </div>
      <div className="field">
        <label htmlFor="contact-email">E-mail</label>
        <input type="email" autoComplete="email" {...field('email')} />
        <Error name="email" />
      </div>
      <div className="field">
        <label htmlFor="contact-subject">Assunto</label>
        <select {...field('subject')}>
          <option value="" disabled>
            Selecione o motivo
          </option>
          {subjects.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <Error name="subject" />
      </div>
      <div className="field">
        <label htmlFor="contact-orderNumber">
          Número do pedido <span className="field__opt">{subject?.needsOrder ? '(recomendado)' : '(opcional)'}</span>
        </label>
        <input type="text" inputMode="text" placeholder="Ex.: AVL-0001" {...field('orderNumber')} />
      </div>
      <div className="field field--full">
        <label htmlFor="contact-message">Mensagem</label>
        <textarea rows={6} {...field('message')} />
        <Error name="message" />
      </div>

      {/* Honeypot: escondido de humanos, bots costumam preencher */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} />
      </div>

      <div className="contact-form__foot field--full">
        <BracketButton type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'Enviando…' : 'Enviar mensagem'}
        </BracketButton>
        {status === 'error' && (
          <p className="contact-form__error" role="alert">
            Não foi possível enviar agora. Tente novamente ou escreva para o nosso e-mail.
          </p>
        )}
      </div>
    </form>
  )
}
