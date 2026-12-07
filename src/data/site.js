/**
 * Configurações globais e políticas da loja — Sanity: siteSettings (sanity/schemas/siteSettings.js).
 * ⚠️ E-mail, CNPJ, horários e textos de política são PROVISÓRIOS: substituir pelos reais.
 */
export const siteSettings = {
  companyName: 'AVALON',
  cnpj: '00.000.000/0001-00',
  email: 'contato@avalon.com.br',
  dpoEmail: 'privacidade@avalon.com.br', // encarregado de dados (LGPD)
  address: 'Patrocínio — MG', // endereço completo da empresa (para as páginas legais)
  instagramHandle: '@avalon',
  serviceHours: ['Segunda a sexta · 9h às 18h', 'Sábado · 9h às 13h'],
  socials: [
    { network: 'instagram', label: 'Instagram', url: '#' },
    { network: 'threads', label: 'Threads', url: '#' },
    { network: 'whatsapp', label: 'WhatsApp', url: '#' },
  ],
  paymentMethods: ['Pix', 'Visa', 'Mastercard', 'Elo', 'Amex'],

  // SEO padrão (Sanity: siteSettings.seo). Cada página pode sobrescrever.
  seo: {
    siteName: 'AVALON',
    defaultTitle: 'AVALON — Streetwear em drops limitados',
    defaultDescription: 'AVALON: streetwear brasileiro em drops limitados. Camisas Box, Oversized e kits dos drops Scorpion e Kingdoms. Feitos para os fortes.',
    ogImage: '/og-default.jpg', // 📸 imagem 1200x630 para compartilhamento (enviar depois)
    twitterHandle: '',
    locale: 'pt_BR',
  },

  // Resumo exibido na PDP (abaixo do botão de compra)
  purchaseInfo: [
    { label: 'Envio', text: 'Para todo o Brasil. Prazo e frete calculados no checkout.' },
    { label: 'Trocas', text: 'Arrependimento em até 7 dias e troca de tamanho em até 30 dias. Veja a política completa.', href: '/trocas-e-devolucoes' },
    { label: 'Pagamento', text: 'Checkout externo e seguro via InfinitePay (Pix ou cartão) — em implantação.' },
  ],

  // FAQ compartilhado (PDP e Contato). `id` vira âncora: /contato#faq-trocas
  faq: [
    {
      id: 'tamanhos',
      q: 'Como escolho meu tamanho?',
      a: 'Use o guia de medidas da peça e compare com uma camiseta que você já tem. As modelagens Box e Oversized vestem maiores por proposta.',
    },
    {
      id: 'prazos',
      q: 'Qual o prazo de envio?',
      a: 'Os pedidos são postados em até 3 dias úteis após a confirmação do pagamento. O prazo de entrega depende do CEP e é mostrado no checkout.',
    },
    {
      id: 'trocas',
      q: 'Como funcionam trocas e devoluções?',
      a: 'Você pode desistir da compra em até 7 dias corridos após o recebimento (direito de arrependimento) e trocar o tamanho em até 30 dias. A peça deve estar sem uso, com a tag e a embalagem. Veja a política completa em Trocas e Devoluções.',
    },
    {
      id: 'pagamento',
      q: 'Quais as formas de pagamento?',
      a: 'O pagamento é feito em ambiente externo e seguro da InfinitePay, via Pix ou cartão de crédito. Você é redirecionado ao finalizar a sacola.',
    },
  ],
}
