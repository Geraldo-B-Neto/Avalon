import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'contactPage',
  title: 'Contato',
  type: 'document',
  fields: [
    defineField({ name: 'eyebrow', type: 'string' }),
    defineField({ name: 'title', title: 'Título (uma linha por item)', type: 'array', of: [{ type: 'string' }] }),
    defineField({ name: 'intro', type: 'text', rows: 2 }),
    defineField({
      name: 'subjects',
      title: 'Assuntos do formulário',
      type: 'array',
      of: [{ type: 'object', fields: [
        { name: 'value', title: 'Valor salvo no Supabase', type: 'string' },
        { name: 'label', type: 'string' },
        { name: 'needsOrder', title: 'Pede número do pedido?', type: 'boolean' },
      ] }],
    }),
    defineField({ name: 'seo', type: 'seo' }),
  ],
})
