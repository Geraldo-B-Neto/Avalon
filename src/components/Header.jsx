import { useEffect, useState } from 'react'
import { useBag } from '../context/BagContext'
import { useAuth } from '../context/AuthContext'
import { useRouter } from '../router'
import { BagIcon, CloseIcon, MenuIcon, SearchIcon, UserIcon } from './ui/Icons'

const NAV = [
  { label: 'Drops', href: '/drops' },
  { label: 'Catálogo', href: '/catalogo' },
  { label: 'Sobre', href: '/sobre' },
  { label: 'Contato', href: '/contato' },
]

/**
 * Barra utilitária fixa (nav + busca + sacola).
 * Home: logo grande assimétrico à direita (masthead).
 * Demais páginas (`compact`): logo pequeno centralizado na própria barra.
 * Conta: "Entrar" (deslogado) ou o primeiro nome (logado) → /conta. No mobile, só o ícone.
 */
export default function Header({ onSearch, compact = false }) {
  const { count, open } = useBag()
  const { path } = useRouter()
  const { user, displayName } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => setMenuOpen(false), [path])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <>
      <div className={`topbar ${compact ? 'topbar--compact' : ''}`}>
        <button
          type="button"
          className="topbar__menu-btn"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <CloseIcon width={18} height={18} /> : <MenuIcon width={18} height={18} />}
          <span>Menu</span>
        </button>

        <nav id="main-nav" className={`topbar__nav ${menuOpen ? 'is-open' : ''}`} aria-label="Principal">
          <ul>
            {NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-current={path === item.href || path.startsWith(`${item.href}/`) ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {compact && (
          <a href="/" className="topbar__logo" aria-label="AVALON — início">
            AVALON
          </a>
        )}

        <div className="topbar__utils">
          <button type="button" className="topbar__util" onClick={onSearch} aria-label="Buscar produtos">
            <SearchIcon width={18} height={18} />
            <span className="topbar__util-label">Busca</span>
          </button>
          <a
            href={user ? '/conta' : '/entrar'}
            className={`topbar__util ${user ? 'is-signed' : ''}`}
            aria-label={user ? `Minha conta, ${displayName}` : 'Entrar na conta'}
            aria-current={path.startsWith('/conta') ? 'page' : undefined}
          >
            <UserIcon width={18} height={18} />
            <span className="topbar__util-label">{user ? displayName : 'Entrar'}</span>
          </a>
          <button type="button" className="topbar__util" onClick={open} aria-label={`Abrir sacola, ${count} itens`}>
            <BagIcon width={18} height={18} />
            <span className="topbar__util-label">Sacola</span>
            <span className="topbar__count">({count})</span>
          </button>
        </div>
      </div>

      {/* Home: o logo é o <h1> único da página */}
      {!compact && (
        <header className="masthead">
          <h1 className="masthead__title">
            <a href="/" className="logo">
              AVALON<span className="sr-only"> — streetwear em drops limitados</span>
            </a>
          </h1>
        </header>
      )}
    </>
  )
}
