// Leitura centralizada das variáveis de ambiente (ver .env.example).
const env = import.meta.env

export const sanityConfig = {
  projectId: env.VITE_SANITY_PROJECT_ID,
  dataset: env.VITE_SANITY_DATASET || 'production',
  apiVersion: env.VITE_SANITY_API_VERSION || '2025-02-19',
}
export const isSanityConfigured = Boolean(sanityConfig.projectId)

export const supabaseConfig = {
  url: env.VITE_SUPABASE_URL,
  anonKey: env.VITE_SUPABASE_ANON_KEY,
}
export const isSupabaseConfigured = Boolean(supabaseConfig.url && supabaseConfig.anonKey)

export const isCheckoutEnabled = env.VITE_CHECKOUT_ENABLED === 'true'
