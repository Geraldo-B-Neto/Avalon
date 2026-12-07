import { CATEGORIES } from '../../data/products'

export const SORTS = [
  { value: 'lancamentos', label: 'Lançamentos' },
  { value: 'menor-preco', label: 'Menor preço' },
  { value: 'maior-preco', label: 'Maior preço' },
]

function Toggle({ legend, options, value, onChange }) {
  return (
    <fieldset className="filters__group">
      <legend className="eyebrow">{legend}</legend>
      <div className="filters__options">
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

/** Barra de filtros: drop, categoria, ordenação e busca ativa. Estado vive na URL. */
export default function CatalogFilters({ drops, drop, category, sort, query, count, onChange }) {
  return (
    <div className="filters" role="search" aria-label="Filtrar catálogo">
      <Toggle
        legend="Drop"
        value={drop}
        onChange={(v) => onChange({ drop: v })}
        options={[{ value: 'todos', label: 'Todos' }, ...drops.map((d) => ({ value: d.slug, label: d.title }))]}
      />
      <Toggle
        legend="Categoria"
        value={category}
        onChange={(v) => onChange({ categoria: v })}
        options={[{ value: 'todas', label: 'Todas' }, ...CATEGORIES]}
      />
      <div className="filters__group filters__sort">
        <label className="eyebrow" htmlFor="sort">Ordenar</label>
        <select id="sort" value={sort} onChange={(e) => onChange({ ordem: e.target.value })}>
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <p className="filters__count eyebrow" aria-live="polite">
        {query && (
          <button type="button" className="filters__query" onClick={() => onChange({ q: '' })} aria-label={`Limpar busca ${query}`}>
            “{query}” ×
          </button>
        )}
        {count} {count === 1 ? 'peça' : 'peças'}
      </p>
    </div>
  )
}
