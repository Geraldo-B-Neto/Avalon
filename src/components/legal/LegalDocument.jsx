import { useEffect, useState } from 'react'
import { LEGAL_SLUGS, legalPages } from '../../data/legal'

const formatDate = (iso) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })

function Block({ block }) {
  if (typeof block === 'string') return <p>{block}</p>
  if (block.list) return <ul>{block.list.map((item, i) => <li key={i}>{item}</li>)}</ul>
  if (block.steps) return <ol className="legal__steps">{block.steps.map((item, i) => <li key={i}>{item}</li>)}</ol>
  return null
}

/** Documento legal: cabeçalho com data, índice lateral (fixo no desktop) e cláusulas numeradas. */
export default function LegalDocument({ doc }) {
  const [active, setActive] = useState(doc.sections[0]?.id)

  // Destaca no índice a cláusula visível.
  useEffect(() => {
    const els = doc.sections.map((s) => document.getElementById(s.id)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-20% 0px -65% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [doc])

  return (
    <article className="container legal" aria-labelledby="legal-title">
      <header className="page-head legal__head">
        <p className="eyebrow">{doc.eyebrow}</p>
        <h1 id="legal-title" className="page-title page-title--md">{doc.title}</h1>
        {doc.intro && <p className="page-intro">{doc.intro}</p>}
        <p className="legal__updated">
          Última atualização: <time dateTime={doc.updatedAt}>{formatDate(doc.updatedAt)}</time>
        </p>
      </header>

      <div className="legal__layout">
        <nav className="legal__toc" aria-label="Índice do documento">
          <p className="eyebrow">Nesta página</p>
          <ol>
            {doc.sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} aria-current={active === s.id ? 'location' : undefined}>
                  <span>{String(i + 1).padStart(2, '0')}</span> {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="legal__body">
          {doc.sections.map((s, i) => (
            <section key={s.id} id={s.id} className="legal__section" aria-labelledby={`${s.id}-title`}>
              <h2 id={`${s.id}-title`}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                {s.title}
              </h2>
              {s.blocks.map((b, j) => (
                <Block key={j} block={b} />
              ))}
            </section>
          ))}

          <nav className="legal__related" aria-label="Outros documentos">
            <p className="eyebrow">Documentos</p>
            <ul>
              {LEGAL_SLUGS.filter((slug) => slug !== doc.slug).map((slug) => (
                <li key={slug}>
                  <a href={`/${slug}`}>{legalPages[slug].title} →</a>
                </li>
              ))}
              <li>
                <a href="/contato">Contato →</a>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </article>
  )
}
