import { forwardRef } from 'react'
import { CloseIcon } from '../ui/Icons'

/** Guia de medidas em <dialog> nativo (foco, Esc e backdrop gerenciados pelo navegador). */
const SizeGuide = forwardRef(function SizeGuide({ guide, productName }, ref) {
  if (!guide) return null
  const close = () => ref.current?.close()
  return (
    <dialog ref={ref} className="size-guide" aria-labelledby="size-guide-title" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="size-guide__inner">
        <div className="size-guide__head">
          <h2 id="size-guide-title" className="eyebrow">Guia de medidas · {productName}</h2>
          <button type="button" onClick={close} aria-label="Fechar guia de medidas">
            <CloseIcon />
          </button>
        </div>
        <table className="size-guide__table">
          <thead>
            <tr>
              {guide.columns.map((c) => (
                <th key={c} scope="col">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {guide.rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, i) => (i === 0 ? <th key={i} scope="row">{cell}</th> : <td key={i}>{cell}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
        {guide.note && <p className="size-guide__note">{guide.note}</p>}
        <a href="/guia-de-medidas" className="size-guide__more" onClick={close}>
          Guia completo de medidas e cuidados →
        </a>
      </div>
    </dialog>
  )
})

export default SizeGuide
