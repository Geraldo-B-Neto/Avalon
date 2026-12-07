# AVALON — loja

React + CSS + JS (Vite apenas como bundler). Pronto para deploy na Vercel.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Rotas

| Rota | Página | Indexável |
|---|---|---|
| `/` | Home | ✓ |
| `/catalogo` | Catálogo com filtros (`?drop=` `?categoria=` `?ordem=` `?q=`) | ✓ |
| `/drops` · `/drops/:slug` | All Drops e página de cada drop | ✓ |
| `/produto/:slug` | PDP | ✓ |
| `/sobre` · `/contato` | Institucional | ✓ |
| `/guia-de-medidas` | Medidas e cuidados | ✓ |
| `/trocas-e-devolucoes` · `/politica-de-privacidade` · `/termos-de-servico` | Páginas legais | ✓ |
| `/checkout` → `/pedido-confirmado` | Pré-checkout e pós-compra | noindex |
| `/rastrear-pedido` | Rastreamento | noindex |
| `/entrar` (`?modo=criar`) · `/recuperar-senha` | Entrar / Criar conta / Recuperar senha (`?next=` volta para a página de origem) | noindex |
| `/conta` · `/conta/pedidos` · `/conta/pedidos/:id` · `/conta/enderecos` · `/conta/salvos` | Área do cliente (protegida → `/entrar?next=`) | noindex |
| `/404` e rotas desconhecidas | 404 | noindex |

Roteador próprio em `src/router.jsx` (History API). Links `<a href="/...">` viram navegação SPA.
Na Vercel, `vercel.json` reescreve toda rota que não seja `/api/*` ou `/assets/*` para `index.html`
(F5 e links diretos funcionam em qualquer rota) e envia `X-Robots-Tag: noindex` nas rotas privadas.

## Estrutura

```
src/
  pages/        Home, Catalog, Product, About, Contact, Legal, SizeGuide, Checkout, OrderConfirmed, Tracking, Auth, NotFound
  pages/account/ Profile, Orders, OrderDetail, Addresses, Saved
  components/   home/ product/ about/ contact/ catalog/ checkout/ legal/ orders/ account/ concierge/ ui/
                + Header, Footer, ProductTile, BagDrawer, SearchOverlay
  seo/          SEOHead (title/meta/canonical/OG/Twitter/JSON-LD), structuredData, routes (sitemap), config (SITE_URL)
  context/      BagContext (sacola), AuthContext (sessão, perfil, salvos), SiteContext (siteSettings)
  services/     content · sanity · supabase · contact · shipping · orders · checkout (InfinitePay)
                auth (Supabase Auth) · account (perfil/endereços/pedidos/trocas/salvos) · chatService (Concierge) · config
  data/         mocks: products, site, pages, legal, seo, mockContent (home), demoAccount (conta demo)
api/
  checkout.js   único ponto de contato com a InfinitePay (stub)
  chat.js       AVALON Assist com IA (stub 501 — contexto Sanity + pedidos Supabase descrito no arquivo)
  sitemap.js    /sitemap.xml dinâmico (Sanity ou mocks)
public/robots.txt
sanity/schemas/ seo, product, drop, homePage, aboutPage, contactPage, legalPage, siteSettings
supabase/schema.sql  carts, orders, order_items, order_events, track_order(), contact_messages, leads,
                     profiles (+ trigger no cadastro), addresses, wishlist_items, return_requests + RLS por auth.uid()
```

## Onde conectar

| O quê | Onde |
|---|---|
| 📸 Fotos | Campos `image` no Sanity, ou `/public/images` + `src/data/*.js` (procure `📸`). Também `public/og-default.jpg` (1200×630) e `public/logo.png`. |
| Sanity | `VITE_SANITY_*`. Queries em `src/services/sanity.js`; schemas em `sanity/schemas`. Campo `seo` em todos os documentos. |
| Supabase | `VITE_SUPABASE_*` + `supabase/schema.sql`. Sacola, contato, rastreio (`track_order`) e área do cliente. |
| Supabase Auth | `src/services/auth.js` (GoTrue REST, sem SDK). No painel: Auth → URL Configuration → adicionar `{SITE_URL}/recuperar-senha` em Redirect URLs. Pedidos aparecem na conta quando `orders.customer_id` é gravado pelo `api/checkout.js` (token do cliente no header). |
| AVALON Assist | Motor local em `src/services/chatService.js`. Para IA: implementar `api/chat.js` e `VITE_CHAT_API=true` (o front cai no motor local se a API falhar). |
| InfinitePay | `src/services/checkout.js` → `api/checkout.js` (passo a passo no arquivo) + `VITE_CHECKOUT_ENABLED=true`. Webhook de confirmação a criar. |
| Frete | `src/services/shipping.js` (mock por região) → trocar por função serverless Correios/Melhor Envio. |
| SEO | `VITE_SITE_URL`/`SITE_URL` e o domínio em `public/robots.txt`. |

## Modo mock (sem variáveis de ambiente)

- Checkout cria o pedido no `localStorage` e simula o retorno da InfinitePay.
- Rastreio: use o pedido criado no checkout de teste ou `AVL-1001` + `demo@avalon.com.br`.
- Conta: botão **Entrar com conta demo** em `/entrar` (ou `demo@avalon.com.br` / `avalon123`). A conta demo tem
  3 pedidos (aguardando pagamento, em trânsito, entregue com troca aprovada), 2 endereços e 3 peças salvas.
  Cadastros novos também funcionam (ficam no `localStorage`); pedidos feitos logado aparecem em `/conta/pedidos`.
- AVALON Assist: entende medidas/caimento (ex.: "tenho 1,80, oversized"), drops e estoque, prazos, trocas,
  pagamento InfinitePay e rastreio (`AVL-1001` + e-mail/CPF, ou direto pela conta logada).
- Contato: e-mails terminados em `@erro.test` simulam falha.

⚠️ Os textos legais (`src/data/legal.js`) são um modelo alinhado ao CDC e à LGPD — revisar com um advogado
e preencher razão social, CNPJ, endereço e e-mail do encarregado antes de publicar.
