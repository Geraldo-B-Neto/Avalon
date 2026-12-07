/** Configurações globais (siteSettings do Sanity) disponíveis para qualquer componente. */
import { createContext, useContext } from 'react'
import { siteSettings } from '../data/site'

const SiteContext = createContext(siteSettings)
export const SiteProvider = SiteContext.Provider
export const useSite = () => useContext(SiteContext)
