/**
 * Páginas legais — /trocas-e-devolucoes · /politica-de-privacidade · /termos-de-servico
 * 🔌 Sanity: getLegalPage(slug) → LEGAL_QUERY, schema sanity/schemas/legalPage.js. Mock: src/data/legal.js.
 */
import { useContent } from '../hooks/useContent'
import { getLegalFallback, getLegalPage } from '../services/content'
import SEOHead from '../seo/SEOHead'
import LegalDocument from '../components/legal/LegalDocument'
import NotFoundPage from './NotFoundPage'

export default function LegalPage({ slug }) {
  const doc = useContent(() => getLegalPage(slug), () => getLegalFallback(slug), [slug])
  if (!doc) return <NotFoundPage />
  return (
    <>
      <SEOHead title={doc.title} description={doc.intro} seo={doc.seo} path={`/${slug}`} />
      <LegalDocument doc={doc} />
    </>
  )
}
