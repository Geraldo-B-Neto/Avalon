/**
 * Vercel Serverless Function — POST /api/checkout
 * Único ponto do sistema que conversa com a InfinitePay (pagamento EXTERNO ao site).
 *
 * Recebe (src/services/checkout.js):
 *   { cartId, items: [{ productId, color, size, quantity }], customer: { name, email, cpf, phone },
 *     address: { cep, street, number, complement, district, city, state }, shippingMethod }
 *
 * Passos a implementar:
 *   1. Buscar PREÇOS e estoque no Sanity pelo productId — nunca confiar em valores do navegador.
 *   2. Recalcular o frete no servidor (Correios / Melhor Envio) para `shippingMethod`.
 *   3. Criar o pedido em `orders` + `order_items` + `order_events('received')` no Supabase
 *      (SUPABASE_SERVICE_ROLE_KEY, só no servidor), gerando `order_number` (ex.: AVL-000123).
 *   4. Criar o link de checkout da InfinitePay com INFINITEPAY_HANDLE, itens em centavos,
 *      order_nsu = order_number e redirect_url = `${SITE_URL}/pedido-confirmado?pedido=${order_number}`.
 *      → Confira endpoint e payload exatos na documentação atual da InfinitePay.
 *   5. Responder { orderCode, url }.
 *   Um webhook separado (ex.: api/infinitepay-webhook.js) deve confirmar o pagamento e
 *   inserir order_events('paid'), atualizando orders.status.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  return res.status(501).json({ error: 'Checkout InfinitePay ainda não implementado.' })
}
