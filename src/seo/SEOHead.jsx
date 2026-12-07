/**
 * <SEOHead /> — gerencia <title>, description, canonical, robots, Open Graph,
 * Twitter Cards e JSON-LD da rota atual.
 *
 * 🔌 Sanity: passe o objeto `seo` do documento (title, description, image, noIndex) em `seo`.
 *    Os padrões vêm de siteSettings.seo.
 *
 * Observação: o Google renderiza JavaScript e lê estas tags. Robôs de redes sociais
 * (WhatsApp, Instagram, X) NÃO executam JS e enxergam só as tags fixas do index.html —
 * para prévias por página, adicione pré-renderização ou um middleware de borda na Vercel.
 */
import { useEffect } from 'react'
import { useSite } from '../context/SiteContext'
import { useRouter } from '../router'
import { absoluteUrl } from './config'

function upsert(selector, create) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = create()
    el.setAttribute('data-seo', '')
    document.head.appendChild(el)
  }
  return el
}

function setMeta(attr, key, content) {
  const el = upsert(`meta[${attr}="${key}"]`, () => {
    const m = document.createElement('meta')
    m.setAttribute(attr, key)
    return m
  })
  el.setAttribute('content', content ?? '')
}

function setCanonical(href) {
  const el = upsert('link[rel="canonical"]', () => {
    const l = document.createElement('link')
    l.rel = 'canonical'
    return l
  })
  el.href = href
}

function setJsonLd(data) {
  const existing = document.getElementById('seo-jsonld')
  if (!data || (Array.isArray(data) && !data.length)) return existing?.remove()
  const el = existing || Object.assign(document.createElement('script'), { id: 'seo-jsonld', type: 'application/ld+json' })
  el.textContent = JSON.stringify(Array.isArray(data) && data.length === 1 ? data[0] : data)
  if (!existing) document.head.appendChild(el)
}

export default function SEOHead({ title, description, path, image, type = 'website', noindex = false, jsonLd, seo }) {
  const settings = useSite()
  const { path: currentPath } = useRouter()
  const defaults = settings.seo

  const finalTitle = seo?.title || title
  const fullTitle = finalTitle ? `${finalTitle} — ${defaults.siteName}` : defaults.defaultTitle
  const desc = seo?.description || description || defaults.defaultDescription
  const url = absoluteUrl(path ?? currentPath) // canonical sem query string (filtros não duplicam páginas)
  const img = absoluteUrl(seo?.image?.url || image || defaults.ogImage)
  const robots = noindex || seo?.noIndex ? 'noindex, follow' : 'index, follow, max-image-preview:large'
  const ld = JSON.stringify(jsonLd ?? null)

  useEffect(() => {
    document.title = fullTitle
    setMeta('name', 'description', desc)
    setMeta('name', 'robots', robots)
    setCanonical(url)

    setMeta('property', 'og:type', type)
    setMeta('property', 'og:site_name', defaults.siteName)
    setMeta('property', 'og:locale', defaults.locale)
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', desc)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:image', img)

    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', fullTitle)
    setMeta('name', 'twitter:description', desc)
    setMeta('name', 'twitter:image', img)
    if (defaults.twitterHandle) setMeta('name', 'twitter:site', defaults.twitterHandle)

    setJsonLd(JSON.parse(ld))
  }, [fullTitle, desc, robots, url, type, img, ld, defaults])

  return null
}
