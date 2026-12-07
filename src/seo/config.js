/** URL pública do site. Defina VITE_SITE_URL na Vercel (ex.: https://www.avalon.com.br). */
export const SITE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '')

export const absoluteUrl = (pathOrUrl = '/') =>
  /^https?:\/\//.test(pathOrUrl) ? pathOrUrl : `${SITE_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`
