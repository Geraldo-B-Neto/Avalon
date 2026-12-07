/**
 * Vercel Serverless Function — GET /sitemap.xml (rewrite em vercel.json → /api/sitemap)
 *
 * Lista rotas estáticas + slugs de produtos, drops e páginas legais.
 * 🔌 Sanity: com SANITY_PROJECT_ID (ou VITE_SANITY_PROJECT_ID) definido, busca os slugs
 *    publicados no Sanity (ignorando documentos com seo.noIndex). Sem env, usa os mocks locais.
 * SITE_URL (ou VITE_SITE_URL) define o domínio; sem ele, usa o host da requisição.
 */
import { STATIC_ROUTES } from '../src/seo/routes.js'
import { products as mockProducts, DROP_LIST } from '../src/data/products.js'
import { LEGAL_SLUGS } from '../src/data/legal.js'

const env = process.env
const PROJECT_ID = env.SANITY_PROJECT_ID || env.VITE_SANITY_PROJECT_ID
const DATASET = env.SANITY_DATASET || env.VITE_SANITY_DATASET || 'production'
const API_VERSION = env.SANITY_API_VERSION || env.VITE_SANITY_API_VERSION || '2025-02-19'

const QUERY = `{
  "products": *[_type == "product" && defined(slug.current) && seo.noIndex != true]{ "slug": slug.current, _updatedAt },
  "drops": *[_type == "drop" && defined(slug.current) && seo.noIndex != true]{ "slug": slug.current, _updatedAt },
  "legal": *[_type == "legalPage" && defined(slug.current) && seo.noIndex != true]{ "slug": slug.current, _updatedAt }
}`

async function loadSlugs() {
  const fallback = {
    products: mockProducts.map((p) => ({ slug: p.slug })),
    drops: DROP_LIST.map((d) => ({ slug: d.slug })),
    legal: LEGAL_SLUGS.map((slug) => ({ slug })),
  }
  if (!PROJECT_ID) return fallback
  try {
    const url = new URL(`https://${PROJECT_ID}.apicdn.sanity.io/v${API_VERSION}/data/query/${DATASET}`)
    url.searchParams.set('query', QUERY)
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Sanity ${res.status}`)
    const { result } = await res.json()
    return {
      products: result.products?.length ? result.products : fallback.products,
      drops: result.drops?.length ? result.drops : fallback.drops,
      legal: result.legal?.length ? result.legal : fallback.legal,
    }
  } catch (err) {
    console.error('[sitemap]', err.message)
    return fallback
  }
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function urlTag(base, { path, lastmod, changefreq, priority }) {
  return [
    '  <url>',
    `    <loc>${esc(base + path)}</loc>`,
    lastmod ? `    <lastmod>${new Date(lastmod).toISOString().slice(0, 10)}</lastmod>` : '',
    changefreq ? `    <changefreq>${changefreq}</changefreq>` : '',
    priority != null ? `    <priority>${priority.toFixed(1)}</priority>` : '',
    '  </url>',
  ]
    .filter(Boolean)
    .join('\n')
}

export default async function handler(req, res) {
  const base = (env.SITE_URL || env.VITE_SITE_URL || `https://${req.headers['x-forwarded-host'] || req.headers.host}`).replace(/\/$/, '')
  const { products, drops, legal } = await loadSlugs()

  const urls = [
    ...STATIC_ROUTES,
    ...drops.map((d) => ({ path: `/drops/${d.slug}`, lastmod: d._updatedAt, changefreq: 'weekly', priority: 0.8 })),
    ...products.map((p) => ({ path: `/produto/${p.slug}`, lastmod: p._updatedAt, changefreq: 'weekly', priority: 0.8 })),
    ...legal.map((l) => ({ path: `/${l.slug}`, lastmod: l._updatedAt, changefreq: 'yearly', priority: 0.3 })),
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => urlTag(base, u)).join('\n')}
</urlset>`

  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
  res.status(200).send(xml)
}
