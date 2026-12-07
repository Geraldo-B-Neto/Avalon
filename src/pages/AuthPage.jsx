/**
 * Acesso — /entrar · /entrar?modo=criar · /recuperar-senha
 * Abas: Entrar / Criar conta / Recuperar senha. `?next=/caminho` devolve o cliente para onde estava.
 * 🔌 Supabase Auth em services/auth.js. O link do e-mail de recuperação do Supabase volta para
 *    /recuperar-senha#access_token=…&type=recovery → formulário de nova senha.
 */
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from '../router'
import { safeNext, useAuth } from '../context/AuthContext'
import { isSupabaseConfigured } from '../services/config'
import { completePasswordReset, requestPasswordReset } from '../services/auth'
import { isEmail } from '../lib/validators'
import { pageSeo } from '../data/seo'
import SEOHead from '../seo/SEOHead'
import BracketButton from '../components/ui/BracketButton'

const MIN_PASSWORD = 8

const TABS = [
  { mode: 'login', label: 'Entrar', path: '/entrar' },
  { mode: 'signup', label: 'Criar conta', path: '/entrar?modo=criar' },
  { mode: 'recover', label: 'Recuperar senha', path: '/recuperar-senha' },
]

function Field({ id, label, error, ...rest }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} {...rest} />
      {error && <span id={`${id}-error`} className="field__error">{error}</span>}
    </div>
  )
}

