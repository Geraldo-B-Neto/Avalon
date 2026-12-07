import { useEffect, useState } from 'react'

/**
 * Renderiza imediatamente com o fallback síncrono (mocks) e troca pelo conteúdo
 * do CMS quando a promessa resolver. `deps` recarrega (ex.: slug da PDP).
 */
export function useContent(load, fallback, deps = []) {
  const [content, setContent] = useState(fallback)

  useEffect(() => {
    let alive = true
    setContent(fallback())
    load().then((data) => alive && setContent(data))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return content
}
