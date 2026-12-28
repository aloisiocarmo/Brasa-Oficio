import type { Article } from '../types/blog.ts';

export const SEED_ARTICLES: Article[] = [
  {
    id: 'art-picanha-selagem',
    slug: 'anatomia-da-picanha-selagem-e-ponto',
    catalogCode: 'CAD. 2026.01',
    title: 'Anatomia da picanha: da escolha da peça à selagem precisa na brasa',
    subtitle: 'Um guia rigoroso sobre fibras, capa de gordura e o instante exato do descanso térmico.',
    excerpt:
      'Como reconhecer uma peça legítima até a terceira veia, posicionar o calor para caramelizar a gordura sem amargar e alcançar suculência uniforme.',
    category: 'cortes',
    author: 'Henrique Albuquerque',
    authorRole: 'Mestre Assador & Editor',
    publishedAt: '2026-12-26T14:00:00.000Z',
    readTime: '6 min',
    imageUrl: '/src/assets/images/hero_picanha_embers_1798484897806.jpg',
    imageCaption: 'Fig. 1 — Peça inteira de picanha em selagem lenta sobre braseiro de carvão de eucalipto.',
    featured: true,
    source: 'editorial',
    specs: {
      cut: 'Picanha (até 1,2 kg)',
      difficulty: 'Intermediário',
      fireTemp: '240 °C (3 segundos à mão)',
      internalTemp: '54 °C ao ponto menos',
      totalTime: '35 min',
      servings: '5 pessoas',
    },
    pullQuote:
      'A picanha não pede pressa nem fogo alto de labareda: o segredo reside na paciência de derreter a capa até ficar translúcida antes do corte transversal.',
    chapters: [
      {
        id: 'identificacao',
        number: '01',
        heading: 'Identificando a peça legítima',
        paragraphs: [
          'Uma picanha verdadeira raramente ultrapassa 1,2 quilo sem conter parte do coxão duro. Ao escolher no açougue, observe a transição até a terceira veia lateral: dali em diante, a fibra se enrijece e exige cocção prolongada.',
          'A capa de gordura deve ser contínua, de espessura entre um centímetro e meio e dois centímetros, com tonalidade creme clara e textura firme ao toque. Evite peças ressecadas ou excessivamente aparadas.',
        ],
      },
      {
        id: 'preparo-e-sal',
        number: '02',
        heading: 'Salga e posicionamento das fibras',
        paragraphs: [
          'Seque completamente a superfície com papel-toalha antes de temperar. A umidade impede a reação de Maillard e cozinha a carne no vapor em vez de formar crosta aromática.',
          'Para a peça inteira na grelha, prefira sal grosso triturado ou sal de parrilla aplicado dez minutos antes do fogo. Caso opte por medalhões de três dedos, corte sempre a favor da fibra para que o corte final no prato seja perpendicular a ela.',
        ],
      },
      {
        id: 'selagem-e-braseiro',
        number: '03',
        heading: 'Condução de calor e descanso',
        paragraphs: [
          'Comece selando a face da gordura em altura média, permitindo que derreta de modo lento sem gotejar labaredas insistentes. Mantenha uma zona de braseiro moderado ao lado para finalizar com tranquilidade.',
          'Retire a carne quando o termômetro interno marcar 51 °C se desejar o ponto menos (ao redor de 54 °C após o descanso). Deixe repousar sobre tábua de madeira por seis a oito minutos antes da primeira fatia.',
        ],
      },
    ],
    closingNote:
      'Fatie em tiras finas contra a fibra e finalize com flor de sal apenas no prato. Menos interferência revela mais caráter do pasto e do fogo.',
    tags: ['picanha', 'parrilla', 'selagem', 'corte bovino'],
  },
  {
    id: 'art-costela-fogo-chao',
    slug: 'costela-janela-no-fogo-de-chao',
    catalogCode: 'CAD. 2026.02',
    title: 'Costela janela: paciência, colágeno e seis horas de brasa baixa',
    subtitle: 'Os princípios térmicos que transformam o corte mais fibroso do boi em carne que se desfaz no garfo.',
    excerpt:
      'Entenda a diferença entre costela ponta de agulha e janela, a distância ideal da lenha e o ponto exato de viragem dos ossos.',
    category: 'cortes',
    author: 'Henrique Albuquerque',
    authorRole: 'Mestre Assador & Editor',
    publishedAt: '2026-12-23T11:30:00.000Z',
    readTime: '8 min',
    imageUrl: '/src/assets/images/cut_costela_fogo_1798484896052.jpg',
    imageCaption: 'Fig. 2 — Costela janela após descanso em tábua de carvalho, exibindo crosta escura e suco preservado.',
    source: 'editorial',
    specs: {
      cut: 'Costela janela (3,5 kg)',
      difficulty: 'Mestre',
      fireTemp: '130 °C a 150 °C (calor indireto)',
      internalTemp: '93 °C a 95 °C',
      totalTime: '6 h 30 min',
      servings: '8 a 10 pessoas',
    },
    pullQuote:
      'Na costela longa, o relógio é apenas sugestão. Quem decide a hora de servir é a retração da carne na ponta do osso.',
    chapters: [
      {
        id: 'corte-janela',
        number: '01',
        heading: 'Por que escolher a janela',
        paragraphs: [
          'A região conhecida como janela reúne ossos largos e achatados, camadas alternadas de músculo e gordura entremeada e uma membrana fibrosa firme que funciona como isolante natural durante horas de calor.',
          'Peças entre três e quatro quilos mantêm equilíbrio entre rendimento e tempo de cocção. Solicite ao açougueiro uma ripa uniforme, com pelo menos quatro dedos de altura.',
        ],
      },
      {
        id: 'arquitetura-do-fogo',
        number: '02',
        heading: 'Fogo lateral e ritmo da lenha',
        paragraphs: [
          'Seja em churrasqueira de alvenaria ou no fogo de chão, nunca posicione a costela diretamente sobre labaredas ativas. Monte o braseiro com lenha de macieira, laranjeira ou eucalipto bem curado a cerca de 45 centímetros de distância.',
          'Mantenha os ossos voltados para a fonte de calor durante quatro horas e meia. Eles atuam como dissipadores que protegem a parte carnuda enquanto conduzem temperatura ao interior.',
        ],
      },
      {
        id: 'finalizacao-e-corte',
        number: '03',
        heading: 'Viragem final e descanso prolongado',
        paragraphs: [
          'Quando os ossos começarem a se soltar com leve pressão dos dedos, vire a face da carne para o braseiro por cerca de uma hora apenas para formar uma crosta dourada e profunda.',
          'Envolva folgadamente em papel-manteiga ou descanse fora do calor por vinte minutos. Os sucos internos se redistribuem e cada fatia se mantém úmida até o centro.',
        ],
      },
    ],
    closingNote:
      'Guarde os ossos e as aparas da crosta para um caldo escuro no dia seguinte. Nada se perde ao redor de uma boa brasa.',
    tags: ['costela', 'fogo de chão', 'cocção lenta', 'lenha'],
  },
  {
    id: 'art-ancho-marmoreio',
    slug: 'bife-ancho-marmoreio-e-descanso',
    catalogCode: 'CAD. 2026.03',
    title: 'Bife ancho: leitura do marmoreio e espessura ideal para a grelha',
    subtitle: 'Como tirar o máximo proveito do miolo do contrafilé entre a capa de gordura e o olho central.',
    excerpt:
      'Do corte correto de 4 centímetros à escolha do sal em flocos, um retrato técnico de um dos cortes mais equilibrados da parrilla.',
    category: 'cortes',
    author: 'Clara Mendonça',
    authorRole: 'Pesquisadora de Açougue & Cortes',
    publishedAt: '2026-12-20T09:15:00.000Z',
    readTime: '5 min',
    imageUrl: '/src/assets/images/cut_ancho_tomahawk_1798484896947.jpg',
    imageCaption: 'Fig. 3 — Ancho com marmoreio fino descansando em ardósia antes da têmpera com sal marinho.',
    source: 'editorial',
    specs: {
      cut: 'Bife ancho (400 g a peça)',
      difficulty: 'Iniciante',
      fireTemp: '260 °C (2 segundos à mão)',
      internalTemp: '55 °C ao ponto',
      totalTime: '22 min',
      servings: '2 pessoas',
    },
    pullQuote:
      'Um ancho bem marmorizado não precisa de marinadas: gordura intramuscular, sal limpo e brasa firme já escrevem toda a receita.',
    chapters: [
      {
        id: 'anatomia-do-ancho',
        number: '01',
        heading: 'A divisão entre olho e ceja',
        paragraphs: [
          'Retirado das primeiras vértebras torácicas, o bife ancho reúne dois músculos distintos unidos por uma pequena faixa de gordura: o olho central, mais delicado, e a ceja externa, de sabor intenso e textura amanteigada.',
          'Cortes muito finos impedem que a crosta caramelize sem passar do ponto. Trabalhe sempre com bifes entre três e quatro centímetros de altura.',
        ],
      },
      {
        id: 'temperatura-e-grelha',
        number: '02',
        heading: 'Pré-aquecimento da grelha',
        paragraphs: [
          'Aqueça a grelha argentina ou de ferro fundido por dez minutos antes de apoiar o bife. O chiado imediato indica que a superfície atingiu temperatura suficiente para selar sem grudar.',
          'Gire o corte a cada dois minutos em vez de esperar um único lado queimar. Esse movimento contínuo produz interior rosado de borda a borda.',
        ],
      },
    ],
    closingNote:
      'Experimente finalizar com manteiga clarificada, alecrim fresco e um toque discreto de pimenta-do-reino recém-moída.',
    tags: ['ancho', 'marmoreio', 'parrilla', 'ponto da carne'],
  },
  {
    id: 'art-choripan-chimichurri',
    slug: 'choripan-artesanal-e-chimichurri-de-verdade',
    catalogCode: 'CAD. 2026.04',
    title: 'Choripán artesanal e o chimichurri descansado por 24 horas',
    subtitle: 'Equilíbrio de acidez, ervas frescas e embutido grelhado lentamente sobre pão de fermentação natural.',
    excerpt:
      'A receita clássica de abertura de qualquer churrasco sério, com proporção exata entre orégano, salsinha, vinagre de vinho tinto e azeite.',
    category: 'receitas',
    author: 'Mateus Carvalho',
    authorRole: 'Cozinheiro de Brasa',
    publishedAt: '2026-12-17T16:45:00.000Z',
    readTime: '4 min',
    imageUrl: '/src/assets/images/recipe_choripan_chimichurri_1798484898353.jpg',
    imageCaption: 'Fig. 4 — Fatias de linguiça artesanal sobre pão de levain tostado com chimichurri de descanso.',
    source: 'editorial',
    specs: {
      difficulty: 'Iniciante',
      fireTemp: '200 °C (brasa média)',
      totalTime: '30 min',
      servings: '6 porções',
    },
    pullQuote:
      'Chimichurri feito na hora tem perfume cru; após vinte e quatro horas de descanso em vidro, ganha coesão e suaviza o ardor do alho.',
    ingredients: [
      '6 linguiças artesanais de pernil suíno com erva-doce',
      '1 pão italiano ou baguete de fermentação natural',
      '1 maço de salsinha fresca picada na faca',
      '2 colheres de sopa de orégano seco de boa procedência',
      '3 dentes de alho bem picados',
      '1 colher de chá de pimenta calabresa em flocos',
      '80 ml de vinagre de vinho tinto envelhecido',
      '150 ml de azeite extravirgem',
      'Sal marinho fino a gosto',
    ],
    chapters: [
      {
        id: 'hidratacao-do-molho',
        number: '01',
        heading: 'Preparando o chimichurri de véspera',
        paragraphs: [
          'Antes de tudo, hidrate o orégano e a pimenta calabresa com duas colheres de água morna por cinco minutos. Esse gesto simples desperta os óleos essenciais das ervas secas e evita textura arenosa no molho.',
          'Em seguida, misture salsinha, alho, sal e vinagre. Incorpore o azeite lentamente em fio até formar emulsão leve e armazene em pote de vidro fechado fora da luz direta até o dia seguinte.',
        ],
      },
      {
        id: 'coccao-sem-furar',
        number: '02',
        heading: 'Grelhando a linguiça sem perder suculência',
        paragraphs: [
          'Jamais fure a tripa com o garfo. Deixe a linguiça assar inteira em fogo médio por quinze minutos, girando devagar até a pele ficar dourada e tensa.',
          'Apenas nos últimos três minutos abra ao meio no sentido longitudinal (corte borboleta) ou fatie em diagonal para selar rapidamente e receber o calor do pão tostado.',
        ],
      },
    ],
    closingNote:
      'Sirva ainda fumegante, com o pão levemente passado na grelha para absorver a gordura aromática e a acidez do vinagre.',
    tags: ['choripán', 'chimichurri', 'entrada', 'suíno'],
  },
  {
    id: 'art-pao-alho-farofa',
    slug: 'pao-de-alho-na-brasa-e-farofa-de-manteiga',
    catalogCode: 'CAD. 2026.05',
    title: 'Pão de alho gratinado e farofa dourada na frigideira de ferro',
    subtitle: 'Dois acompanhamentos indispensáveis elevados com alho assado inteiro e farinha de mandioca tostada devagar.',
    excerpt:
      'Substitua pastas prontas por alho confitado na própria brasa e aprenda a dar crocância limpa à farofa sem excesso de óleo.',
    category: 'receitas',
    author: 'Clara Mendonça',
    authorRole: 'Pesquisadora de Açougue & Cortes',
    publishedAt: '2026-12-13T10:20:00.000Z',
    readTime: '5 min',
    imageUrl: '/src/assets/images/recipe_pao_alho_farofa_1798484897453.jpg',
    imageCaption: 'Fig. 5 — Pão de alho tostado ao queijo acompanhado de farofa de ferro fundido.',
    source: 'editorial',
    specs: {
      difficulty: 'Iniciante',
      fireTemp: '190 °C (zona branda)',
      totalTime: '28 min',
      servings: '6 porções',
    },
    pullQuote:
      'O alho assado perde a agressividade e entrega doçura amendoada — o par exato para queijos curados e carnes de sabor marcado.',
    ingredients: [
      '2 cabeças inteiras de alho envoltas em papel-alumínio com azeite',
      '120 g de manteiga sem sal em ponto de pomada',
      '100 g de queijo meia-cura ou gruyère ralado grosso',
      '1 pão rústico fatiado grosso',
      '2 xícaras de farinha de mandioca flocada (tipo biju)',
      '1 cebola roxa fatiada em meias-luas finas',
      '80 g de bacon curado picado miúdo',
      'Salsinha fresca e sal fino',
    ],
    chapters: [
      {
        id: 'creme-de-alho',
        number: '01',
        heading: 'O segredo do alho assado na cinza',
        paragraphs: [
          'Enrole as cabeças de alho cortadas no topo com um fio de azeite e coloque diretamente na borda da cinza morna por vinte e cinco minutos. Ao apertar a casca, os dentes saem em pasta adocicada e sedosa.',
          'Misture a pasta com a manteiga, o queijo ralado e salsinha picada. Espalhe generosamente sobre as fatias grossas de pão e toste na parte alta da grelha até borbulhar.',
        ],
      },
      {
        id: 'farofa-de-ferro',
        number: '02',
        heading: 'Farofa tostada em camadas de sabor',
        paragraphs: [
          'Na frigideira de ferro fundido, doure primeiro o bacon em sua própria gordura. Retire os cubos crocantes e refogue a cebola lentamente até caramelizar as bordas.',
          'Baixe o calor, adicione uma colher de manteiga e entre com a farinha aos poucos, mexendo sem parar por seis minutos até que cada floco fique perfumado e dourado.',
        ],
      },
    ],
    closingNote:
      'Incorpore o bacon apenas ao desligar o calor para manter o contraste crocante até a última colherada.',
    tags: ['acompanhamento', 'pão de alho', 'farofa', 'ferro fundido'],
  },
  {
    id: 'art-controle-do-braseiro',
    slug: 'gestao-de-braseiro-carvao-lenha-e-zonas',
    catalogCode: 'CAD. 2026.06',
    title: 'Arquitetura do braseiro: duas zonas de calor e escolha da lenha',
    subtitle: 'Por que dominar o fogo vale mais do que qualquer tempero sofisticado ou faca importada.',
    excerpt:
      'Aprenda a ler a cor da cinza, separar zonas de selagem e descanso e escolher entre carvão de eucalipto, acácia e lenhas frutíferas.',
    category: 'dicas',
    author: 'Henrique Albuquerque',
    authorRole: 'Mestre Assador & Editor',
    publishedAt: '2026-12-09T13:00:00.000Z',
    readTime: '7 min',
    imageUrl: '/src/assets/images/technique_charcoal_fire_1798484898792.jpg',
    imageCaption: 'Fig. 6 — Braseiro de eucalipto coberto por película branca de cinza: sinal de calor limpo e constante.',
    source: 'editorial',
    specs: {
      difficulty: 'Iniciante',
      fireTemp: 'Dupla zona: 140 °C / 260 °C',
      totalTime: '40 min de acendimento',
    },
    pullQuote:
      'Não se assa carne no fogo; assa-se na brasa. Enquanto houver chama amarela agitada, o churrasco ainda não começou.',
    chapters: [
      {
        id: 'duas-zonas',
        number: '01',
        heading: 'Desenhando duas zonas térmicas',
        paragraphs: [
          'O erro mais comum do assador iniciante é espalhar carvão por toda a extensão da churrasqueira. Sem área de escape, qualquer pingo de gordura levanta labareda e não há para onde mover a peça.',
          'Concentre cerca de setenta por cento da brasa em um dos lados para selagem vigorosa e deixe o restante com uma camada fina e branda. Assim você sela forte e conclui no ponto sem sobressaltos.',
        ],
      },
      {
        id: 'ponto-da-cinza',
        number: '02',
        heading: 'Lendo o carvão pela cinza',
        paragraphs: [
          'Carvão preto soltando fumaça espessa transfere gosto acre e fuligem. Aguarde até que os pedaços fiquem revestidos por uma camada cinza-clara e revelem núcleo alaranjado estável.',
          'Use o teste prático da palma da mão a quinze centímetros da grelha: dois segundos suportáveis indicam fogo alto para bifes; quatro a cinco segundos marcam calor médio para frango, linguiças e legumes.',
        ],
      },
      {
        id: 'lenhas-e-aromas',
        number: '03',
        heading: 'Escolha consciente de combustível',
        paragraphs: [
          'Para uso cotidiano, o carvão vegetal denso de eucalipto ou acácia oferece brasa duradoura e baixa produção de faíscas. Nunca recorra a madeiras resinosas como pinus ou restos de construção.',
          'Se desejar aroma sutil de defumação, adicione apenas uma pequena lasca de macieira, goiabeira ou laranjeira seca sobre a borda da brasa nos primeiros vinte minutos.',
        ],
      },
    ],
    closingNote:
      'Acenda sempre com quarenta minutos de antecedência. Churrasco apressado costuma dar lugar a fuligem e carne tensa.',
    tags: ['braseiro', 'carvão', 'técnica', 'controle de calor'],
  },
];
