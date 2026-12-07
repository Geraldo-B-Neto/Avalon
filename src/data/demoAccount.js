/**
 * Conta de demonstração (modo mock, sem Supabase) — "Entrar com conta demo".
 * E-mail: demo@avalon.com.br · Senha: avalon123
 * Os pedidos também respondem no /rastrear-pedido e no Concierge.
 */
export const DEMO_USER = { id: 'demo-user', email: 'demo@avalon.com.br', password: 'avalon123' }

export const DEMO_PROFILE = {
  name: 'Cliente Demo',
  email: DEMO_USER.email,
  cpf: '52998224725', // CPF fictício válido (apenas teste)
  phone: '34999990000',
  whatsappOptIn: true,
}

export const DEMO_ADDRESSES = [
  {
    id: 'addr-1',
    label: 'Casa',
    recipient: 'Cliente Demo',
    cep: '01001000',
    street: 'Praça da Sé',
    number: '100',
    complement: 'Apto 12',
    district: 'Sé',
    city: 'São Paulo',
    state: 'SP',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Trabalho',
    recipient: 'Cliente Demo',
    cep: '30130010',
    street: 'Avenida Afonso Pena',
    number: '1500',
    complement: '',
    district: 'Centro',
    city: 'Belo Horizonte',
    state: 'MG',
    isDefault: false,
  },
]

const item = (productId, name, color, size, price, quantity = 1) => ({ productId, slug: productId, name, color, size, price, quantity })

export const DEMO_ORDERS = [
  {
    code: 'AVL-1005',
    userId: DEMO_USER.id,
    email: DEMO_USER.email,
    cpf: DEMO_PROFILE.cpf,
    status: 'awaiting_payment',
    createdAt: '2026-12-05T21:40:00Z',
    carrier: 'Correios · SEDEX',
    trackingCode: null,
    items: [item('camisa-box-01', 'Camisa Box', 'Off-white', 'G', 120)],
    shipping: { label: 'SEDEX', price: 39 },
    paymentUrl: null, // 🔌 link de pagamento InfinitePay gerado no checkout (para "Pagar agora")
    address: DEMO_ADDRESSES[0],
    events: [{ status: 'awaiting_payment', date: '2026-12-05T21:40:00Z' }],
  },
  {
    code: 'AVL-1001',
    userId: DEMO_USER.id,
    email: DEMO_USER.email,
    cpf: DEMO_PROFILE.cpf,
    status: 'in_transit',
    createdAt: '2026-11-28T14:10:00Z',
    carrier: 'Correios · PAC',
    trackingCode: 'AA123456789BR',
    items: [item('camisa-oversized-01', 'Camisa Oversized', 'Preto', 'M', 140)],
    shipping: { label: 'PAC', price: 24 },
    address: DEMO_ADDRESSES[0],
    events: [
      { status: 'received', date: '2026-11-28T14:10:00Z' },
      { status: 'paid', date: '2026-11-28T14:12:00Z' },
      { status: 'preparing', date: '2026-11-29T10:00:00Z' },
      { status: 'shipped', date: '2026-12-01T16:30:00Z', location: 'Patrocínio — MG' },
      { status: 'in_transit', date: '2026-12-03T08:20:00Z', location: 'Belo Horizonte — MG' },
    ],
  },
  {
    code: 'AVL-0987',
    userId: DEMO_USER.id,
    email: DEMO_USER.email,
    cpf: DEMO_PROFILE.cpf,
    status: 'delivered',
    createdAt: '2026-11-12T11:05:00Z',
    carrier: 'Correios · SEDEX',
    trackingCode: 'AB987654321BR',
    items: [
      item('kit-completo-01', 'Kit Completo Camisetas', 'Preto + Off-white', 'M', 250),
      item('camisa-box-02', 'Camisa Box', 'Preto', 'M', 120),
    ],
    shipping: { label: 'SEDEX', price: 39 },
    address: DEMO_ADDRESSES[0],
    events: [
      { status: 'received', date: '2026-11-12T11:05:00Z' },
      { status: 'paid', date: '2026-11-12T11:06:00Z' },
      { status: 'preparing', date: '2026-11-13T09:00:00Z' },
      { status: 'shipped', date: '2026-11-14T15:00:00Z', location: 'Patrocínio — MG' },
      { status: 'in_transit', date: '2026-11-15T07:40:00Z', location: 'São Paulo — SP' },
      { status: 'delivered', date: '2026-11-17T13:25:00Z', location: 'São Paulo — SP' },
    ],
  },
]

export const DEMO_RETURNS = [
  {
    id: 'RT-0001',
    orderCode: 'AVL-0987',
    type: 'troca',
    items: [{ name: 'Camisa Box', size: 'M', desiredSize: 'G' }],
    reason: 'Tamanho pequeno',
    notes: 'Prefiro um caimento mais solto.',
    status: 'approved',
    createdAt: '2026-11-20T10:00:00Z',
  },
]

export const DEMO_WISHLIST = ['camisa-oversized-02', 'kit-completo-02', 'camisa-box-03']
