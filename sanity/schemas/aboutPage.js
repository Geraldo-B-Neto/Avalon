import { defineField, defineType } from 'sanity'

const photo = { type: 'image', options: { hotspot: true }, fields: [{ name: 'alt', type: 'string' }] }
const block = (name, title) =>
  defineField({
    name,
    title,
    type: 'object',
    fields: [
      { name: 'eyebrow', type: 'string' },
      { name: 'title', type: 'string' },
      { name: 'paragraphs', type: 'array', of: [{ type: 'text', rows: 3 }] },
      { ...photo, name: 'image' },
    ],
  })

export default defineType({
  name: 'aboutPage',
  title: 'Sobre nós',
  type: 'document',
  fields: [
    defineField({
      name: 'hero',
      type: 'object',
      fields: [
        { name: 'eyebrow', type: 'string' },
        { name: 'title', title: 'Título (uma linha por item)', type: 'array', of: [{ type: 'string' }] },
        { name: 'intro', type: 'text', rows: 3 },
        { ...photo, name: 'image' },
      ],
    }),
    block('story', 'Nossa história'),
    block('vision', 'Visão criativa'),
    defineField({
      name: 'pillars',
      title: 'Pilares',
      type: 'array',
      of: [{ type: 'object', fields: [{ name: 'title', type: 'string' }, { name: 'text', type: 'text', rows: 2 }] }],
    }),
    defineField({ name: 'quote', type: 'object', fields: [{ name: 'text', type: 'string' }, { name: 'attribution', type: 'string' }] }),
    defineField({
      name: 'universe',
      type: 'object',
      fields: [
        { name: 'eyebrow', type: 'string' },
        { name: 'title', type: 'string' },
        { name: 'text', type: 'text', rows: 3 },
        {
          name: 'drops',
          type: 'array',
          of: [{ type: 'object', fields: [
            { name: 'drop', type: 'reference', to: [{ type: 'drop' }] },
            { name: 'slug', title: 'Slug (se ainda não houver drop)', type: 'string' },
            { name: 'number', type: 'number' },
            { name: 'title', type: 'string' },
            { name: 'tagline', type: 'string' },
            { name: 'status', type: 'string', options: { list: ['Disponível', 'Esgotado', 'Em breve'] } },
            { ...photo, name: 'image' },
          ] }],
        },
        { name: 'community', type: 'object', fields: [{ name: 'title', type: 'string' }, { name: 'text', type: 'text', rows: 2 }] },
      ],
    }),
    defineField({ name: 'seo', type: 'seo' }),
  ],
})
