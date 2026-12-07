import Media from '../ui/Media'

/** Narrativa editorial da peça + ficha técnica de vestuário. */
export default function ProductStory({ product, detailView }) {
  return (
    <section className="story container" aria-labelledby="story-title">
      <div className="story__intro">
        <p className="eyebrow">A peça</p>
        <h2 id="story-title" className="story__headline">{product.headline}</h2>
      </div>

      <div className="story__grid">
        {/* 📸 Reaproveita a foto "Detalhe" da cor selecionada (ou product.storyImage no Sanity) */}
        <Media image={detailView?.image} ratio="4 / 5" label="Foto · Detalhe da peça" className="story__media" width={1000} />

        <div className="story__copy">
          {product.description.map((p, i) => (
            <p key={i}>{p}</p>
          ))}

          <h3 className="eyebrow story__specs-title">Ficha técnica</h3>
          <dl className="specs">
            {product.specs.map((spec) => (
              <div key={spec.label} className="specs__row">
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
