/**
 * SEO das páginas definidas em código. Páginas vindas do Sanity (produto, drop, sobre,
 * contato, legais) usam o campo `seo` do próprio documento, com estes valores como fallback.
 */
export const pageSeo = {
  home: { title: null, description: null },
  catalog: { title: 'Catálogo', description: 'Todas as peças AVALON: camisas Box, Oversized e kits. Filtre por drop, categoria e preço.' },
  drops: { title: 'All Drops', description: 'Os drops AVALON: Scorpion e Kingdoms. Lançamentos limitados de streetwear brasileiro.' },
  about: { title: 'Sobre nós', description: 'Conheça a AVALON: streetwear em drops limitados, feito para quem transforma disciplina em estilo.' },
  contact: { title: 'Contato', description: 'Fale com a AVALON: pedidos, trocas, drops e parcerias. E-mail, redes e formulário de contato.' },
  sizeGuide: { title: 'Guia de Medidas e Cuidados', description: 'Tabela de medidas das modelagens Oversized, Boxy e Regular da AVALON e como cuidar das suas peças e estampas.' },
  checkout: { title: 'Finalizar compra', description: 'Revise seu pedido, escolha o frete e siga para o pagamento seguro.' },
  orderConfirmed: { title: 'Pedido confirmado', description: 'Seu pedido AVALON foi recebido.' },
  tracking: { title: 'Rastrear pedido', description: 'Acompanhe o status e a entrega do seu pedido AVALON.' },
  login: { title: 'Entrar', description: 'Acesse sua conta AVALON para acompanhar pedidos, trocas, endereços e peças salvas.' },
  account: { title: 'Minha conta', description: 'Área do cliente AVALON.' },
  notFound: { title: 'Página não encontrada', description: 'A página que você procurou não existe.' },
}
