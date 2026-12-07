import { useEffect, useMemo, useRef, useState } from 'react'
import { formatPrice } from '../lib/format'
import { CloseIcon, SearchIcon } from './ui/Icons'

/** Busca local nos produtos carregados. Com o Sanity, pode virar uma query GROQ com `match`. */
export default function SearchOverlay({ open, onClose, products }) {
  const [term, setTerm] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const results = useMemo(() => {
    const q = term.trim().toLowerCase()
    if (!q) return []
    return products.filter((p) => p.name.toLowerCase().includes(q))
  }, [term, products])

  if (!open) return null

  return (
    <div className="overlay" onClick={onClose}>
      <div className="search" role="dialog" aria-modal="true" aria-label="Buscar" onClick={(e) => e.stopPropagation()}>
        <div className="search__bar">
          <SearchIcon />
          <input
            ref={inputRef}
            type="search"
            placeholder="Buscar peças"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            aria-label="Buscar peças"
          />
          <button type="button" onClick={onClose} aria-label="Fechar busca">
            <CloseIcon />
          </button>
        </div>
        {term && (
          <ul className="search__results">
            {results.length === 0 && <li className="search__empty">Nenhuma peça encontrada.</li>}
            {results.length > 0 && (
              <li>
                <a href={`/catalogo?q=${encodeURIComponent(term.trim())}`} onClick={onClose} className="search__all">
                  <span>Ver todos os resultados no catálogo</span>
                  <span aria-hidden="true">→</span>
                </a>
              </li>
            )}
            {results.map((p) => (
              <li key={p._id}>
                <a href={`/produto/${p.slug}`} onClick={onClose}>
                  <span>{p.name}</span>
                  <span>{formatPrice(p.price)}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
