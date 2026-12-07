import { useContent } from '../hooks/useContent'
import { useSite } from '../context/SiteContext'
import SEOHead from '../seo/SEOHead'
import { organizationSchema, websiteSchema } from '../seo/structuredData'
import { getHomeContent, getHomeFallback } from '../services/content'
import Hero from '../components/home/Hero'
import Lookbook from '../components/home/Lookbook'
import DropShowcase from '../components/home/DropShowcase'
import ProductGrid from '../components/home/ProductGrid'
import About from '../components/home/About'
import Manifesto from '../components/home/Manifesto'

export default function HomePage() {
  const content = useContent(getHomeContent, getHomeFallback)
  const settings = useSite()
  return (
    <>
      <SEOHead path="/" seo={content.seo} jsonLd={[organizationSchema(settings), websiteSchema(settings)]} />
      <Hero hero={content.hero} />
      <Lookbook looks={content.lookbook} />
      <DropShowcase drops={content.drops} />
      <ProductGrid products={content.products} />
      <About about={content.about} />
      <Manifesto manifesto={content.manifesto} />
    </>
  )
}
