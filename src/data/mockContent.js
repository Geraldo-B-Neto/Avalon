/**
 * Conteúdo MOCK da Home — mesmo formato que a query GROQ de src/services/sanity.js devolve.
 *
 * 📸 FOTOS OFICIAIS: todo campo `image` está `null` e por isso renderiza um placeholder.
 *    Quando as fotos chegarem, ou:
 *      a) suba-as no Sanity (campo "Foto oficial" de cada documento); ou
 *      b) temporariamente, coloque os arquivos em /public/images e preencha aqui,
 *         ex.: image: { url: '/images/hero.jpg', alt: 'Modelo vestindo camisa Box' }
 */
import { products } from './products'

export { products }

export const homeMock = {
  hero: {
    image: { url: '/imagens/foto_home.jpeg', alt: 'Modelo vestindo camisa branca do Drop Scorpion AVALON' },
    text: 'Streetwear brasileiro em drops limitados. Peças de peso e corte preciso para quem constrói a própria força.',
    ctaLabel: 'Comprar',
  },

  // Mosaico 2x2 — cada quadro aponta para a peça do look
  lookbook: [
    { _key: 'l1', label: 'Look 01', image: { url: '/imagens/drop%201/camisa-scorpion-mangas-grafite.jpeg', alt: 'Camisa Scorpion grafite com estampa nas mangas' }, productSlug: 'camisa-box-01' },
    { _key: 'l2', label: 'Look 02', image: { url: '/imagens/drop%202/kingdoms-drop-lookbook-jaqueta.jpeg', alt: 'Modelo vestindo jaqueta do Drop Kingdoms AVALON' }, productSlug: 'camisa-oversized-01' },
    { _key: 'l3', label: 'Look 03', image: { url: '/imagens/drop%201/camisa-scorpion-venom-offwhite.jpeg', alt: 'Camisa Scorpion Venom off-white AVALON' }, productSlug: 'kit-completo-01' },
    { _key: 'l4', label: 'Look 04', image: { url: '/imagens/drop%202/camisa-kingdoms-rosa-offwhite.jpeg', alt: 'Camisa Kingdoms off-white com rosa e logo AVALON' }, productSlug: 'camisa-oversized-03' },
  ],

  drops: [
    {
      _id: 'drop-scorpion',
      slug: 'scorpion',
      number: 1,
      title: 'SCORPION',
      ticker: ['DROP 1', 'LUXO', 'FEITOS PARA OS FORTES'],
      tagline: ['WANNA BE STRONGER?', 'YOU WANNA BE AVALON'],
      ctaLabel: 'Ver drop Scorpion',
      image: { url: '/imagens/drop%201/scorpion-drop-lookbook-branca.jpeg', alt: 'Campanha Drop 1 Scorpion AVALON' },
    },
    {
      _id: 'drop-kingdoms',
      slug: 'kingdoms',
      number: 2,
      title: 'KINGDOMS',
      ticker: ['DROP 2', 'LUXO', 'FEITOS PARA OS LÍDERES'],
      tagline: ['WANNA BE A LORD?', 'YOU WANNA BE AVALON'],
      ctaLabel: 'Ver drop Kingdoms',
      image: { url: '/imagens/drop%202/kingdoms-drop-lookbook-jaqueta.jpeg', alt: 'Campanha Drop 2 Kingdoms AVALON' },
    },
  ],

  products,

  about: {
    inlineImage: { url: '/imagens/drop%202/camisa-kingdoms-leao-grafite.jpeg', alt: 'Camisa AVALON Kingdoms grafite' },
    mainImage: { url: '/imagens/drop%202/kingdoms-drop-lookbook-jaqueta.jpeg', alt: 'Editorial AVALON Drop Kingdoms' },
    sideImage: { url: '/imagens/drop%201/scorpion-drop-lookbook-branca.jpeg', alt: 'Editorial AVALON Drop Scorpion' },
    gallery: [
      { url: '/imagens/drop%201/camisa-scorpion-mangas-grafite.jpeg', alt: 'Camisa Scorpion grafite com escorpião nas mangas' },
      { url: '/imagens/drop%202/camisa-kingdoms-coroa-espada-preta.jpeg', alt: 'Camisa Kingdoms preta com coroa e espada' },
      { url: '/imagens/drop%202/camisa-kingdoms-monograma-offwhite.jpeg', alt: 'Camisa Kingdoms off-white com monograma AVALON' },
    ],
    text: 'Nascemos entre o treino, a rua e a criação. AVALON é disciplina vestida em malha encorpada, tiragem curta e zero excesso.',
    ctaLabel: 'Ler mais',
  },

  manifesto: {
    title: ['Be stronger, be', 'AVALON'],
    words: ['FOCO', 'FORÇA', 'LUXO', 'DISCIPLINA', 'PODER'],
    text: 'Cada drop é um capítulo fechado: conceito próprio, acabamento cuidadoso e modelagens feitas para sustentar presença. Quando esgota, não volta igual — fica só quem escolheu evoluir todos os dias.',
    ctaLabel: 'Conheça a cultura AVALON',
  },
}
