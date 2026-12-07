import ProductTile from '../ProductTile'

/** Grade enxuta de outras peças, com variações disponíveis (cores e tamanhos). */
export default function CrossSell({ products, dropTitle }) {
  if (!products.length) return null
  return (
    <section className="cross container" aria-labelledby="cross-title">
      <div className="cross__head">
        <h2 id="cross-title" className="eyebrow">{dropTitle ? `Mais do drop ${dropTitle} e catálogo` : 'Você também pode gostar'}</h2>
        <a href="/catalogo" className="eyebrow cross__all">Ver catálogo →</a>
      </div>
      <ul className="cross__grid">
        {products.map((p) => (
          <ProductTile key={p._id} product={p} />
        ))}
      </ul>
    </section>
  )
}
