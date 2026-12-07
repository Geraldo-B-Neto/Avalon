/**
 * Construtores de dados estruturados (JSON-LD / schema.org).
 * Validar em https://search.google.com/test/rich-results após o deploy.
 */
import { SITE_URL, absoluteUrl } from './config'

const realLinks = (socials = []) => socials.map((s) => s.url).filter((u) => /^https?:\/\//.test(u))

export function organizationSchema(settings) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: settings.seo?.siteName || settings.companyName,
    url: SITE_URL,
    logo: absoluteUrl('/logo.png'), // 📸 logo quadrado (mín. 112x112) em /public/logo.png
    email: settings.email,
    sameAs: realLinks(settings.socials),
  }
}

export function websiteSchema(settings) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: settings.seo?.siteName || 'AVALON',
    url: SITE_URL,
    inLanguage: 'pt-BR',
    publisher: { '@id': `${SITE_URL}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/catalogo?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  }
}

/** Product + Offer (preço em BRL, disponibilidade, marca e imagens). */
export function productSchema(product, path) {
  const images = [
    product.image?.url,
    ...(product.colors || []).flatMap((c) => (c.gallery || []).map((g) => g.image?.url)),
  ]
    .filter(Boolean)
    .map((u) => absoluteUrl(u))

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: (product.description || []).join(' ') || product.headline,
    sku: product._id,
    category: product.category,
    brand: { '@type': 'Brand', name: 'AVALON' },
    ...(images.length ? { image: images } : {}),
    ...(product.colors?.length ? { color: product.colors.map((c) => c.name).join(', ') } : {}),
    offers: {
      '@type': 'Offer',
      url: absoluteUrl(path),
      priceCurrency: 'BRL',
      price: Number(product.price).toFixed(2),
      availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': `${SITE_URL}/#organization` },
    },
  }
}

export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

/** Lista de produtos (catálogo / drop). */
export function itemListSchema(products) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: products.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: absoluteUrl(`/produto/${p.slug}`),
      name: p.name,
    })),
  }
}
