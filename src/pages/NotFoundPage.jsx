import { pageSeo } from '../data/seo'
import SEOHead from '../seo/SEOHead'
import BracketButton from '../components/ui/BracketButton'

/**
 * 404 — /404 e qualquer rota desconhecida.
 * SPA na Vercel responde 200 para rotas desconhecidas; o `noindex` evita indexar "soft 404".
 */
export default function NotFoundPage() {
  return (
    <>
      <SEOHead {...pageSeo.notFound} noindex path="/404" />
      <section className="container not-found" aria-labelledby="nf-title">
        <p className="not-found__code" aria-hidden="true">404</p>
        <h1 id="nf-title" className="page-title page-title--md">Página não encontrada.</h1>
        <p className="page-intro">O endereço que você procurou não existe, mudou ou saiu do ar.</p>
        <div className="not-found__actions">
          <BracketButton href="/">Voltar para a Home</BracketButton>
          <BracketButton href="/drops" size="sm">
            Ver os drops <span aria-hidden="true">→</span>
          </BracketButton>
        </div>
      </section>
    </>
  )
}
