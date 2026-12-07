/**
 * Sobre Nós — /sobre
 * 🔌 Sanity: getAboutPage() → ABOUT_QUERY, schema sanity/schemas/aboutPage.js. Mock: src/data/pages.js.
 */
import { useContent } from '../hooks/useContent'
import { pageSeo } from '../data/seo'
import SEOHead from '../seo/SEOHead'
import { organizationSchema } from '../seo/structuredData'
import { getAboutFallback, getAboutPage } from '../services/content'
import AboutIntro from '../components/about/AboutIntro'
import AboutPillars from '../components/about/AboutPillars'
import AboutUniverse from '../components/about/AboutUniverse'

export default function AboutPage({ settings }) {
  const about = useContent(getAboutPage, getAboutFallback)
  return (
    <>
      <SEOHead {...pageSeo.about} seo={about.seo} path="/sobre" jsonLd={organizationSchema(settings)} />
      <AboutIntro hero={about.hero} story={about.story} vision={about.vision} />
      <AboutPillars pillars={about.pillars} quote={about.quote} />
      <AboutUniverse universe={about.universe} settings={settings} />
    </>
  )
}
