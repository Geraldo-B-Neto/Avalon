import Faq from '../ui/Faq'

/** "O que acompanha" + FAQ rápido (FAQ vem de siteSettings.faq no Sanity). */
export default function ProductExtras({ includes, faq }) {
  return (
    <section className="extras container" aria-label="Informações do pedido">
      <div className="extras__col">
        <h2 className="eyebrow">O que acompanha</h2>
        <ul className="extras__list">
          {includes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="extras__col">
        <h2 className="eyebrow">Perguntas frequentes</h2>
        <Faq items={faq} />
      </div>
    </section>
  )
}
