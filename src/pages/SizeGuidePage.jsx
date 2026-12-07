/**
 * Guia de medidas e cuidados — /guia-de-medidas
 * Tabelas: FIT_GUIDES (src/data/products.js) ← 🔌 Sanity: product.sizeGuide por modelagem.
 */
import { FIT_GUIDES } from '../data/products'
import { pageSeo } from '../data/seo'
import SEOHead from '../seo/SEOHead'
import Media from '../components/ui/Media'
import BracketButton from '../components/ui/BracketButton'

const HOW_TO = [
  { title: 'Largura', text: 'Com a peça esticada sobre uma superfície plana, meça de uma axila à outra.' },
  { title: 'Comprimento', text: 'Do ponto mais alto do ombro, junto à gola, até a barra.' },
  { title: 'Manga', text: 'Da costura do ombro até a barra da manga.' },
]

const CARE = [
  { title: 'Lavagem', text: 'Lave do avesso, em água fria (até 30 °C), com cores semelhantes. Prefira o ciclo delicado.' },
  { title: 'Estampas', text: 'Não passe ferro sobre a estampa e evite produtos com cloro ou alvejante.' },
  { title: 'Secagem', text: 'Seque à sombra, na horizontal ou no varal. Evite secadora para preservar o caimento.' },
  { title: 'Passadoria', text: 'Ferro em temperatura média, sempre do avesso.' },
  { title: 'Armazenamento', text: 'Guarde dobrado. Cabides podem deformar os ombros das malhas mais pesadas.' },
]

const anchor = (fit) => fit.toLowerCase()

export default function SizeGuidePage() {
  return (
    <>
      <SEOHead {...pageSeo.sizeGuide} path="/guia-de-medidas" />
      <section className="container page-head">
        <p className="eyebrow">Guia de medidas &amp; cuidados</p>
        <h1 className="page-title page-title--md">Encontre seu caimento.</h1>
        <p className="page-intro">
          Medidas da peça em centímetros. Compare com uma camiseta que você já usa e gosta do caimento.
        </p>
        <nav className="guide-jump" aria-label="Modelagens">
          {FIT_GUIDES.map((g) => (
            <a key={g.key} href={`#${anchor(g.fit)}`} className="eyebrow">
              {g.fit}
            </a>
          ))}
          <a href="#cuidados" className="eyebrow">Cuidados</a>
        </nav>
      </section>

      <section className="container guide-how" aria-labelledby="how-title">
        {/* 📸 Ilustração/foto de como medir (peça estendida com marcações) */}
        <Media
          image={{ url: '/imagens/drop%201/camisa-scorpion-venom-offwhite.jpeg', alt: 'Camiseta AVALON estendida com referência para largura, comprimento e manga' }}
          ratio="4 / 3"
          label="Foto · Como medir"
          alt="Camiseta estendida com as marcações de largura, comprimento e manga"
          width={1000}
        />
        <div>
          <h2 id="how-title" className="narrative__title">Como medir</h2>
          <ol className="guide-how__list">
            {HOW_TO.map((h, i) => (
              <li key={h.title}>
                <span className="pillar__num">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="guide-how__title">{h.title}</h3>
                  <p>{h.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {FIT_GUIDES.map((g) => (
        <section key={g.key} id={anchor(g.fit)} className="container guide-fit" aria-labelledby={`fit-${g.key}`}>
          <div className="guide-fit__intro">
            <p className="eyebrow">{g.product}</p>
            <h2 id={`fit-${g.key}`} className="guide-fit__title">{g.fit}</h2>
            <p>{g.description}</p>
          </div>
          <div className="guide-fit__table">
            <table className="size-guide__table">
              <caption className="sr-only">Medidas da modelagem {g.fit} em centímetros</caption>
              <thead>
                <tr>
                  {g.guide.columns.map((c) => (
                    <th key={c} scope="col">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {g.guide.rows.map((row) => (
                  <tr key={row[0]}>
                    {row.map((cell, i) => (i === 0 ? <th key={i} scope="row">{cell}</th> : <td key={i}>{cell}</td>))}
                  </tr>
                ))}
              </tbody>
            </table>
            {g.guide.note && <p className="size-guide__note">{g.guide.note}</p>}
          </div>
        </section>
      ))}

      <section id="cuidados" className="container guide-care" aria-labelledby="care-title">
        <p className="eyebrow">Conservação</p>
        <h2 id="care-title" className="pillars__title">Cuide da sua peça.</h2>
        <ul className="pillars__list guide-care__list">
          {CARE.map((c, i) => (
            <li key={c.title} className="pillar">
              <span className="pillar__num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="pillar__title">{c.title}</h3>
              <p className="pillar__text">{c.text}</p>
            </li>
          ))}
        </ul>
        <div className="guide-care__cta">
          <p className="checkout__note">Ainda em dúvida entre dois tamanhos? Para um caimento mais ajustado, escolha o menor.</p>
          <BracketButton href="/catalogo">Ver catálogo</BracketButton>
        </div>
      </section>
    </>
  )
}
