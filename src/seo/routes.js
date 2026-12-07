/**
 * Rotas estáticas indexáveis — usadas por api/sitemap.js.
 * Rotas de fluxo e privadas (checkout, pedido-confirmado, rastrear-pedido, entrar, conta, 404) ficam FORA do sitemap
 * e recebem `noindex` via <SEOHead />.
 */
export const STATIC_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: 1.0 },
  { path: '/catalogo', changefreq: 'weekly', priority: 0.9 },
  { path: '/drops', changefreq: 'weekly', priority: 0.9 },
  { path: '/sobre', changefreq: 'monthly', priority: 0.6 },
  { path: '/contato', changefreq: 'yearly', priority: 0.4 },
  { path: '/guia-de-medidas', changefreq: 'yearly', priority: 0.5 },
]

export const NOINDEX_PATHS = ['/checkout', '/pedido-confirmado', '/rastrear-pedido', '/entrar', '/recuperar-senha', '/conta', '/404']
