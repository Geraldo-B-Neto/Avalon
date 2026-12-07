import { defineArrayMember, defineField, defineType } from 'sanity'

/** Páginas legais: Trocas e Devoluções, Privacidade, Termos. Query: LEGAL_QUERY. */
export default defineType({
  name: 'legalPage',
  title: 'Página legal',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: { source: 'title' },
      description: 'Use: trocas-e-devolucoes, politica-de-privacidade ou termos-de-servico',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'eyebrow', title: 'Rótulo (ex.: Privacy Policy)', type: 'string' }),
    defineField({ name: 'updatedAt', title: 'Última atualização', type: 'date', validation: (r) => r.required() }),
    defineField({ name: 'intro', type: 'text', rows: 3 }),
    defineField({
      name: 'sections',
      title: 'Cláusulas',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            { name: 'title', type: 'string', validation: (r) => r.required() },
            { name: 'anchor', title: 'Âncora', type: 'slug', options: { source: (_, ctx) => ctx.parent?.title } },
            {
              name: 'blocks',
              type: 'array',
              of: [
                {
                  type: 'object',
                  fields: [
                    { name: 'kind', type: 'string', options: { list: [{ title: 'Parágrafo', value: 'p' }, { title: 'Lista', value: 'list' }, { title: 'Passo a passo', value: 'steps' }] }, initialValue: 'p' },
                    { name: 'text', type: 'text', rows: 4, hidden: ({ parent }) => parent?.kind !== 'p' },
                    { name: 'items', type: 'array', of: [{ type: 'text', rows: 2 }], hidden: ({ parent }) => parent?.kind === 'p' },
                  ],
                  preview: { select: { title: 'text', subtitle: 'kind' } },
                },
              ],
            },
          ],
        }),
      ],
    }),
    defineField({ name: 'seo', type: 'seo' }),
  ],
})
