/**
 * Vercel Serverless Function — POST /api/chat  (AVALON Assist com IA)
 * Ativado no front por VITE_CHAT_API=true (src/services/chatService.js). Enquanto isso,
 * o Concierge responde com o motor local e este endpoint devolve 501.
 *
 * Recebe:
 *   { messages: [{ role: 'user' | 'assistant', text }], userId: string | null }
 *   Header opcional Authorization: Bearer <access token do Supabase> (cliente logado).
 *
 * Responde (mesmo formato do motor local):
 *   { text, links?: [{ label, href, external? }], chips?: string[],
 *     products?: [{ slug, name, price, drop, inStock }], state?: object }
 *
 * Passos a implementar (provedor de LLM à sua escolha; chave só no servidor, ex.: CHAT_API_KEY):
 *   1. Contexto de marca e catálogo — Sanity (CDN, só leitura):
 *        ALL_PRODUCTS_QUERY (nome, preço, fit, drop, inStock, sizeGuide, specs),
 *        DROPS_QUERY, siteSettings.faq e legalPage "trocas-e-devolucoes".
 *      Cacheie esse contexto (ex.: 5 min) — ele muda pouco.
 *   2. Pedidos — Supabase:
 *        • com Authorization: valide o token (GET /auth/v1/user) e leia `orders` do próprio
 *          usuário usando ESSE token (RLS "own orders read"), nunca a service role;
 *        • sem login: só a RPC track_order(código, e-mail/CPF) que o próprio cliente informar.
 *   3. Prompt de sistema: tom editorial AVALON, respostas curtas em pt-BR, nunca inventar
 *      prazos/preços/estoque fora do contexto, oferecer /contato ou WhatsApp quando não souber.
 *      Use tool calling (ex.: `track_order`, `search_products`) em vez de despejar tudo no prompt.
 *   4. Mapear a saída do modelo para o formato acima (links internos relativos: /produto/slug…).
 *   5. Limitar abuso: rate limit por IP/usuário e tamanho máximo do histórico (o front envia ≤ 12).
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  return res.status(501).json({ error: 'AVALON Assist com IA ainda não implementado — o front usa o motor local.' })
}
