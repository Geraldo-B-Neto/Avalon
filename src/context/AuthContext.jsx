/**
 * Estado global de autenticação + perfil + lista de desejos.
 * A UI só conversa com este contexto; quem fala com Supabase/mock são services/auth.js
 * e services/account.js.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as auth from '../services/auth'
import { getProfile, getWishlist, setWishlisted, updateProfile } from '../services/account'
import { useRouter } from '../router'

const AuthContext = createContext(null)

/** Só aceita caminhos internos em ?next= (evita open redirect). */
export const safeNext = (next, fallback = '/conta') => (next && /^\/(?!\/)/.test(next) ? next : fallback)

export function AuthProvider({ children }) {
  const { navigate, path, search } = useRouter()
  const [session, setSession] = useState(auth.readSession)
  const [profile, setProfile] = useState(null)
  const [wishlist, setWishlist] = useState([])

  // Renova o token (Supabase) e carrega perfil + salvos ao entrar
  useEffect(() => {
    if (!session) {
      setProfile(null)
      setWishlist([])
      return
    }
    let alive = true
    ;(async () => {
      const fresh = await auth.ensureFreshSession(session)
      if (!alive) return
      if (!fresh) return setSession(null)
      if (fresh !== session) return setSession(fresh)
      const [p, w] = await Promise.all([getProfile(fresh), getWishlist(fresh)]).catch(() => [null, []])
      if (alive) {
        setProfile(p)
        setWishlist(w)
      }
    })()
    return () => {
      alive = false
    }
  }, [session])

  // Login/logout em outra aba
  useEffect(() => {
    const onStorage = (e) => e.key === 'avalon.session' && setSession(auth.readSession())
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const signIn = useCallback(async (creds) => setSession(await auth.signIn(creds)), [])
  const signInDemo = useCallback(async () => setSession(await auth.signInDemo()), [])
  const signUp = useCallback(async (data) => {
    const s = await auth.signUp(data)
    if (s) setSession(s)
    return s
  }, [])
  const signOut = useCallback(async () => {
    await auth.signOut(session)
    setSession(null)
    navigate('/')
  }, [session, navigate])

  const saveProfile = useCallback(
    async (next) => {
      const s = await auth.changeEmail(session, next.email)
      setSession(s)
      const saved = await updateProfile(s, next)
      setProfile(saved)
      return saved
    },
    [session],
  )

  const changePassword = useCallback((pw) => auth.changePassword(session, pw), [session])

  const isSaved = useCallback((slug) => wishlist.includes(slug), [wishlist])

  /** Logado: alterna o item. Deslogado: leva ao login e volta para a página atual. */
  const toggleSaved = useCallback(
    async (slug) => {
      if (!session) {
        navigate(`/entrar?next=${encodeURIComponent(path + search)}`)
        return
      }
      const saved = !wishlist.includes(slug)
      setWishlist((w) => (saved ? [slug, ...w] : w.filter((s) => s !== slug))) // otimista
      try {
        await setWishlisted(session, slug, saved)
      } catch {
        setWishlist((w) => (saved ? w.filter((s) => s !== slug) : [slug, ...w]))
      }
    },
    [session, wishlist, navigate, path, search],
  )

  const user = session?.user || null
  const value = useMemo(
    () => ({
      session,
      user,
      profile,
      displayName: (profile?.name || user?.name || user?.email || '').split(/[\s@]/)[0],
      isMock: Boolean(session?.mock),
      signIn, signInDemo, signUp, signOut, saveProfile, changePassword,
      wishlist, isSaved, toggleSaved,
    }),
    [session, user, profile, signIn, signInDemo, signUp, signOut, saveProfile, changePassword, wishlist, isSaved, toggleSaved],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth precisa estar dentro de <AuthProvider>')
  return ctx
}
