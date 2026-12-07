/**
 * Camada de conteúdo: a UI só conversa com este módulo.
 * Cada função tem uma versão síncrona `*Fallback` (mocks) para a primeira renderização
 * e uma versão assíncrona que tenta o Sanity e cai nos mocks em caso de erro.
 */
import { homeMock } from '../data/mockContent'
import { products as mockProducts } from '../data/products'
import { siteSettings as mockSettings } from '../data/site'
import { aboutPage as mockAbout, contactPage as mockContact } from '../data/pages'
import { legalPages } from '../data/legal'
import { DROP_LIST } from '../data/products'
import { isSanityConfigured } from './config'
import {
  ABOUT_QUERY,
  ALL_PRODUCTS_QUERY,
  CONTACT_QUERY,
  DROPS_QUERY,
  LEGAL_QUERY,
  HOME_QUERY,
  PRODUCT_QUERY,
  SETTINGS_QUERY,
  sanityFetch,
} from './sanity'

/** Mescla raso: campos vazios no Studio não apagam o mock (layout nunca quebra). */
const merge = (base, data) =>
  data ? { ...base, ...Object.fromEntries(Object.entries(data).filter(([, v]) => v != null)) } : base

async function fromSanity(query, params, fallback, label) {
  if (!isSanityConfigured) return fallback
  try {
    return await sanityFetch(query, params)
  } catch (err) {
    console.warn(`[content] ${label}: usando mocks —`, err.message)
    return fallback
  }
}

// ── Configurações globais ──────────────────────────────────
export const getSiteSettingsFallback = () => mockSettings
export async function getSiteSettings() {
  return merge(mockSettings, await fromSanity(SETTINGS_QUERY, {}, null, 'settings'))
}

// ── Home ───────────────────────────────────────────────────
export const getHomeFallback = () => homeMock
export async function getHomeContent() {
  return merge(homeMock, await fromSanity(HOME_QUERY, {}, null, 'home'))
}

// ── Produtos / PDP ─────────────────────────────────────────
export function getProductFallback(slug) {
  const product = mockProducts.find((p) => p.slug === slug) || null
  return { product, related: product ? relatedFromList(product, mockProducts) : [] }
}

export async function getProduct(slug) {
  const fallback = getProductFallback(slug)
  const data = await fromSanity(PRODUCT_QUERY, { slug }, null, 'produto')
  if (!data?.product) return fallback
  return { product: data.product, related: data.related || [] }
}

export async function getAllProducts() {
  return (await fromSanity(ALL_PRODUCTS_QUERY, {}, null, 'catálogo')) || mockProducts
}

/** Cross-sell local: mesmo drop primeiro, sem repetir o mesmo modelo, até 4 peças. */
function relatedFromList(product, list) {
  const seen = new Set([product.model])
  const others = list.filter((p) => p.slug !== product.slug)
  const ranked = [...others.filter((p) => p.drop?.slug === product.drop?.slug), ...others]
  const out = []
  for (const p of ranked) {
    if (out.length === 4) break
    if (out.includes(p)) continue
    if (!seen.has(p.model) || out.length >= 2) {
      seen.add(p.model)
      out.push(p)
    }
  }
  return out
}

// ── Sobre / Contato ────────────────────────────────────────
export const getAboutFallback = () => mockAbout
export async function getAboutPage() {
  return merge(mockAbout, await fromSanity(ABOUT_QUERY, {}, null, 'sobre'))
}

export const getContactFallback = () => mockContact
export async function getContactPage() {
  return merge(mockContact, await fromSanity(CONTACT_QUERY, {}, null, 'contato'))
}

// ── Drops ──────────────────────────────────────────────────
export const getDropsFallback = () => DROP_LIST
export async function getDrops() {
  return (await fromSanity(DROPS_QUERY, {}, null, 'drops')) || DROP_LIST
}

// ── Páginas legais ─────────────────────────────────────────
export const getLegalFallback = (slug) => legalPages[slug] || null
export async function getLegalPage(slug) {
  const doc = await fromSanity(LEGAL_QUERY, { slug }, null, 'legal')
  if (!doc) return legalPages[slug] || null
  // Sanity guarda blocos como { kind, text, items } → formato do front (string | {list} | {steps})
  const sections = (doc.sections || []).map((sec) => ({
    ...sec,
    blocks: (sec.blocks || []).map((b) => (b.kind === 'p' ? b.text : { [b.kind]: b.items || [] })),
  }))
  return { ...doc, sections }
}
