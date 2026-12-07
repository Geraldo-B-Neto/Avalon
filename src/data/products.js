/**
 * Produtos MOCK — mesmo formato da projeção PRODUCT da query GROQ (src/services/sanity.js)
 * e do schema sanity/schemas/product.js.
 *
 * ⚠️ Textos técnicos (tecido, gramatura, medidas) são PROVISÓRIOS — validar com a marca
 *    e preencher no Sanity.
 * 📸 FOTOS OFICIAIS: todo `image: null` vira placeholder. Preencha no Sanity
 *    (product.image e product.colors[].gallery[]) ou use { url: '/images/arquivo.jpg', alt }.
 */

export const DROPS = {
  scorpion: { slug: 'scorpion', number: 1, title: 'Scorpion', tagline: 'Feitos para os fortes', description: 'Drop 1. Peças de corte reto e presença firme, feitas para quem resiste.' },
  kingdoms: { slug: 'kingdoms', number: 2, title: 'Kingdoms', tagline: 'Feitos para os líderes', description: 'Drop 2. Volume, postura e malha encorpada para quem lidera.' },
}
export const DROP_LIST = Object.values(DROPS)

// Categorias do catálogo (Sanity: product.category)
export const CATEGORIES = [
  { value: 'camisas', label: 'Camisas' },
  { value: 'kits', label: 'Kits' },
]

const COLOR = {
  preto: { name: 'Preto', value: '#151515' },
  offwhite: { name: 'Off-white', value: '#ecebe4' },
  grafite: { name: 'Grafite', value: '#4a4a48' },
  pretoOff: { name: 'Preto + Off-white', value: 'linear-gradient(135deg, #151515 50%, #ecebe4 50%)' },
}

const IMG = {
  drop1: {
    lookbook: { url: '/imagens/drop%201/scorpion-drop-lookbook-branca.jpeg', alt: 'Modelo vestindo camisa branca do Drop Scorpion AVALON' },
    mangas: { url: '/imagens/drop%201/camisa-scorpion-mangas-grafite.jpeg', alt: 'Camisa AVALON Scorpion grafite com estampa nas mangas' },
    venom: { url: '/imagens/drop%201/camisa-scorpion-venom-offwhite.jpeg', alt: 'Camisa AVALON Scorpion Venom off-white' },
  },
  drop2: {
    lookbook: { url: '/imagens/drop%202/kingdoms-drop-lookbook-jaqueta.jpeg', alt: 'Modelo vestindo jaqueta do Drop Kingdoms AVALON' },
    coroa: { url: '/imagens/drop%202/camisa-kingdoms-coroa-espada-preta.jpeg', alt: 'Camisa AVALON Kingdoms preta com coroa e espada' },
    leao: { url: '/imagens/drop%202/camisa-kingdoms-leao-grafite.jpeg', alt: 'Camisa AVALON Kingdoms grafite com estampa de leão' },
    monograma: { url: '/imagens/drop%202/camisa-kingdoms-monograma-offwhite.jpeg', alt: 'Camisa AVALON Kingdoms off-white com monograma' },
    rosa: { url: '/imagens/drop%202/camisa-kingdoms-rosa-offwhite.jpeg', alt: 'Camisa AVALON Kingdoms off-white com rosa e logo vertical' },
  },
}

// Vistas da galeria (frente, costas, detalhe, look) para cada cor.
const VIEWS = [
  { label: 'Frente', ratio: '4 / 5' },
  { label: 'Costas', ratio: '4 / 5' },
  { label: 'Detalhe', ratio: '4 / 5' },
  { label: 'Look', ratio: '4 / 5' },
]

const COLOR_GALLERY = {
  box: {
    Preto: [IMG.drop1.mangas, IMG.drop1.mangas, IMG.drop1.mangas, IMG.drop1.lookbook],
    'Off-white': [IMG.drop1.venom, IMG.drop1.venom, IMG.drop1.venom, IMG.drop1.lookbook],
  },
  oversized: {
    Preto: [IMG.drop2.coroa, IMG.drop2.lookbook, IMG.drop2.coroa, IMG.drop2.lookbook],
    Grafite: [IMG.drop2.leao, IMG.drop2.leao, IMG.drop2.leao, IMG.drop2.lookbook],
    'Off-white': [IMG.drop2.monograma, IMG.drop2.rosa, IMG.drop2.rosa, IMG.drop2.lookbook],
  },
  kit: {
    'Preto + Off-white': [IMG.drop1.mangas, IMG.drop1.venom, IMG.drop1.venom, IMG.drop1.lookbook],
  },
}

const galleryFor = (modelKey, colorName) => {
  const images = COLOR_GALLERY[modelKey]?.[colorName] || []
  return VIEWS.map((v, i) => ({ ...v, image: images[i] || null }))
}

const shirtGuide = {
  columns: ['Tamanho', 'Largura (cm)', 'Comprimento (cm)', 'Manga (cm)'],
  rows: [
    ['P', 54, 68, 21],
    ['M', 57, 70, 22],
    ['G', 60, 72, 23],
    ['GG', 63, 74, 24],
  ],
  note: 'Medidas da peça estendida. Compare com uma camiseta que você já usa.',
}

