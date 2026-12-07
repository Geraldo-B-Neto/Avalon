import { useState } from 'react'
import ProductCard from './ProductCard'
import BracketButton from '../ui/BracketButton'

/**
 * Ritmo do grid assimétrico (24 colunas), repetido em ciclo:
 * pares de peças menores alternando com uma peça em destaque.
 * `col` = grid-column, `ratio` = proporção da foto. Medidas extraídas da referência.
 */
const LAYOUT = [
  [{ col: '1 / 7', ratio: '3 / 4' }, { col: '8 / 15', ratio: '5 / 4' }],
  [{ col: '6 / 25', ratio: '5 / 4' }],
  [{ col: '1 / 13', ratio: '5 / 4' }],
  [{ col: '11 / 17', ratio: '3 / 4' }, { col: '18 / 25', ratio: '5 / 4' }],
  [{ col: '1 / 11', ratio: '3 / 4' }],
  [{ col: '10 / 17', ratio: '5 / 4' }, { col: '19 / 25', ratio: '3 / 4' }],
]

/** Distribui os produtos nas linhas do LAYOUT. */
function toRows(products) {
  const rows = []
  let i = 0
  let r = 0
  while (i < products.length) {
    const slots = LAYOUT[r % LAYOUT.length]
    rows.push(slots.slice(0, products.length - i).map((slot) => ({ slot, product: products[i++] })))
    r++
  }
  return rows
}

const MOBILE_INITIAL = 6 // no mobile mostramos 6 peças e um "Ver mais" para não alongar o scroll

export default function ProductGrid({ products }) {
  const [expanded, setExpanded] = useState(false)
  const rows = toRows(products)
  const hidden = Math.max(0, products.length - MOBILE_INITIAL)
  let index = 0

  return (
    <section id="catalogo" className={`catalog container ${expanded ? 'is-expanded' : ''}`} aria-labelledby="catalog-title">
      <div className="catalog__head">
        <h2 id="catalog-title" className="eyebrow">Catálogo</h2>
        <a href="/catalogo" className="eyebrow catalog__all">Ver tudo · {products.length} peças →</a>
      </div>

      <div className="catalog__grid">
        {rows.map((row, r) => (
          <div className="catalog__row" key={r}>
            {row.map(({ slot, product }) => {
              const extra = index++ >= MOBILE_INITIAL
              return (
                <div key={product._id} className={`catalog__cell ${extra ? 'is-extra' : ''} ${row.length === 1 ? 'is-featured' : ''}`} style={{ '--col': slot.col }}>
                  <ProductCard product={product} slot={slot} featured={row.length === 1} />
                </div>
              )
            })}
          </div>
        ))}
      </div>

      {hidden > 0 && !expanded && (
        <div className="catalog__more">
          <BracketButton onClick={() => setExpanded(true)}>Ver mais {hidden} peças</BracketButton>
        </div>
      )}
    </section>
  )
}
