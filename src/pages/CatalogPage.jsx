/**
 * Catálogo e drops — /catalogo · /drops · /drops/:slug
 * Filtros (drop, categoria, ordem, busca) ficam na URL: /catalogo?drop=scorpion&categoria=camisas&ordem=menor-preco&q=box
 * Em /drops, o filtro de drop vira caminho amigável (/drops/scorpion) para SEO.
 * 🔌 Sanity: getAllProducts() + getDrops() (src/services/content.js).
 */
import { useMemo } from 'react'
import { useContent } from '../hooks/useContent'
import { useRouter } from '../router'
import { getAllProducts, getDrops, getDropsFallback } from '../services/content'
import { products as mockProducts } from '../data/products'
import { pageSeo } from '../data/seo'
import SEOHead from '../seo/SEOHead'
import { breadcrumbSchema, itemListSchema } from '../seo/structuredData'
import FitText from '../components/ui/FitText'
import Ticker from '../components/ui/Ticker'
import ProductTile from '../components/ProductTile'
import CatalogFilters from '../components/catalog/CatalogFilters'
import BracketButton from '../components/ui/BracketButton'
import NotFoundPage from './NotFoundPage'

const normalize = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

function applyFilters(products, { drop, category, sort, q }) {
  let list = products
  if (drop !== 'todos') list = list.filter((p) => p.drop?.slug === drop)
  if (category !== 'todas') list = list.filter((p) => p.category === category)
  if (q) list = list.filter((p) => normalize(p.name).includes(normalize(q)))
  const sorted = [...list]
  if (sort === 'menor-preco') sorted.sort((a, b) => a.price - b.price)
  else if (sort === 'maior-preco') sorted.sort((a, b) => b.price - a.price)
  else sorted.sort((a, b) => (b.releasedAt || '').localeCompare(a.releasedAt || ''))
  return sorted
}

// Ritmo editorial (12 colunas no desktop): a cada 5 peças, um destaque que ocupa 2 linhas,
// alternando lado (esquerda/direita); as 4 seguintes preenchem o bloco 2x2 ao lado.
const isFeatured = (i) => i % 5 === 0
const featuredSide = (i) => (Math.floor(i / 5) % 2 ? 'tile--right' : 'tile--left')

export default function CatalogPage({ mode = 'catalog', dropSlug }) {
  const { query, navigate } = useRouter()
  const products = useContent(getAllProducts, () => mockProducts)
  const drops = useContent(getDrops, getDropsFallback)

  const drop = dropSlug || query.get('drop') || 'todos'
  const category = query.get('categoria') || 'todas'
  const sort = query.get('ordem') || 'lancamentos'
  const q = query.get('q') || ''
  const currentDrop = drops.find((d) => d.slug === drop)

  const list = useMemo(() => applyFilters(products, { drop, category, sort, q }), [products, drop, category, sort, q])

  if (dropSlug && !currentDrop) return <NotFoundPage />

  const update = (patch) => {
    const params = new URLSearchParams(query)
    let nextDrop = drop
    for (const [k, v] of Object.entries(patch)) {
      if (k === 'drop') nextDrop = v
      else if (!v || v === 'todas' || v === 'lancamentos') params.delete(k)
      else params.set(k, v)
    }
    let path
    if (mode === 'catalog') {
      if (nextDrop === 'todos') params.delete('drop')
      else params.set('drop', nextDrop)
      path = '/catalogo'
    } else {
      params.delete('drop')
      path = nextDrop === 'todos' ? '/drops' : `/drops/${nextDrop}`
    }
    const search = params.toString()
    navigate(`${path}${search ? `?${search}` : ''}`, { replace: path === window.location.pathname, scroll: false })
  }

  // Cabeçalho e SEO por modo
  const isDropPage = mode !== 'catalog' && currentDrop
  const title = isDropPage ? currentDrop.title.toUpperCase() : mode === 'catalog' ? 'CATÁLOGO' : 'ALL DROPS'
  const canonical = isDropPage ? `/drops/${currentDrop.slug}` : mode === 'catalog' ? '/catalogo' : '/drops'
  const seo = isDropPage
    ? { title: `Drop ${currentDrop.number} · ${currentDrop.title}`, description: currentDrop.description, override: currentDrop.seo }
    : pageSeo[mode === 'catalog' ? 'catalog' : 'drops']
  const ticker = isDropPage
    ? [`DROP ${currentDrop.number}`, 'LUXO', currentDrop.tagline.toUpperCase()]
    : drops.map((d) => `DROP ${d.number} · ${d.title.toUpperCase()}`)

  return (
    <>
      <SEOHead
        title={seo.title}
        description={seo.description}
        seo={seo.override}
        path={canonical}
        jsonLd={[
          itemListSchema(list),
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: mode === 'catalog' ? 'Catálogo' : 'Drops', path: mode === 'catalog' ? '/catalogo' : '/drops' },
            ...(isDropPage ? [{ name: currentDrop.title, path: canonical }] : []),
          ]),
        ]}
      />

      <section className="container shop-head" aria-labelledby="shop-title">
        <nav className="eyebrow shop-head__crumbs" aria-label="Você está em">
          <a href="/">Home</a> / {mode === 'catalog' ? 'Catálogo' : <a href="/drops">Drops</a>}
          {isDropPage && ` / ${currentDrop.title}`}
        </nav>
        <FitText as="h1" id="shop-title" lines={[title]} className="shop-head__title" />
        <Ticker items={ticker} />
        {isDropPage && <p className="shop-head__desc">{currentDrop.description}</p>}
      </section>

      {mode === 'drops' && !isDropPage && (
        <nav className="container drop-index" aria-label="Drops">
          <ol>
            {drops.map((d) => (
              <li key={d.slug}>
                <a href={`/drops/${d.slug}`}>
                  <span className="drop-index__num">{String(d.number).padStart(2, '0')}</span>
                  <span className="drop-index__title">{d.title}</span>
                  <span className="drop-index__tag">{d.tagline}</span>
                  <span aria-hidden="true">→</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <section className="container shop" aria-label="Produtos">
        <CatalogFilters drops={drops} drop={drop} category={category} sort={sort} query={q} count={list.length} onChange={update} />

        {list.length ? (
          <ul className="shop__grid">
            {list.map((p, i) => (
              <ProductTile
                key={p._id}
                product={p}
                featured={isFeatured(i)}
                className={isFeatured(i) ? featuredSide(i) : ''}
                headingLevel={2}
              />
            ))}
          </ul>
        ) : (
          <div className="shop__empty">
            <p>Nenhuma peça encontrada com esses filtros.</p>
            <BracketButton size="sm" onClick={() => navigate(mode === 'catalog' ? '/catalogo' : '/drops', { scroll: false })}>
              Limpar filtros
            </BracketButton>
          </div>
        )}
      </section>
    </>
  )
}
