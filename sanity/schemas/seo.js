import { defineType } from 'sanity'

/** Objeto SEO reutilizável — lido por <SEOHead /> (src/seo/SEOHead.jsx). */
export default defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  options: { collapsible: true, collapsed: true },
  fields: [
    { name: 'title', title: 'Título (até ~60 caracteres)', type: 'string', validation: (r) => r.max(70) },
    { name: 'description', title: 'Descrição (até ~155 caracteres)', type: 'text', rows: 3, validation: (r) => r.max(170) },
    { name: 'image', title: 'Imagem de compartilhamento (1200×630)', type: 'image' },
    { name: 'noIndex', title: 'Ocultar dos buscadores', type: 'boolean', initialValue: false },
  ],
})
