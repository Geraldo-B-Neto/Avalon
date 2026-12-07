/** Faixa horizontal em loop. O conteúdo é duplicado para o loop ser contínuo. */
export default function Ticker({ items }) {
  const run = Array.from({ length: 4 }, () => items).flat()
  return (
    <div className="ticker" aria-label={items.join(', ')}>
      <div className="ticker__track" aria-hidden="true">
        {[0, 1].map((copy) => (
          <span className="ticker__group" key={copy}>
            {run.map((item, i) => (
              <span key={i} className="ticker__item">
                {item}
                <span className="ticker__sep">*</span>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  )
}
