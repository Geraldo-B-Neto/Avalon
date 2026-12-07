import { defineArrayMember, defineField, defineType } from 'sanity'

const photo = { type: 'image', options: { hotspot: true }, fields: [{ name: 'alt', title: 'Texto alternativo', type: 'string' }] }

export default defineType({
  name: 'product',
  title: 'Produto',
  type: 'document',
  groups: [
    { name: 'compra', title: 'Compra', default: true },
    { name: 'midia', title: 'Fotos' },
    { name: 'conteudo', title: 'Conteúdo' },
  ],
  fields: [
    defineField({ name: 'name', title: 'Nome', type: 'string', group: 'compra', validation: (r) => r.required() }),
    defineField({ name: 'slug', type: 'slug', group: 'compra', options: { source: 'name' }, validation: (r) => r.required() }),
    defineField({ name: 'model', title: 'Modelo (agrupa variações no cross-sell)', type: 'string', group: 'compra', options: { list: ['box', 'oversized', 'kit'] } }),
    defineField({ name: 'category', title: 'Categoria', type: 'string', group: 'compra', options: { list: [{ title: 'Camisas', value: 'camisas' }, { title: 'Kits', value: 'kits' }] } }),
    defineField({ name: 'fit', title: 'Modelagem', type: 'string', group: 'compra', options: { list: ['Oversized', 'Boxy', 'Regular'] } }),
    defineField({ name: 'releasedAt', title: 'Data de lançamento', type: 'date', group: 'compra' }),
    defineField({ name: 'price', title: 'Preço (R$)', type: 'number', group: 'compra', validation: (r) => r.required().positive() }),
    defineField({ name: 'drop', type: 'reference', to: [{ type: 'drop' }], group: 'compra' }),
    defineField({
      name: 'sizes',
      title: 'Tamanhos',
      type: 'array',
      group: 'compra',
      of: [{ type: 'string' }],
      options: { list: ['P', 'M', 'G', 'GG', 'Único'] },
    }),
    defineField({ name: 'inStock', title: 'Em estoque', type: 'boolean', group: 'compra', initialValue: true }),

    defineField({ ...photo, name: 'image', title: 'Foto de capa (grid e cross-sell)', group: 'midia' }),
    defineField({
      name: 'colors',
      title: 'Cores / variantes',
      type: 'array',
      group: 'midia',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            { name: 'name', title: 'Nome da cor', type: 'string', validation: (r) => r.required() },
            { name: 'value', title: 'Cor do seletor (CSS: #151515 ou linear-gradient)', type: 'string' },
            {
              name: 'gallery',
              title: 'Galeria (frente, costas, detalhe, look)',
              type: 'array',
              of: [
                {
                  type: 'object',
                  fields: [
                    { name: 'label', type: 'string', options: { list: ['Frente', 'Costas', 'Detalhe', 'Look'] } },
                    { name: 'ratio', type: 'string', initialValue: '4 / 5' },
                    { ...photo, name: 'image' },
                  ],
                },
              ],
            },
          ],
        }),
      ],
    }),

    defineField({ name: 'headline', title: 'Frase de abertura', type: 'string', group: 'conteudo' }),
    defineField({ name: 'description', title: 'Texto editorial (um parágrafo por item)', type: 'array', of: [{ type: 'text', rows: 3 }], group: 'conteudo' }),
    defineField({
      name: 'specs',
      title: 'Ficha técnica',
      type: 'array',
      group: 'conteudo',
      of: [{ type: 'object', fields: [{ name: 'label', type: 'string' }, { name: 'value', type: 'text', rows: 2 }] }],
    }),
    defineField({ name: 'includes', title: 'O que acompanha', type: 'array', of: [{ type: 'string' }], group: 'conteudo' }),
    defineField({
      name: 'sizeGuide',
      title: 'Guia de medidas',
      type: 'object',
      group: 'conteudo',
      fields: [
        { name: 'columns', type: 'array', of: [{ type: 'string' }] },
        { name: 'rows', type: 'array', of: [{ type: 'object', fields: [{ name: 'cells', type: 'array', of: [{ type: 'string' }] }] }] },
        { name: 'note', type: 'string' },
      ],
    }),
    defineField({ name: 'seo', type: 'seo', group: 'conteudo' }),
  ],
  // SEO: <SEOHead /> + JSON-LD Product/Offer na PDP
  // (campo adicionado no fim para não poluir os grupos principais)
  preview: { select: { title: 'name', subtitle: 'price', media: 'image' } },
})
