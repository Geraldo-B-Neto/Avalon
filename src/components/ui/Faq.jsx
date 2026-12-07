import { useEffect, useRef } from 'react'
import { useRouter } from '../../router'

/** FAQ em <details> nativo. Cada item tem âncora `faq-<id>` e abre sozinho se a URL apontar para ele. */
export default function Faq({ items, className = '' }) {
  const { hash } = useRouter()
  const listRef = useRef(null)

  useEffect(() => {
    if (!hash.startsWith('#faq-')) return
    const el = listRef.current?.querySelector(hash)
    if (el) el.open = true
  }, [hash])

  return (
    <div ref={listRef} className={`faq ${className}`}>
      {items.map((item) => (
        <details key={item.id} id={`faq-${item.id}`} className="faq__item">
          <summary>
            <span>{item.q}</span>
            <span className="faq__icon" aria-hidden="true" />
          </summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  )
}
