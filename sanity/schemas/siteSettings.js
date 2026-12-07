import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'siteSettings',
  title: 'Configurações do site',
  type: 'document',
  fields: [
    defineField({ name: 'companyName', title: 'Razão social', type: 'string' }),
    defineField({ name: 'cnpj', type: 'string' }),
    defineField({ name: 'email', title: 'E-mail oficial', type: 'string', validation: (r) => r.email() }),
    defineField({ name: 'dpoEmail', title: 'E-mail do encarregado (LGPD)', type: 'string', validation: (r) => r.email() }),
    defineField({ name: 'address', title: 'Endereço da empresa', type: 'string' }),
    defineField({ name: 'instagramHandle', type: 'string' }),
    defineField({ name: 'serviceHours', title: 'Horário de atendimento', type: 'array', of: [{ type: 'string' }] }),
    defineField({
      name: 'socials',
      type: 'array',
      of: [{ type: 'object', fields: [
        { name: 'network', type: 'string', options: { list: ['instagram', 'threads', 'whatsapp'] } },
        { name: 'label', type: 'string' },
        { name: 'url', type: 'url', validation: (r) => r.uri({ scheme: ['https', 'http'] }) },
      ] }],
    }),
    defineField({
      name: 'seo',
      title: 'SEO padrão',
      type: 'object',
      fields: [
        { name: 'siteName', type: 'string' },
        { name: 'defaultTitle', type: 'string' },
        { name: 'defaultDescription', type: 'text', rows: 3 },
        { name: 'ogImage', title: 'Imagem padrão de compartilhamento (1200×630)', type: 'image' },
        { name: 'twitterHandle', type: 'string' },
        { name: 'locale', type: 'string', initialValue: 'pt_BR' },
      ],
    }),
    defineField({ name: 'paymentMethods', title: 'Meios de pagamento', type: 'array', of: [{ type: 'string' }] }),
    defineField({
      name: 'purchaseInfo',
      title: 'Informações de compra (PDP)',
      type: 'array',
      of: [{ type: 'object', fields: [{ name: 'label', type: 'string' }, { name: 'text', type: 'text', rows: 2 }, { name: 'href', title: 'Link (opcional)', type: 'string' }] }],
    }),
    defineField({
      name: 'faq',
      title: 'FAQ (PDP e Contato)',
      type: 'array',
      of: [{ type: 'object', fields: [
        { name: 'id', title: 'Âncora (ex.: trocas)', type: 'slug' },
        { name: 'q', title: 'Pergunta', type: 'string' },
        { name: 'a', title: 'Resposta', type: 'text', rows: 3 },
      ] }],
    }),
  ],
})
