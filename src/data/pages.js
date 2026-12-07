/**
 * Conteúdo MOCK das páginas institucionais — Sanity: aboutPage e contactPage
 * (sanity/schemas/aboutPage.js, contactPage.js).
 * ⚠️ Textos PROVISÓRIOS: revisar com a marca antes de publicar.
 * 📸 Todo `image: null` vira placeholder até as fotos oficiais chegarem.
 */

export const aboutPage = {
  hero: {
    eyebrow: 'Sobre nós',
    title: ['Feita para', 'os fortes.'],
    intro:
      'A AVALON é uma marca de streetwear que transforma disciplina em estilo. Cada peça carrega a ideia de que força não é só o que se mostra — é o que se constrói todos os dias.',
    image: { url: '/imagens/drop%202/kingdoms-drop-lookbook-jaqueta.jpeg', alt: 'AVALON Drop Kingdoms — jaqueta com brasão bordado' },
  },

  story: {
    eyebrow: 'Nossa história',
    title: 'Da rua, da rotina e da vontade de ser mais.',
    paragraphs: [
      'A AVALON nasceu da cultura de quem acorda cedo, treina, trabalha e cria. Gente que não espera o momento certo — faz o momento.',
      'O nome vem da ilha lendária onde os reis eram forjados. Para nós, Avalon não é um lugar: é um estado de espírito. É escolher, todos os dias, a versão mais forte de si.',
    ],
    image: { url: '/imagens/drop%201/scorpion-drop-lookbook-branca.jpeg', alt: 'AVALON Drop Scorpion — modelo com camisa off-white' },
  },

  vision: {
    eyebrow: 'Visão criativa',
    title: 'Drops, não coleções.',
    paragraphs: [
      'Trabalhamos em drops: lançamentos curtos, com tiragem limitada e uma ideia forte por trás de cada um. Scorpion fala sobre resistência; Kingdoms fala sobre liderança.',
      'Cada drop é pensado como um capítulo — com fotografia, conceito e peças que dialogam entre si. Quando acaba, acaba.',
    ],
    image: { url: '/imagens/drop%202/camisa-kingdoms-leao-grafite.jpeg', alt: 'Camisa AVALON Kingdoms grafite com estampa de leão' },
  },

  pillars: [
    { title: 'Foco', text: 'Menos ruído, mais direção. Peças essenciais, sem excesso.' },
    { title: 'Força', text: 'Modelagens com presença e malhas encorpadas que mantêm a forma.' },
    { title: 'Luxo', text: 'Acabamento cuidadoso e detalhes que se percebem de perto.' },
    { title: 'Disciplina', text: 'Constância em cada drop: conceito, qualidade e entrega.' },
    { title: 'Poder', text: 'Vestir AVALON é uma declaração de quem você decidiu ser.' },
  ],

  quote: {
    text: 'Wanna be stronger? You wanna be AVALON.',
    attribution: 'Manifesto AVALON',
  },

  universe: {
    eyebrow: 'Universo AVALON',
    title: 'Drops que viram comunidade.',
    text: 'Cada lançamento reúne quem compartilha a mesma mentalidade. Acompanhe os drops, vista a ideia e faça parte de quem escolheu ser mais forte.',
    drops: [
      { slug: 'scorpion', number: 1, title: 'Scorpion', tagline: 'Feitos para os fortes', status: 'Disponível', image: { url: '/imagens/drop%201/scorpion-drop-lookbook-branca.jpeg', alt: 'Drop 1 Scorpion — AVALON' } },
      { slug: 'kingdoms', number: 2, title: 'Kingdoms', tagline: 'Feitos para os líderes', status: 'Disponível', image: { url: '/imagens/drop%202/kingdoms-drop-lookbook-jaqueta.jpeg', alt: 'Drop 2 Kingdoms — AVALON' } },
      { slug: 'drop-3', number: 3, title: 'Em breve', tagline: 'Próximo capítulo', status: 'Em breve', image: null }, // 📸
    ],
    community: {
      title: 'Comunidade',
      text: 'Bastidores, lançamentos antecipados e looks da comunidade no nosso Instagram.',
    },
  },
}

export const contactPage = {
  eyebrow: 'Contato',
  title: ['Fale com', 'a AVALON.'],
  intro: 'Dúvidas sobre pedidos, trocas, drops ou parcerias. Respondemos em até 1 dia útil.',
  subjects: [
    { value: 'pedido', label: 'Dúvida sobre pedido', needsOrder: true },
    { value: 'produtos', label: 'Drops e produtos' },
    { value: 'trocas', label: 'Trocas e devoluções', needsOrder: true },
    { value: 'parcerias', label: 'Parcerias / Imprensa' },
    { value: 'outros', label: 'Outros' },
  ],
}
