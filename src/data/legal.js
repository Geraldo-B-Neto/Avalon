/**
 * Páginas legais — Sanity: documento `legalPage` (sanity/schemas/legalPage.js), query LEGAL_QUERY.
 *
 * ⚠️ MODELO DE REFERÊNCIA, alinhado ao CDC (Lei 8.078/90) e à LGPD (Lei 13.709/18).
 *    Antes de publicar: revisar com um advogado e preencher razão social, CNPJ, endereço,
 *    e-mail do encarregado e os prazos internos marcados como política da loja.
 *
 * Formato dos blocos: string = parágrafo · { list: [] } = lista · { steps: [] } = passo a passo.
 */
import { siteSettings as s } from './site.js'

const company = `${s.companyName} (CNPJ ${s.cnpj}), com sede em ${s.address}`

export const legalPages = {
  'trocas-e-devolucoes': {
    slug: 'trocas-e-devolucoes',
    eyebrow: 'Return and Refunds',
    title: 'Trocas, Devoluções e Reembolso',
    updatedAt: '2026-12-06',
    intro:
      'Queremos que cada peça AVALON vista do jeito certo. Aqui você encontra seus direitos garantidos pelo Código de Defesa do Consumidor e a nossa política de trocas.',
    seo: {
      title: 'Trocas, Devoluções e Reembolso',
      description: 'Direito de arrependimento em 7 dias, troca de tamanho em até 30 dias, defeitos e prazos de estorno na AVALON.',
    },
    sections: [
      {
        id: 'resumo',
        title: 'Resumo',
        blocks: [
          {
            list: [
              'Arrependimento: até 7 dias corridos após o recebimento, com reembolso integral.',
              'Troca de tamanho ou modelo: até 30 dias corridos após o recebimento, conforme estoque.',
              'Defeito: até 90 dias para reclamar de defeitos aparentes, conforme o CDC.',
              'A peça deve estar sem uso, sem lavagem, com a tag e a embalagem originais.',
            ],
          },
        ],
      },
      {
        id: 'arrependimento',
        title: 'Direito de arrependimento (7 dias)',
        blocks: [
          'Compras feitas pela internet podem ser canceladas em até 7 (sete) dias corridos, contados a partir do recebimento do produto, sem necessidade de justificativa (art. 49 do Código de Defesa do Consumidor).',
          'Nesse caso, devolvemos integralmente os valores pagos, incluindo o frete de envio. O frete da devolução também é por nossa conta: enviamos um código de postagem reversa.',
        ],
      },
      {
        id: 'troca-tamanho',
        title: 'Troca por tamanho ou modelo',
        blocks: [
          'Por política da loja, aceitamos a troca por outro tamanho ou modelo em até 30 (trinta) dias corridos após o recebimento.',
          'Como trabalhamos com drops de tiragem limitada, a troca depende da disponibilidade em estoque. Se o tamanho desejado estiver esgotado, você pode escolher outra peça, receber um vale-compras ou o reembolso do valor do produto.',
          'A primeira troca de cada pedido tem frete de devolução gratuito. Nas trocas seguintes, o frete é calculado e informado antes da postagem.',
        ],
      },
      {
        id: 'defeito',
        title: 'Produto com defeito',
        blocks: [
          'Você tem até 90 (noventa) dias para reclamar de defeitos aparentes, contados do recebimento. Para defeitos ocultos, o prazo começa quando o defeito se tornar evidente (art. 26 do CDC).',
          'Após recebermos a peça, temos até 30 dias para analisar e resolver. Se o problema não for solucionado nesse prazo, você escolhe entre a substituição do produto, a devolução do valor pago ou o abatimento proporcional do preço (art. 18 do CDC).',
          'Todo o frete referente a defeitos é por nossa conta.',
        ],
      },
      {
        id: 'condicoes',
        title: 'Condições da peça',
        blocks: [
          'Para trocas e devoluções por arrependimento, a peça deve estar:',
          {
            list: [
              'sem sinais de uso, lavagem, odores ou manchas;',
              'com a tag AVALON fixada e a etiqueta interna intacta;',
              'na embalagem original, acompanhada de todos os itens recebidos (kits devem ser devolvidos completos).',
            ],
          },
          'Peças que não atendam a essas condições serão reenviadas ao cliente, sem prejuízo dos direitos em caso de defeito.',
        ],
      },
      {
        id: 'como-solicitar',
        title: 'Como solicitar',
        blocks: [
          {
            steps: [
              'Acesse a página de Contato e escolha o assunto "Trocas e devoluções", informando o número do pedido.',
              'Em até 2 dias úteis, enviamos por e-mail as instruções e o código de postagem reversa.',
              'Embale a peça e poste em uma agência dos Correios em até 7 dias após receber o código.',
              'Após a chegada, conferimos a peça em até 5 dias úteis.',
              'Aprovada a solicitação, enviamos a nova peça ou iniciamos o reembolso.',
            ],
          },
        ],
      },
      {
        id: 'estorno',
        title: 'Prazos de reembolso',
        blocks: [
          {
            list: [
              'Pix: devolução na mesma conta de origem em até 10 dias úteis após a conferência da peça.',
              'Cartão de crédito: solicitamos o estorno à InfinitePay em até 5 dias úteis após a conferência. O crédito aparece em até duas faturas, conforme o banco emissor.',
              'Vale-compras: emitido em até 2 dias úteis após a conferência.',
            ],
          },
        ],
      },
      {
        id: 'contato',
        title: 'Fale com a gente',
        blocks: [`Dúvidas sobre trocas e devoluções: ${s.email} ou pela página de Contato.`],
      },
    ],
  },

  'politica-de-privacidade': {
    slug: 'politica-de-privacidade',
    eyebrow: 'Privacy Policy',
    title: 'Política de Privacidade',
    updatedAt: '2026-12-06',
    intro:
      'Esta política explica quais dados pessoais coletamos, por que coletamos e como você pode exercer seus direitos, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018 — LGPD).',
    seo: {
      title: 'Política de Privacidade',
      description: 'Como a AVALON coleta, usa e protege seus dados pessoais, conforme a LGPD. Direitos do titular e contato do encarregado.',
    },
    sections: [
      {
        id: 'controlador',
        title: 'Quem é o controlador',
        blocks: [`O controlador dos dados pessoais tratados neste site é ${company}.`],
      },
      {
        id: 'dados-coletados',
        title: 'Dados que coletamos',
        blocks: [
          {
            list: [
              'Navegação: endereço IP, tipo de dispositivo e navegador, páginas acessadas e data/hora, registrados pelos servidores de hospedagem para segurança e funcionamento do site.',
              'Pedido: nome, e-mail, CPF, telefone e endereço de entrega, informados no checkout e armazenados em nosso banco de dados (Supabase).',
              'Contato: nome, e-mail, número do pedido e mensagem enviados pelo formulário de contato.',
              'Pagamento: não coletamos nem armazenamos dados de cartão. O pagamento é processado em ambiente externo pela InfinitePay; recebemos apenas o status e o identificador da transação.',
            ],
          },
        ],
      },
      {
        id: 'finalidades',
        title: 'Para que usamos e bases legais',
        blocks: [
          {
            list: [
              'Processar, entregar e dar suporte ao seu pedido — execução de contrato (art. 7º, V, da LGPD).',
              'Emitir nota fiscal e manter registros fiscais e contábeis — cumprimento de obrigação legal (art. 7º, II).',
              'Prevenir fraudes, proteger o site e melhorar sua experiência — legítimo interesse (art. 7º, IX).',
              'Enviar novidades e lançamentos de drops — somente com seu consentimento, que pode ser revogado a qualquer momento (art. 7º, I).',
            ],
          },
        ],
      },
      {
        id: 'compartilhamento',
        title: 'Com quem compartilhamos',
        blocks: [
          'Não vendemos seus dados. Compartilhamos apenas o necessário com parceiros que tratam dados em nosso nome:',
          {
            list: [
              'InfinitePay — processamento do pagamento;',
              'Supabase — armazenamento do banco de dados de pedidos e mensagens;',
              'Vercel — hospedagem do site;',
              'Correios e transportadoras — entrega dos pedidos;',
              'ViaCEP — consulta de endereço a partir do CEP informado no checkout;',
              'autoridades públicas, quando houver obrigação legal ou ordem judicial.',
            ],
          },
        ],
      },
      {
        id: 'transferencia-internacional',
        title: 'Transferência internacional',
        blocks: [
          'Alguns desses provedores podem armazenar dados em servidores fora do Brasil. Nesses casos, a transferência ocorre com as garantias previstas no art. 33 da LGPD, como cláusulas contratuais de proteção de dados.',
        ],
      },
      {
        id: 'cookies',
        title: 'Cookies e armazenamento local',
        blocks: [
          'Usamos o armazenamento local do navegador apenas para funções essenciais, como manter os itens da sua sacola. Hoje não utilizamos cookies de publicidade.',
          'Se ferramentas de análise ou marketing forem adicionadas, pediremos seu consentimento antes de ativá-las.',
        ],
      },
      {
        id: 'retencao',
        title: 'Por quanto tempo guardamos',
        blocks: [
          'Mantemos os dados pelo tempo necessário às finalidades acima. Dados de pedidos são guardados pelo prazo exigido pela legislação fiscal (em regra, 5 anos). Mensagens de contato são mantidas por até 2 anos após o último atendimento.',
        ],
      },
      {
        id: 'seguranca',
        title: 'Segurança',
        blocks: [
          'Adotamos medidas técnicas e administrativas para proteger seus dados, como conexão criptografada (HTTPS), controle de acesso e regras de permissão no banco de dados.',
        ],
      },
      {
        id: 'direitos',
        title: 'Seus direitos',
        blocks: [
          'Conforme o art. 18 da LGPD, você pode solicitar a qualquer momento:',
          {
            list: [
              'confirmação da existência de tratamento e acesso aos seus dados;',
              'correção de dados incompletos, inexatos ou desatualizados;',
              'anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade;',
              'portabilidade dos dados a outro fornecedor;',
              'eliminação dos dados tratados com base no consentimento;',
              'informação sobre com quem compartilhamos seus dados;',
              'revogação do consentimento.',
            ],
          },
        ],
      },
      {
        id: 'encarregado',
        title: 'Encarregado e canal de contato',
        blocks: [
          `Para exercer seus direitos ou tirar dúvidas, fale com nosso encarregado pelo tratamento de dados pessoais: ${s.dpoEmail}. Respondemos em até 15 dias.`,
          'Você também pode apresentar reclamação à Autoridade Nacional de Proteção de Dados (ANPD).',
        ],
      },
      {
        id: 'alteracoes',
        title: 'Alterações desta política',
        blocks: ['Esta política pode ser atualizada. A data da última atualização fica sempre no topo desta página.'],
      },
    ],
  },

  'termos-de-servico': {
    slug: 'termos-de-servico',
    eyebrow: 'Terms of Service',
    title: 'Termos de Serviço',
    updatedAt: '2026-12-06',
    intro: 'Estes termos regulam o uso do site e as compras na AVALON. Ao navegar ou comprar, você concorda com as condições abaixo.',
    seo: {
      title: 'Termos de Serviço',
      description: 'Regras de uso do site AVALON, funcionamento dos drops limitados, estoque, envio, propriedade intelectual e responsabilidades.',
    },
    sections: [
      {
        id: 'empresa',
        title: 'Sobre a AVALON',
        blocks: [`Este site é operado por ${company}. Contato: ${s.email}.`],
      },
      {
        id: 'uso',
        title: 'Uso do site',
        blocks: [
          'Você se compromete a usar o site de forma lícita. Não é permitido:',
          {
            list: [
              'usar robôs, scripts ou qualquer automação para realizar compras, especialmente em lançamentos;',
              'tentar acessar áreas restritas, sistemas ou dados de outros clientes;',
              'fornecer dados falsos ou de terceiros sem autorização.',
            ],
          },
        ],
      },
      {
        id: 'drops',
        title: 'Drops e lançamentos limitados',
        blocks: [
          {
            list: [
              'Os drops têm tiragem limitada e data de lançamento divulgada previamente.',
              'Adicionar uma peça à sacola não reserva o produto. O estoque só é garantido após a confirmação do pagamento.',
              'Podemos limitar a quantidade de unidades por cliente, CPF ou endereço. Pedidos que violem esse limite podem ser cancelados, com reembolso integral.',
              'Peças de drops encerrados podem não ser repostas.',
            ],
          },
        ],
      },
      {
        id: 'precos-estoque',
        title: 'Preços, estoque e disponibilidade',
        blocks: [
          'Os preços estão em reais (R$) e podem mudar sem aviso prévio, mas o valor de um pedido confirmado é sempre mantido.',
          'Em caso de erro evidente de preço ou de estoque, podemos cancelar o pedido, com aviso por e-mail e reembolso integral.',
          'As fotos são ilustrativas. As cores podem variar levemente conforme a tela do dispositivo.',
        ],
      },
      {
        id: 'pagamento',
        title: 'Pagamento',
        blocks: [
          'O pagamento é feito em ambiente externo e seguro da InfinitePay, por Pix ou cartão de crédito. O pedido só é confirmado após a aprovação do pagamento. Cobranças Pix não pagas no prazo indicado expiram automaticamente.',
        ],
      },
      {
        id: 'envio',
        title: 'Envio e prazos',
        blocks: [
          'Os pedidos são postados em até 3 dias úteis após a aprovação do pagamento. O prazo de entrega da transportadora é informado no checkout e começa a contar a partir da postagem.',
          'Você é responsável pela exatidão do endereço informado. Se o pedido voltar por endereço incorreto ou ausência nas tentativas de entrega, um novo envio terá frete cobrado.',
        ],
      },
      {
        id: 'trocas',
        title: 'Trocas e devoluções',
        blocks: ['As regras de arrependimento, troca, defeito e reembolso estão na página Trocas, Devoluções e Reembolso.'],
      },
      {
        id: 'propriedade-intelectual',
        title: 'Propriedade intelectual',
        blocks: [
          'A marca AVALON, logotipos, estampas, fotografias, textos e o design deste site são protegidos pela Lei de Propriedade Industrial (Lei 9.279/96) e pela Lei de Direitos Autorais (Lei 9.610/98).',
          'É proibido reproduzir, copiar ou comercializar esses elementos sem autorização por escrito, inclusive na produção de réplicas.',
        ],
      },
      {
        id: 'responsabilidade',
        title: 'Limitações de responsabilidade',
        blocks: [
          'Não nos responsabilizamos por indisponibilidades temporárias do site, por conteúdos de sites de terceiros acessados por links, nem por danos decorrentes do uso indevido das peças contrário às instruções de cuidado.',
          'Nada nestes termos limita os direitos garantidos pelo Código de Defesa do Consumidor.',
        ],
      },
      {
        id: 'alteracoes',
        title: 'Alterações dos termos',
        blocks: ['Estes termos podem ser atualizados. A versão vigente é sempre a publicada nesta página, com a data no topo.'],
      },
      {
        id: 'foro',
        title: 'Lei aplicável e foro',
        blocks: ['Aplica-se a legislação brasileira. Fica eleito o foro do domicílio do consumidor (art. 101 do CDC).'],
      },
    ],
  },
}

export const LEGAL_SLUGS = Object.keys(legalPages)
