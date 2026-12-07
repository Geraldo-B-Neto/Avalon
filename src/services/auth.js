/**
 * Autenticação — única camada que fala com o provedor de login.
 *
 * 🔌 Supabase Auth (GoTrue REST, sem dependências) quando VITE_SUPABASE_* estiver definido:
 *    POST /auth/v1/token?grant_type=password  → entrar
 *    POST /auth/v1/signup                      → criar conta (trigger cria a linha em `profiles`)
 *    POST /auth/v1/recover                     → e-mail de redefinição (redirect → /recuperar-senha)
 *    PUT  /auth/v1/user                        → trocar senha/e-mail do usuário logado
 *    POST /auth/v1/token?grant_type=refresh_token → renovar sessão
 *    No painel do Supabase: Auth → URL Configuration → adicione {SITE_URL}/recuperar-senha
 *    em "Redirect URLs".
 *
 * 🧪 Mock (sem env): usuários no localStorage, já com a conta demo
 *    (demo@avalon.com.br / avalon123). Senhas em texto puro SÓ porque é demonstração local —
 *    nunca faça isso com dados reais.
 *
 * Sessão salva em localStorage `avalon.session`: { user: { id, email, name }, accessToken,
 * refreshToken, expiresAt, mock }.
 */
import { isSupabaseConfigured, supabaseConfig } from './config'
import { DEMO_PROFILE, DEMO_USER } from '../data/demoAccount'

const SESSION_KEY = 'avalon.session'
const USERS_KEY = 'avalon.users.mock'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

export class AuthError extends Error {}

// ── Sessão local ───────────────────────────────────────────
export function readSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY)) || null
  } catch {
    return null
  }
}
function writeSession(session) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  else localStorage.removeItem(SESSION_KEY)
  return session
}

// ── Supabase GoTrue ────────────────────────────────────────
async function gotrue(path, { method = 'POST', body, token } = {}) {
  const res = await fetch(`${supabaseConfig.url}/auth/v1/${path}`, {
    method,
    headers: {
      apikey: supabaseConfig.anonKey,
      Authorization: `Bearer ${token || supabaseConfig.anonKey}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new AuthError(translate(data.error_description || data.msg || data.message || `Auth ${res.status}`))
  return data
}

const translate = (msg) =>
  /invalid login/i.test(msg) ? 'E-mail ou senha incorretos.'
  : /already registered|already exists/i.test(msg) ? 'Já existe uma conta com este e-mail.'
  : /email not confirmed/i.test(msg) ? 'Confirme seu e-mail pelo link que enviamos antes de entrar.'
  : /password/i.test(msg) ? 'A senha precisa ter pelo menos 8 caracteres.'
  : 'Não foi possível concluir agora. Tente novamente.'

const fromGotrue = (data) =>
  writeSession({
    user: { id: data.user.id, email: data.user.email, name: data.user.user_metadata?.name || '' },
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: Date.now() + data.expires_in * 1000,
    mock: false,
  })

// ── Mock ───────────────────────────────────────────────────
function readUsers() {
  let users = []
  try {
    users = JSON.parse(localStorage.getItem(USERS_KEY)) || []
  } catch { /* vazio */ }
  if (!users.some((u) => u.id === DEMO_USER.id)) users.unshift({ ...DEMO_USER, name: DEMO_PROFILE.name })
  return users
}
const writeUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users))
const mockSession = (u) => writeSession({ user: { id: u.id, email: u.email, name: u.name }, accessToken: null, refreshToken: null, expiresAt: null, mock: true })

// ── API pública ────────────────────────────────────────────
export async function signIn({ email, password }) {
  const mail = email.trim().toLowerCase()
  if (isSupabaseConfigured) return fromGotrue(await gotrue('token?grant_type=password', { body: { email: mail, password } }))
  await wait(500)
  const user = readUsers().find((u) => u.email === mail && u.password === password)
  if (!user) throw new AuthError('E-mail ou senha incorretos.')
  return mockSession(user)
}

/** Atalho de apresentação: entra direto na conta demo (só no modo mock). */
export const signInDemo = () => signIn({ email: DEMO_USER.email, password: DEMO_USER.password })

/** Retorna a sessão, ou `null` quando o Supabase exige confirmação por e-mail. */
export async function signUp({ name, email, password }) {
  const mail = email.trim().toLowerCase()
  if (isSupabaseConfigured) {
    const data = await gotrue('signup', { body: { email: mail, password, data: { name } } })
    return data.access_token ? fromGotrue(data) : null
  }
  await wait(500)
  const users = readUsers()
  if (users.some((u) => u.email === mail)) throw new AuthError('Já existe uma conta com este e-mail.')
  const user = { id: `user-${Date.now().toString(36)}`, email: mail, password, name: name.trim() }
  writeUsers([...users, user])
  return mockSession(user)
}

export async function requestPasswordReset(email) {
  const mail = email.trim().toLowerCase()
  if (isSupabaseConfigured) {
    const redirectTo = `${window.location.origin}/recuperar-senha`
    await gotrue(`recover?redirect_to=${encodeURIComponent(redirectTo)}`, { body: { email: mail } })
    return
  }
  await wait(600) // mock: sempre "envia" (não revelamos se o e-mail existe)
}

/**
 * Nova senha a partir do link de recuperação do Supabase
 * (/recuperar-senha#access_token=…&type=recovery).
 */
export async function completePasswordReset(accessToken, password) {
  if (!isSupabaseConfigured) return
  await gotrue('user', { method: 'PUT', token: accessToken, body: { password } })
}

/** Troca de senha logado: confirma a senha atual antes de aplicar a nova. */
export async function changePassword(session, { current, next }) {
  if (isSupabaseConfigured) {
    await gotrue('token?grant_type=password', { body: { email: session.user.email, password: current } })
    await gotrue('user', { method: 'PUT', token: session.accessToken, body: { password: next } })
    return
  }
  await wait(400)
  const users = readUsers()
  const user = users.find((u) => u.id === session.user.id)
  if (!user || user.password !== current) throw new AuthError('Senha atual incorreta.')
  writeUsers(users.map((u) => (u.id === user.id ? { ...u, password: next } : u)))
}

/** Troca de e-mail de login. No Supabase dispara confirmação nos dois endereços. */
export async function changeEmail(session, email) {
  const mail = email.trim().toLowerCase()
  if (mail === session.user.email) return session
  if (isSupabaseConfigured) {
    await gotrue('user', { method: 'PUT', token: session.accessToken, body: { email: mail } })
    return session // o e-mail só muda após a confirmação
  }
  const users = readUsers()
  if (users.some((u) => u.email === mail && u.id !== session.user.id)) throw new AuthError('Já existe uma conta com este e-mail.')
  writeUsers(users.map((u) => (u.id === session.user.id ? { ...u, email: mail } : u)))
  return writeSession({ ...session, user: { ...session.user, email: mail } })
}

export async function signOut(session) {
  if (isSupabaseConfigured && session?.accessToken) {
    await gotrue('logout', { token: session.accessToken }).catch(() => {})
  }
  writeSession(null)
}

/** Renova o token do Supabase se faltar menos de 1 min para expirar. */
export async function ensureFreshSession(session) {
  if (!session || session.mock || !isSupabaseConfigured) return session
  if (session.expiresAt - Date.now() > 60_000) return session
  try {
    return fromGotrue(await gotrue('token?grant_type=refresh_token', { body: { refresh_token: session.refreshToken } }))
  } catch {
    writeSession(null)
    return null
  }
}
