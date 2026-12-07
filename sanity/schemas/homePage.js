import { defineArrayMember, defineField, defineType } from 'sanity'

const photo = (name, title) =>
  defineField({ name, title, type: 'image', options: { hotspot: true }, fields: [{ name: 'alt', type: 'string' }] })

export default defineType({
  name: 'homePage',
  title: 'Home',
  type: 'document',
  fields: [
    defineField({
      name: 'hero',
      type: 'object',
      fields: [photo('image', 'Foto do hero'), { name: 'text', type: 'text', rows: 3 }, { name: 'ctaLabel', type: 'string' }],
    }),
    defineField({
      name: 'lookbook',
      title: 'Mosaico (4 fotos)',
      type: 'array',
      validation: (r) => r.length(4),
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            photo('image', 'Foto'),
            { name: 'label', type: 'string' },
            { name: 'product', title: 'Peça do look', type: 'reference', to: [{ type: 'product' }] },
          ],
        }),
      ],
    }),
    defineField({ name: 'drops', type: 'array', of: [{ type: 'reference', to: [{ type: 'drop' }] }] }),
    defineField({ name: 'products', title: 'Vitrine (ordem do grid)', type: 'array', of: [{ type: 'reference', to: [{ type: 'product' }] }] }),
    defineField({
      name: 'about',
      title: 'Quem é a AVALON?',
      type: 'object',
      fields: [
        photo('inlineImage', 'Mini foto no título'),
        photo('mainImage', 'Foto principal'),
        photo('sideImage', 'Foto lateral'),
        { name: 'gallery', type: 'array', of: [{ type: 'image', options: { hotspot: true } }], validation: (r) => r.max(3) },
        { name: 'text', type: 'text' },
        { name: 'ctaLabel', type: 'string' },
      ],
    }),
    defineField({
      name: 'manifesto',
      type: 'object',
      fields: [
        { name: 'title', type: 'string' },
        { name: 'words', type: 'array', of: [{ type: 'string' }] },
        { name: 'text', type: 'text' },
        { name: 'ctaLabel', type: 'string' },
      ],
    }),
    defineField({ name: 'seo', type: 'seo' }),
  ],
})
