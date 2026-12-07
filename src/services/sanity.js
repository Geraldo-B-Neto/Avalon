/**
 * Cliente Sanity mínimo (HTTP API + CDN), sem dependências.
 * Schemas correspondentes: /sanity/schemas.
 * Se o projeto crescer (preview/draft, Visual Editing), troque por @sanity/client.
 *
 * 🔌 Todas as projeções abaixo devolvem exatamente o formato dos mocks em src/data/,
 *    então trocar mock → Sanity não exige mudança nos componentes.
 */
import { sanityConfig, isSanityConfigured } from './config'

const IMAGE = `{ "url": asset->url, "alt": coalesce(alt, ""), "lqip": asset->metadata.lqip }`

/** Produto completo (PDP). Na Home/cross-sell usamos o mesmo shape. */
export const PRODUCT = `{
  _id, "slug": slug.current, model, category, fit, releasedAt, name, price, sizes, inStock,
  seo{ title, description, noIndex, "image": image${IMAGE} },
  "image": image${IMAGE},
  "drop": drop->{ "slug": slug.current, number, title, tagline },
  headline, description,
  specs[]{ label, value },
  includes,
  "sizeGuide": sizeGuide{ columns, "rows": rows[].cells, note },
  colors[]{ name, value, "gallery": gallery[]{ label, "ratio": coalesce(ratio, "4 / 5"), "image": image${IMAGE} } }
}`

export const SETTINGS_QUERY = `*[_type == "siteSettings"][0]{
  companyName, cnpj, email, instagramHandle, serviceHours, socials, paymentMethods,
  dpoEmail, address,
  seo{ siteName, defaultTitle, defaultDescription, twitterHandle, locale, "ogImage": ogImage.asset->url },
  purchaseInfo[]{ label, text, href }, faq[]{ "id": id.current, q, a }
}`

export const HOME_QUERY = `*[_type == "homePage"][0]{
  hero{ text, ctaLabel, "image": image${IMAGE} },
  "lookbook": lookbook[]{ _key, label, "image": image${IMAGE}, "productSlug": product->slug.current },
  "drops": drops[]->{ _id, "slug": slug.current, number, title, ticker, tagline, ctaLabel, "image": image${IMAGE} },
  "products": products[]->${PRODUCT},
  about{ text, ctaLabel,
    "inlineImage": inlineImage${IMAGE}, "mainImage": mainImage${IMAGE}, "sideImage": sideImage${IMAGE},
    "gallery": gallery[]${IMAGE} },
  manifesto{ title, words, text, ctaLabel },
  seo{ title, description, noIndex, "image": image${IMAGE} }
}`

// 🔌 PDP: produto pelo slug + relacionados (mesmo drop primeiro, depois o restante do catálogo).
export const PRODUCT_QUERY = `{
  "product": *[_type == "product" && slug.current == $slug][0]${PRODUCT},
  "related": *[_type == "product" && slug.current != $slug]
    | order(select(drop->slug.current == *[_type == "product" && slug.current == $slug][0].drop->slug.current => 0, 1) asc, _createdAt desc)[0...4]${PRODUCT}
}`

export const ALL_PRODUCTS_QUERY = `*[_type == "product"]${PRODUCT}`

// 🔌 Sobre Nós (singleton aboutPage)
export const ABOUT_QUERY = `*[_type == "aboutPage"][0]{
  hero{ eyebrow, title, intro, "image": image${IMAGE} },
  story{ eyebrow, title, paragraphs, "image": image${IMAGE} },
  vision{ eyebrow, title, paragraphs, "image": image${IMAGE} },
  pillars[]{ title, text },
  quote{ text, attribution },
  universe{ eyebrow, title, text,
    drops[]{ "slug": coalesce(drop->slug.current, slug), number, title, tagline, status, "image": image${IMAGE} },
    community{ title, text } },
  seo{ title, description, noIndex, "image": image${IMAGE} }
}`

// 🔌 Contato (singleton contactPage)
export const CONTACT_QUERY = `*[_type == "contactPage"][0]{ eyebrow, title, intro, subjects[]{ value, label, needsOrder }, seo{ title, description, noIndex } }`

// 🔌 Drops (filtros do catálogo e /drops/:slug)
export const DROPS_QUERY = `*[_type == "drop"] | order(number asc){
  "slug": slug.current, number, title, tagline, description, seo{ title, description, noIndex }
}`

// 🔌 Páginas legais (documento legalPage). Blocos no mesmo formato de src/data/legal.js.
export const LEGAL_QUERY = `*[_type == "legalPage" && slug.current == $slug][0]{
  "slug": slug.current, eyebrow, title, updatedAt, intro,
  seo{ title, description, noIndex },
  sections[]{
    "id": anchor.current, title,
    "blocks": blocks[]{ kind, text, items } // normalizado em services/content.js
  }
}`

export async function sanityFetch(query, params = {}) {
  if (!isSanityConfigured) throw new Error('Sanity não configurado')
  const { projectId, dataset, apiVersion } = sanityConfig
  const url = new URL(`https://${projectId}.apicdn.sanity.io/v${apiVersion}/data/query/${dataset}`)
  url.searchParams.set('query', query)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(`$${k}`, JSON.stringify(v))
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Sanity ${res.status}`)
  return (await res.json()).result
}

/** Redimensiona URLs do CDN de imagens do Sanity (ignora URLs locais). */
export function imageUrl(url, width) {
  if (!url || !url.includes('cdn.sanity.io')) return url
  return `${url}?w=${width}&auto=format&fit=max&q=80`
}