/** Modelos-base: dados compartilhados pelas peças do mesmo tipo. */
const MODELS = {
  box: {
    name: 'Camisa Box',
    category: 'camisas',
    fit: 'Boxy',
    price: 120,
    drop: DROPS.scorpion,
    sizes: ['P', 'M', 'G', 'GG'],
    colors: [COLOR.preto, COLOR.offwhite],
    headline: 'Corte reto, presença firme.',
    description: [
      'A Camisa Box nasce do Drop Scorpion: uma peça feita para quem não pede licença. Ombro levemente caído, corpo reto e comprimento mais curto criam uma silhueta limpa e quadrada.',
      'Pensada para o dia a dia de quem treina, trabalha e cria — com a assinatura AVALON discreta e acabamento que aguenta a rotina.',
    ],
    specs: [
      { label: 'Tecido e gramatura', value: 'Malha 100% algodão penteado, 220 g/m².' },
      { label: 'Modelagem e caimento', value: 'Box fit: ombro caído, corpo reto e comprimento curto. Veste maior — para um caimento justo, peça um tamanho abaixo.' },
      { label: 'Acabamento e estampa', value: 'Gola canelada 2 cm com ribana dupla. Logo AVALON em silk-screen no peito e etiqueta bordada na barra.' },
      { label: 'Cuidados', value: 'Lavar do avesso em água fria. Não usar alvejante. Secar à sombra. Não passar sobre a estampa.' },
    ],
    includes: ['1 Camisa Box', 'Tag numerada do drop', 'Embalagem AVALON reutilizável'],
    sizeGuide: shirtGuide,
  },
  oversized: {
    name: 'Camisa Oversized',
    category: 'camisas',
    fit: 'Oversized',
    price: 140,
    drop: DROPS.kingdoms,
    sizes: ['P', 'M', 'G', 'GG'],
    colors: [COLOR.preto, COLOR.grafite, COLOR.offwhite],
    headline: 'Volume de quem lidera.',
    description: [
      'Do Drop Kingdoms, a Oversized tem volume amplo e manga alongada — uma peça de postura, feita para ocupar espaço.',
      'Malha encorpada que mantém a forma ao longo do dia, com a marca aplicada em destaque nas costas.',
    ],
    specs: [
      { label: 'Tecido e gramatura', value: 'Malha 100% algodão, 240 g/m², toque encorpado.' },
      { label: 'Modelagem e caimento', value: 'Oversized: corpo amplo, ombro deslocado e manga abaixo do cotovelo. Para menos volume, peça um tamanho abaixo.' },
      { label: 'Acabamento e estampa', value: 'Gola canelada reforçada. Estampa AVALON em silk nas costas e logo frontal em alta definição.' },
      { label: 'Cuidados', value: 'Lavar do avesso em água fria. Não usar secadora. Secar à sombra.' },
    ],
    includes: ['1 Camisa Oversized', 'Tag numerada do drop', 'Embalagem AVALON reutilizável'],
    sizeGuide: {
      ...shirtGuide,
      rows: [
        ['P', 58, 72, 25],
        ['M', 61, 74, 26],
        ['G', 64, 76, 27],
        ['GG', 67, 78, 28],
      ],
    },
  },
  kit: {
    name: 'Kit Completo Camisetas',
    category: 'kits',
    fit: 'Regular',
    price: 250,
    drop: DROPS.scorpion,
    sizes: ['P', 'M', 'G'],
    colors: [COLOR.pretoOff],
    headline: 'O uniforme completo.',
    description: [
      'Três peças essenciais do drop reunidas em um único kit — a base de um guarda-roupa AVALON.',
      'Mesmo tamanho para todas as peças do kit; combine, alterne e repita.',
    ],
    specs: [
      { label: 'Tecido e gramatura', value: 'Malha 100% algodão penteado, 220 g/m².' },
      { label: 'Modelagem e caimento', value: 'Regular com leve sobra no corpo. Todas as peças no mesmo tamanho escolhido.' },
      { label: 'Acabamento e estampa', value: 'Gola canelada, logo AVALON em silk e etiqueta bordada.' },
      { label: 'Cuidados', value: 'Lavar do avesso em água fria, separar cores escuras e claras, secar à sombra.' },
    ],
    includes: ['3 camisetas (2 pretas + 1 off-white)', 'Tags numeradas do drop', 'Caixa AVALON'],
    sizeGuide: { ...shirtGuide, rows: shirtGuide.rows.slice(0, 3) },
  },
}

const make = (id, modelKey, releasedAt, image, overrides = {}) => {
  const { colors, ...model } = MODELS[modelKey]
  return {
    _id: id,
    slug: id,
    model: modelKey,
    inStock: true,
    releasedAt, // data de lançamento (ordenação "Lançamentos")
    image, // 📸 foto de capa (grid da Home e cross-sell)
    ...model,
    ...overrides,
    colors: colors.map((c) => ({ ...c, gallery: galleryFor(modelKey, c.name) })),
  }
}