export default function AuthPage({ initialMode = 'login' }) {
  const { query, hash, navigate } = useRouter()
  const { user, signIn, signUp, signInDemo } = useAuth()
  const mode = initialMode === 'recover' ? 'recover' : query.get('modo') === 'criar' ? 'signup' : 'login'
  const next = safeNext(query.get('next'))
  const recoveryToken = useMemo(() => {
    const p = new URLSearchParams(hash.slice(1))
    return p.get('type') === 'recovery' ? p.get('access_token') : null
  }, [hash])

  const [v, setV] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent | confirm-email | reset-done
  const [formError, setFormError] = useState('')

  // Já logado (ou acabou de entrar) → volta para onde estava
  useEffect(() => {
    if (user && !recoveryToken) navigate(next, { replace: true })
  }, [user, next, recoveryToken, navigate])

  useEffect(() => {
    setErrors({})
    setFormError('')
    setStatus('idle')
  }, [mode])

  const set = (k) => (e) => {
    setV((p) => ({ ...p, [k]: e.target.value }))
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }))
  }

  const withNext = (path) => (query.get('next') ? `${path}${path.includes('?') ? '&' : '?'}next=${encodeURIComponent(next)}` : path)

  const run = async (e, checks, action) => {
    e.preventDefault()
    const found = Object.fromEntries(checks.filter(([, bad]) => bad).map(([k, , msg]) => [k, msg]))
    setErrors(found)
    setFormError('')
    const first = Object.keys(found)[0]
    if (first) return e.currentTarget.querySelector(`[name="${first}"]`)?.focus()
    setStatus('sending')
    try {
      await action()
    } catch (err) {
      setFormError(err.message || 'Não foi possível concluir agora.')
      setStatus('idle')
    }
  }

  const onLogin = (e) =>
    run(e, [
      ['email', !isEmail(v.email), 'Informe um e-mail válido.'],
      ['password', !v.password, 'Informe sua senha.'],
    ], () => signIn({ email: v.email, password: v.password }))

  const onSignup = (e) =>
    run(e, [
      ['name', v.name.trim().length < 2, 'Informe seu nome.'],
      ['email', !isEmail(v.email), 'Informe um e-mail válido.'],
      ['password', v.password.length < MIN_PASSWORD, `Use pelo menos ${MIN_PASSWORD} caracteres.`],
      ['confirm', v.confirm !== v.password, 'As senhas não conferem.'],
    ], async () => {
      const session = await signUp({ name: v.name, email: v.email, password: v.password })
      if (!session) setStatus('confirm-email') // Supabase com confirmação de e-mail ativa
    })

  const onRecover = (e) =>
    run(e, [['email', !isEmail(v.email), 'Informe um e-mail válido.']], async () => {
      await requestPasswordReset(v.email)
      setStatus('sent')
    })

  const onReset = (e) =>
    run(e, [
      ['password', v.password.length < MIN_PASSWORD, `Use pelo menos ${MIN_PASSWORD} caracteres.`],
      ['confirm', v.confirm !== v.password, 'As senhas não conferem.'],
    ], async () => {
      await completePasswordReset(recoveryToken, v.password)
      setStatus('reset-done')
      navigate('/recuperar-senha', { replace: true, scroll: false }) // limpa o token da URL
    })

  const busy = status === 'sending'
  const title = recoveryToken ? 'Nova senha' : TABS.find((t) => t.mode === mode).label

  return (
    <>
      <SEOHead {...pageSeo.login} title={title} noindex />
      <div className="container auth">
        <section className="auth__intro">
          <p className="eyebrow">Conta AVALON</p>
          <h1 className="page-title page-title--md">{mode === 'signup' ? 'Junte-se ao clã' : 'Sua conta'}</h1>
          <ul className="auth__perks">
            <li>Acompanhe pedidos e rastreio em um só lugar</li>
            <li>Solicite trocas e devoluções sem e-mail</li>
            <li>Salve peças e endereços para os próximos drops</li>
          </ul>
          {next.startsWith('/checkout') && (
            <p className="auth__guest">
              Prefere não criar conta agora? <a href="/checkout">Continuar como convidado →</a>
            </p>
          )}
        </section>

        <section className="auth__panel" aria-labelledby="auth-title">
          {!recoveryToken && (
            <nav className="auth__tabs" aria-label="Opções de acesso">
              {TABS.map((t) => (
                <a key={t.mode} href={withNext(t.path)} aria-current={t.mode === mode ? 'page' : undefined}>
                  {t.label}
                </a>
              ))}
            </nav>
          )}
          <h2 id="auth-title" className="sr-only">{title}</h2>

          {recoveryToken ? (
            status === 'reset-done' ? null : (
              <form className="auth__form" onSubmit={onReset} noValidate aria-busy={busy}>
                <p className="auth__lead">Escolha uma nova senha para sua conta.</p>
                <Field id="password" label="Nova senha" type="password" autoComplete="new-password" value={v.password} onChange={set('password')} error={errors.password} />
                <Field id="confirm" label="Confirmar senha" type="password" autoComplete="new-password" value={v.confirm} onChange={set('confirm')} error={errors.confirm} />
                <BracketButton type="submit" disabled={busy}>{busy ? 'Salvando…' : 'Salvar nova senha'}</BracketButton>
              </form>
            )
          ) : mode === 'login' ? (
            <form className="auth__form" onSubmit={onLogin} noValidate aria-busy={busy}>
              <Field id="email" label="E-mail" type="email" autoComplete="email" value={v.email} onChange={set('email')} error={errors.email} />
              <Field id="password" label="Senha" type="password" autoComplete="current-password" value={v.password} onChange={set('password')} error={errors.password} />
              <a className="auth__forgot" href={withNext('/recuperar-senha')}>Esqueci minha senha</a>
              <BracketButton type="submit" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</BracketButton>
            </form>
          ) : mode === 'signup' ? (
            status === 'confirm-email' ? (
              <p className="auth__lead" role="status">
                Conta criada. Enviamos um link de confirmação para <strong>{v.email}</strong> — confirme para entrar.
              </p>
            ) : (
              <form className="auth__form" onSubmit={onSignup} noValidate aria-busy={busy}>
                <Field id="name" label="Nome" autoComplete="name" value={v.name} onChange={set('name')} error={errors.name} />
                <Field id="email" label="E-mail" type="email" autoComplete="email" value={v.email} onChange={set('email')} error={errors.email} />
                <Field id="password" label="Senha" type="password" autoComplete="new-password" value={v.password} onChange={set('password')} error={errors.password} />
                <Field id="confirm" label="Confirmar senha" type="password" autoComplete="new-password" value={v.confirm} onChange={set('confirm')} error={errors.confirm} />
                <p className="auth__legal">
                  Ao criar a conta você concorda com os <a href="/termos-de-servico">Termos de Serviço</a> e a{' '}
                  <a href="/politica-de-privacidade">Política de Privacidade</a>.
                </p>
                <BracketButton type="submit" disabled={busy}>{busy ? 'Criando…' : 'Criar conta'}</BracketButton>
              </form>
            )
          ) : status === 'sent' ? (
            <p className="auth__lead" role="status">
              Se houver uma conta com <strong>{v.email}</strong>, você receberá um link para criar uma nova senha em alguns minutos.
            </p>
          ) : (
            <form className="auth__form" onSubmit={onRecover} noValidate aria-busy={busy}>
              <p className="auth__lead">Informe o e-mail da conta. Enviaremos um link para você criar uma nova senha.</p>
              <Field id="email" label="E-mail" type="email" autoComplete="email" value={v.email} onChange={set('email')} error={errors.email} />
              <BracketButton type="submit" disabled={busy}>{busy ? 'Enviando…' : 'Enviar link'}</BracketButton>
            </form>
          )}

          {status === 'reset-done' && (
            <p className="auth__lead" role="status">
              Senha atualizada. <a href="/entrar">Entrar agora →</a>
            </p>
          )}
          {formError && <p className="field__error" role="alert">{formError}</p>}

          {!isSupabaseConfigured && !recoveryToken && mode !== 'recover' && (
            <div className="auth__demo">
              <p className="checkout__note">Modo demonstração — sem backend conectado.</p>
              <button type="button" className="auth__demo-btn" onClick={() => signInDemo()}>
                Entrar com conta demo
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  )
}
