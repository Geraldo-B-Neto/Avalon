/**
 * /conta — Meus dados: nome, e-mail, CPF, telefone/WhatsApp e troca de senha.
 * 🔌 Supabase: tabela `profiles` (RLS por auth.uid()) + PUT /auth/v1/user para e-mail e senha.
 */
import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { isSupabaseConfigured } from '../../services/config'
import { isCpf, isEmail, maskCpf, maskPhone, onlyDigits } from '../../lib/validators'
import AccountLayout from '../../components/account/AccountLayout'
import BracketButton from '../../components/ui/BracketButton'

function Input({ id, label, error, hint, className = '', ...rest }) {
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined} {...rest} />
      {hint && !error && <span id={`${id}-hint`} className="field__hint">{hint}</span>}
      {error && <span id={`${id}-error`} className="field__error">{error}</span>}
    </div>
  )
}

function ProfileForm() {
  const { profile, user, saveProfile } = useAuth()
  const [v, setV] = useState(null)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | saving | saved | error

  useEffect(() => {
    if (profile && !v) {
      setV({ ...profile, email: user.email, cpf: maskCpf(profile.cpf || ''), phone: maskPhone(profile.phone || '') })
    }
  }, [profile, user, v])

  if (!v) return <p className="account__note" role="status">Carregando…</p>

  const set = (k, mask) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : mask ? mask(e.target.value) : e.target.value
    setV((p) => ({ ...p, [k]: value }))
    setStatus('idle')
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const found = {}
    if (v.name.trim().length < 2) found.name = 'Informe seu nome.'
    if (!isEmail(v.email)) found.email = 'Informe um e-mail válido.'
    if (v.cpf && !isCpf(v.cpf)) found.cpf = 'CPF inválido.'
    if (v.phone && onlyDigits(v.phone).length < 10) found.phone = 'Informe o telefone com DDD.'
    if (v.whatsappOptIn && !v.phone) found.phone = 'Informe o número para receber pelo WhatsApp.'
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) return e.currentTarget.querySelector(`[name="${first}"]`)?.focus()
    setStatus('saving')
    try {
      await saveProfile({ ...v, name: v.name.trim(), cpf: onlyDigits(v.cpf), phone: onlyDigits(v.phone) })
      setStatus('saved')
    } catch (err) {
      setErrors({ form: err.message })
      setStatus('error')
    }
  }

  return (
    <form className="account-form" onSubmit={onSubmit} noValidate aria-labelledby="profile-title" aria-busy={status === 'saving'}>
      <h2 id="profile-title" className="account__section-title">Dados pessoais</h2>
      <div className="account-form__grid">
        <Input id="name" label="Nome completo" autoComplete="name" value={v.name} onChange={set('name')} error={errors.name} className="field--full" />
        <Input
          id="email" label="E-mail" type="email" autoComplete="email" value={v.email} onChange={set('email')} error={errors.email} className="field--full"
          hint={isSupabaseConfigured ? 'Ao trocar o e-mail, enviaremos um link de confirmação.' : undefined}
        />
        <Input id="cpf" label="CPF" inputMode="numeric" placeholder="000.000.000-00" value={v.cpf} onChange={set('cpf', maskCpf)} error={errors.cpf} hint="Usado na nota fiscal e no envio." />
        <Input id="phone" label="Telefone / WhatsApp" type="tel" autoComplete="tel" placeholder="(00) 00000-0000" value={v.phone} onChange={set('phone', maskPhone)} error={errors.phone} />
      </div>
      <label className="check">
        <input type="checkbox" checked={v.whatsappOptIn} onChange={set('whatsappOptIn')} />
        <span>Quero receber atualizações de pedidos e avisos de drop pelo WhatsApp. Você pode cancelar quando quiser.</span>
      </label>
      <div className="account-form__foot">
        <BracketButton type="submit" disabled={status === 'saving'}>{status === 'saving' ? 'Salvando…' : 'Salvar dados'}</BracketButton>
        <p className="account__note" role="status">{status === 'saved' && 'Dados atualizados.'}</p>
      </div>
      {errors.form && <p className="field__error" role="alert">{errors.form}</p>}
    </form>
  )
}

function PasswordForm() {
  const { changePassword } = useAuth()
  const [v, setV] = useState({ current: '', next: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')

  const set = (k) => (e) => {
    setV((p) => ({ ...p, [k]: e.target.value }))
    setStatus('idle')
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const found = {}
    if (!v.current) found.current = 'Informe a senha atual.'
    if (v.next.length < 8) found.next = 'Use pelo menos 8 caracteres.'
    if (v.confirm !== v.next) found.confirm = 'As senhas não conferem.'
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) return e.currentTarget.querySelector(`[name="${first}"]`)?.focus()
    setStatus('saving')
    try {
      await changePassword({ current: v.current, next: v.next })
      setV({ current: '', next: '', confirm: '' })
      setStatus('saved')
    } catch (err) {
      setErrors({ current: err.message })
      setStatus('idle')
    }
  }

  return (
    <form className="account-form" onSubmit={onSubmit} noValidate aria-labelledby="password-title" aria-busy={status === 'saving'}>
      <h2 id="password-title" className="account__section-title">Senha</h2>
      <div className="account-form__grid">
        <Input id="current" label="Senha atual" type="password" autoComplete="current-password" value={v.current} onChange={set('current')} error={errors.current} className="field--full" />
        <Input id="next" label="Nova senha" type="password" autoComplete="new-password" value={v.next} onChange={set('next')} error={errors.next} />
        <Input id="confirm" label="Confirmar nova senha" type="password" autoComplete="new-password" value={v.confirm} onChange={set('confirm')} error={errors.confirm} />
      </div>
      <div className="account-form__foot">
        <BracketButton type="submit" disabled={status === 'saving'}>{status === 'saving' ? 'Salvando…' : 'Alterar senha'}</BracketButton>
        <p className="account__note" role="status">{status === 'saved' && 'Senha alterada.'}</p>
      </div>
    </form>
  )
}

export default function ProfilePage() {
  return (
    <AccountLayout title="Meus dados">
      <div className="account__stack">
        <ProfileForm />
        <PasswordForm />
        <p className="account__note">
          Seus dados são tratados conforme a LGPD. Para exportar ou excluir sua conta, fale com o encarregado em{' '}
          <a href="/politica-de-privacidade">Política de Privacidade</a>.
        </p>
      </div>
    </AccountLayout>
  )
}
