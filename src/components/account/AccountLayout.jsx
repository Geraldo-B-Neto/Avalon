import { useEffect, useState } from 'react'
import { useRouter } from '../../router'
import { useAuth } from '../../context/AuthContext'
import { pageSeo } from '../../data/seo'
import SEOHead from '../../seo/SEOHead'

const NAV = [
  { href: '/conta', label: 'Meus dados', exact: true },
  { href: '/conta/pedidos', label: 'Pedidos' },
  { href: '/conta/enderecos', label: 'Endereços' },
  { href: '/conta/salvos', label: 'Salvos' },
]

/**
 * Casca da área do cliente: protege a rota (deslogado → /entrar?next=…),
 * título editorial e navegação lateral (horizontal com rolagem no mobile).
 */
export default function AccountLayout({ title, eyebrow, children }) {
  const { user, displayName, signOut } = useAuth()
  const { path, search, navigate } = useRouter()

  useEffect(() => {
    if (!user) navigate(`/entrar?next=${encodeURIComponent(path + search)}`, { replace: true })
  }, [user, path, search, navigate])

  if (!user) return null

  return (
    <>
      <SEOHead {...pageSeo.account} title={title} noindex />
      <div className="container account">
        <header className="account__head">
          <p className="eyebrow">{eyebrow || `Olá, ${displayName}`}</p>
          <h1 className="page-title page-title--md">{title}</h1>
        </header>
        <nav className="account__nav" aria-label="Minha conta">
          <ul>
            {NAV.map((item) => {
              const active = item.exact ? path.replace(/\/$/, '') === item.href : path.startsWith(item.href)
              return (
                <li key={item.href}>
                  <a href={item.href} aria-current={active ? 'page' : undefined}>{item.label}</a>
                </li>
              )
            })}
            <li>
              <button type="button" onClick={signOut}>Sair</button>
            </li>
          </ul>
        </nav>
        <div className="account__body">{children}</div>
      </div>
    </>
  )
}

/**
 * Carrega dados da conta com a sessão atual: { data, setData, status }.
 * status: loading | ready | error
 */
export function useAccountData(loader, deps = []) {
  const { session } = useAuth()
  const [state, setState] = useState({ data: null, status: 'loading' })

  useEffect(() => {
    if (!session) return
    let alive = true
    setState((s) => ({ ...s, status: 'loading' }))
    loader(session)
      .then((data) => alive && setState({ data, status: 'ready' }))
      .catch((err) => {
        console.warn('[conta]', err.message)
        if (alive) setState({ data: null, status: 'error' })
      })
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id, ...deps])

  return { ...state, setData: (data) => setState({ data, status: 'ready' }) }
}

export function LoadState({ status, empty, children }) {
  if (status === 'loading') return <p className="account__note" role="status">Carregando…</p>
  if (status === 'error') return <p className="field__error" role="alert">Não foi possível carregar agora. Tente novamente em instantes.</p>
  return empty || children
}
