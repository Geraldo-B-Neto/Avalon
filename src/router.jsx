/**
 * Roteador mínimo (History API), sem dependências.
 * - Intercepta cliques em <a href="/..."> do mesmo domínio → navegação SPA.
 * - Âncoras na mesma página (#catalogo) seguem o comportamento nativo.
 * - `navigate(url, { replace, scroll: false })` atualiza filtros sem rolar a página.
 * - Em produção, vercel.json reescreve qualquer rota para index.html.
 */
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { LEGAL_SLUGS } from './data/legal'

const RouterContext = createContext(null)

const readLocation = (scroll = true) => ({
  path: window.location.pathname,
  search: window.location.search,
  hash: window.location.hash,
  key: Date.now(),
  scroll,
})

/** Tabela de rotas (URLs amigáveis em português, baseadas em slug). */
export const ROUTES = [
  { name: 'home', pattern: /^\/$/ },
  { name: 'catalog', pattern: /^\/catalogo\/?$/ },
  { name: 'drops', pattern: /^\/drops\/?$/ },
  { name: 'drop', pattern: /^\/drops\/([^/]+)\/?$/, params: ['slug'] },
  { name: 'product', pattern: /^\/produto\/([^/]+)\/?$/, params: ['slug'] },
  { name: 'about', pattern: /^\/sobre\/?$/ },
  { name: 'contact', pattern: /^\/contato\/?$/ },
  { name: 'legal', pattern: new RegExp(`^\\/(${LEGAL_SLUGS.join('|')})\\/?$`), params: ['slug'] },
  { name: 'sizeGuide', pattern: /^\/guia-de-medidas\/?$/ },
  { name: 'checkout', pattern: /^\/checkout\/?$/ },
  { name: 'orderConfirmed', pattern: /^\/pedido-confirmado\/?$/ },
  { name: 'tracking', pattern: /^\/rastrear-pedido\/?$/ },
  // Acesso e conta do cliente (as rotas /conta são protegidas em AccountLayout → /entrar?next=)
  { name: 'login', pattern: /^\/entrar\/?$/ },
  { name: 'recover', pattern: /^\/recuperar-senha\/?$/ },
  { name: 'account', pattern: /^\/conta\/?$/ },
  { name: 'accountOrders', pattern: /^\/conta\/pedidos\/?$/ },
  { name: 'accountOrder', pattern: /^\/conta\/pedidos\/([^/]+)\/?$/, params: ['id'] },
  { name: 'accountAddresses', pattern: /^\/conta\/enderecos\/?$/ },
  { name: 'accountSaved', pattern: /^\/conta\/salvos\/?$/ },
  { name: 'notFound', pattern: /^\/404\/?$/ },
]

export function matchRoute(path) {
  for (const route of ROUTES) {
    const m = path.match(route.pattern)
    if (m) {
      const params = Object.fromEntries((route.params || []).map((p, i) => [p, decodeURIComponent(m[i + 1])]))
      return { name: route.name, params }
    }
  }
  return { name: 'notFound', params: {} }
}

export function RouterProvider({ children }) {
  const [location, setLocation] = useState(readLocation)

  const navigate = useCallback((to, { replace = false, scroll = true } = {}) => {
    const url = new URL(to, window.location.href)
    if (url.origin !== window.location.origin) return window.location.assign(to)
    window.history[replace ? 'replaceState' : 'pushState'](null, '', url.pathname + url.search + url.hash)
    setLocation(readLocation(scroll))
  }, [])

  useEffect(() => {
    const onPop = () => setLocation(readLocation())
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target.closest('a[href]')
      if (!a || a.target || a.hasAttribute('download')) return
      const url = new URL(a.href)
      if (url.origin !== window.location.origin || url.pathname.startsWith('/api/')) return
      if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) return // âncora nativa
      e.preventDefault()
      navigate(url.pathname + url.search + url.hash)
    }
    window.addEventListener('popstate', onPop)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('popstate', onPop)
      document.removeEventListener('click', onClick)
    }
  }, [navigate])

  // Após trocar de rota: rola até a âncora (ex.: /#catalogo) ou para o topo.
  useLayoutEffect(() => {
    if (!location.scroll) return
    const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.key, location.scroll, location.hash])

  const value = useMemo(
    () => ({ ...location, query: new URLSearchParams(location.search), route: matchRoute(location.path), navigate }),
    [location, navigate],
  )

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

export function useRouter() {
  const ctx = useContext(RouterContext)
  if (!ctx) throw new Error('useRouter precisa estar dentro de <RouterProvider>')
  return ctx
}