// Ordem = ordem do grid assimétrico da Home.
export const products = [
  make('camisa-box-01', 'box', '2026-09-01', IMG.drop1.mangas, {
    name: 'Camisa Box · Scorpion Mangas',
    headline: 'Veneno nas mangas, corte limpo no corpo.',
    description: [
      'A edição Scorpion Mangas traz o escorpião em alto contraste envolvendo os dois braços sobre malha lavada, mantendo a frente limpa e estruturada.',
      'Ombro levemente caído, corpo reto e comprimento mais curto criam uma silhueta quadrada feita para a rotina intensa.',
    ],
  }),
  make('camisa-oversized-01', 'oversized', '2026-11-10', IMG.drop2.coroa, {
    name: 'Camisa Oversized · Coroa & Espada',
    headline: 'Volume de quem lidera.',
    description: [
      'Do Drop Kingdoms, a Coroa & Espada une o caimento amplo da modelagem oversized à estampa central da lâmina atravessando a coroa.',
      'Malha encorpada de 240 g/m² que sustenta a estrutura dos ombros e traduz postura em cada detalhe.',
    ],
  }),
  make('kit-completo-01', 'kit', '2026-09-01', IMG.drop1.lookbook, {
    name: 'Kit Completo · Scorpion Trio',
    headline: 'O uniforme completo.',
    description: [
      'Três peças essenciais do Drop Scorpion reunidas em um único kit — a base prática de um guarda-roupa AVALON.',
      'Mesmo tamanho para todas as peças do kit; alterne entre preto e off-white sem perder a identidade do drop.',
    ],
  }),
  make('kit-completo-02', 'kit', '2026-09-15', IMG.drop1.venom, {
    name: 'Kit Completo · Venom Edition',
    headline: 'Três peças, uma só postura.',
    description: [
      'Edição combinada do Drop Scorpion pensada para quem busca versatilidade diária com malha penteada de alta gramatura.',
      'Inclui peças em preto e off-white no mesmo tamanho escolhido, com tag numerada e caixa exclusiva AVALON.',
    ],
  }),
  make('camisa-box-02', 'box', '2026-09-20', IMG.drop1.venom, {
    name: 'Camisa Box · Scorpion Venom',
    headline: 'Tipografia gótica, presença firme.',
    description: [
      'A Scorpion Venom destaca a assinatura gótica AVALON no peito e o selo interno do escorpião na gola reforçada.',
      'Com corte boxy e toque macio do algodão penteado 220 g/m², entrega caimento quadrado e resistência para o dia todo.',
    ],
  }),
  make('camisa-oversized-02', 'oversized', '2026-11-12', IMG.drop2.leao, {
    name: 'Camisa Oversized · Leão Tonal',
    headline: 'Força discreta em relevo escuro.',
    description: [
      'Estampa tonal do leão coroado sobre malha grafite escura — uma peça sóbria do Drop Kingdoms que impõe respeito de perto.',
      'Manga alongada abaixo do cotovelo, ombro deslocado e ribana dupla para manter o shape intacto após dezenas de usos.',
    ],
  }),
  make('camisa-box-03', 'box', '2026-10-01', IMG.drop1.lookbook, {
    name: 'Camisa Box · Scorpion Classic',
    headline: 'Corte reto, presença firme.',
    description: [
      'A peça que abre o Drop Scorpion: logo frontal discreto e arte do escorpião aplicada na lateral para quebrar a simetria.',
      'Desenvolvida para quem treina, trabalha e cria sem abrir mão de acabamento limpo e caimento preciso.',
    ],
  }),
  make('camisa-oversized-03', 'oversized', '2026-11-20', IMG.drop2.monograma, {
    name: 'Camisa Oversized · Monograma',
    headline: 'O brasão AVALON em destaque.',
    description: [
      'Monograma entrelaçado em alto contraste no centro do peito, fechando a trilogia gráfica do Drop Kingdoms.',
      'Modelagem ampla em algodão encorpado que combina presença visual marcante com conforto térmico o dia inteiro.',
    ],
  }),
  make('camisa-box-04', 'box', '2026-10-05', IMG.drop1.mangas, {
    name: 'Camisa Box · Scorpion Heavy',
    headline: 'Minimalismo brutal em corte boxy.',
    description: [
      'Versão essencial do Drop Scorpion para composições monocromáticas, com gola canelada de 2 cm e barra alinhada.',
      'Construída para durar na rotina, com costura reforçada de ombro a ombro e etiqueta bordada na barra.',
    ],
  }),
]

/**
 * Guias de medidas por modelagem — página /guia-de-medidas e modal da PDP.
 * Sanity: sizeGuide de cada produto (ou um documento "fitGuide" próprio, se preferir).
 */
export const FIT_GUIDES = ['oversized', 'box', 'kit'].map((key) => ({
  key,
  fit: MODELS[key].fit,
  product: MODELS[key].name,
  description: MODELS[key].specs.find((s) => s.label === 'Modelagem e caimento')?.value,
  guide: MODELS[key].sizeGuide,
}))
