/**
 * PDP — /produto/:slug
 * 🔌 Sanity: getProduct(slug) → PRODUCT_QUERY (src/services/sanity.js), schema sanity/schemas/product.js.
 *    Sem Sanity, usa src/data/products.js.
 */
import { useState } from 'react'
import { useContent } from '../hooks/useContent'
import SEOHead from '../seo/SEOHead'
import { breadcrumbSchema, productSchema } from '../seo/structuredData'
import { getProduct, getProductFallback } from '../services/content'
import ProductGallery from '../components/product/ProductGallery'
import ProductConfigurator from '../components/product/ProductConfigurator'
import ProductStory from '../components/product/ProductStory'
import ProductExtras from '../components/product/ProductExtras'
import CrossSell from '../components/product/CrossSell'
import NotFoundPage from './NotFoundPage'

export default function ProductPage({ slug, settings }) {
  const { product, related } = useContent(() => getProduct(slug), () => getProductFallback(slug), [slug])
  const [colorIndex, setColorIndex] = useState(0)

  if (!product) {
    return <NotFoundPage />
  }

  const color = product.colors[colorIndex] || product.colors[0]
  const views = color?.gallery?.length ? color.gallery : [{ label: 'Frente', ratio: '4 / 5', image: product.image }]

  const path = `/produto/${product.slug}`
  return (
    <>
      <SEOHead
        title={product.drop ? `${product.name} · Drop ${product.drop.title}` : product.name}
        description={product.description?.[0] || product.headline}
        image={product.image?.url || views[0]?.image?.url}
        seo={product.seo}
        path={path}
        type="product"
        jsonLd={[
          productSchema(product, path),
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Catálogo', path: '/catalogo' },
            ...(product.drop ? [{ name: product.drop.title, path: `/drops/${product.drop.slug}` }] : []),
            { name: product.name, path },
          ]),
        ]}
      />
      <section className="pdp container" aria-label={product.name}>
        <ProductGallery views={views} productName={product.name} colorName={color?.name || ''} />
        <ProductConfigurator
          product={product}
          colorIndex={colorIndex}
          onColorChange={setColorIndex}
          purchaseInfo={settings.purchaseInfo}
        />
      </section>

      <ProductStory product={product} detailView={views.find((v) => v.label === 'Detalhe')} />
      <ProductExtras includes={product.includes} faq={settings.faq} />
      <CrossSell products={related} dropTitle={product.drop?.title} />
    </>
  )
}
