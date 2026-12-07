import { useLayoutEffect, useRef } from 'react'

/**
 * Ajusta o font-size para que a linha mais larga ocupe 100% da largura do container
 * (títulos SCORPION/KINGDOMS, frases de impacto e o AVALON gigante do rodapé).
 */
export default function FitText({ as: Tag = 'div', lines, className = '', max = Infinity, ...rest }) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      el.style.fontSize = '100px'
      const spans = el.querySelectorAll('.fit-text__line')
      const widest = Math.max(...Array.from(spans, (s) => s.getBoundingClientRect().width))
      if (!widest) return
      el.style.fontSize = `${Math.min(max, (100 * el.clientWidth) / widest) * 0.998}px`
    }
    fit()
    document.fonts?.ready.then(fit)
    let lastWidth = el.clientWidth
    const ro = new ResizeObserver(() => {
      if (el.clientWidth !== lastWidth) {
        lastWidth = el.clientWidth
        fit()
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [lines, max])

  return (
    <Tag ref={ref} className={`fit-text ${className}`} {...rest}>
      {lines.map((line, i) => (
        <span key={i} className="fit-text__row">
          <span className="fit-text__line">{line}</span>
        </span>
      ))}
    </Tag>
  )
}
