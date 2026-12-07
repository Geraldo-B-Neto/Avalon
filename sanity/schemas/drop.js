import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'drop',
  title: 'Drop',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Título (ex.: SCORPION)', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'slug', type: 'slug', options: { source: 'title' }, validation: (r) => r.required() }),
    defineField({ name: 'number', title: 'Número do drop', type: 'number' }),
    defineField({ name: 'tagline', title: 'Assinatura (ex.: Feitos para os fortes)', type: 'string' }),
    defineField({ name: 'description', title: 'Descrição (página /drops/slug)', type: 'text', rows: 3 }),
    defineField({ name: 'seo', type: 'seo' }),
    defineField({ name: 'ticker', title: 'Faixa (ticker)', type: 'array', of: [{ type: 'string' }] }),
    defineField({ name: 'tagline', title: 'Frase de impacto (uma linha por item)', type: 'array', of: [{ type: 'string' }] }),
    defineField({ name: 'ctaLabel', title: 'Texto do botão', type: 'string' }),
    defineField({
      name: 'image',
      title: 'Foto oficial',
      type: 'image',
      options: { hotspot: true },
      fields: [{ name: 'alt', type: 'string' }],
    }),
  ],
})
