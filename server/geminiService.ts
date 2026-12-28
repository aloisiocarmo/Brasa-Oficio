import { GoogleGenAI } from '@google/genai';
import {
  CATEGORY_IMAGES,
  type Article,
  type ArticleCategory,
} from '../src/types/blog.ts';
import { getNextSequenceNumber } from './store.ts';

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY não está configurada no ambiente do servidor.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 72);
}

const DEFAULT_TOPICS: Record<ArticleCategory, string[]> = {
  cortes: [
    'Fraldinha na brasa: limpeza da peça, direção da fibra e selagem rápida',
    'Cupim casqueirado: técnica de cocção lenta com manteiga e sal de parrilla',
    'Bife de chorizo: equilibrando crosta caramelizada e suculência interna',
    'Maminha na grelha: ponto ideal e corte transversal para máxima maciez',
    'Tomahawk bovino: método de selagem reversa com termômetro',
    'Fralda red e entraña: cortes argentinos de fibra aberta para fogo forte',
  ],
  receitas: [
    'Vinagrete rústico de tomate assado na brasa e cebola roxa',
    'Batata ao murro defumada com manteiga de ervas e flor de sal',
    'Sobrecoxa desossada marinada em laranja, alho e páprica defumada',
    'Abacaxi assado inteiro com canela, mel silvestre e raspas de limão',
    'Queijo coalho na brasa com melado de cana e pimenta-rosa',
    'Molho criollo tradicional e conservas ácidas para cortar a gordura',
  ],
  dicas: [
    'O papel do descanso térmico: por que esperar antes de fatiar a carne',
    'Sal grosso versus sal de parrilla: quando aplicar cada granulação',
    'Como acender a churrasqueira sem álcool líquido nem cheiro residual',
    'Cuidados e afiação de facas de churrasco entre um assado e outro',
    'Como escolher a altura da grelha usando o teste térmico da mão',
    'Armazenamento e descongelamento correto de cortes nobres',
  ],
};

const AUTHORS = [
  { name: 'Henrique Albuquerque', role: 'Mestre Assador & Editor' },
  { name: 'Clara Mendonça', role: 'Pesquisadora de Açougue & Cortes' },
  { name: 'Mateus Carvalho', role: 'Cozinheiro de Brasa' },
];

const ARTICLE_SCHEMA = {
  type: 'object',
  properties: {
    title: {
      type: 'string',
      description: 'Título editorial sóbrio e informativo em português (55 a 82 caracteres), sem exclamações ou sensacionalismo.',
    },
    subtitle: {
      type: 'string',
      description: 'Linha fina elegante em uma frase explicando o foco técnico do artigo.',
    },
    excerpt: {
      type: 'string',
      description: 'Resumo editorial em até duas frases para a listagem do blog.',
    },
    imageCaption: {
      type: 'string',
      description: 'Legenda editorial iniciando com "Fig. — " descrevendo a cena de brasa/corte.',
    },
    readTime: {
      type: 'string',
      description: 'Tempo estimado de leitura, ex: "5 min" ou "6 min".',
    },
    specs: {
      type: 'object',
      properties: {
        cut: { type: 'string', description: 'Nome do corte principal, se aplicável.' },
        difficulty: {
          type: 'string',
          enum: ['Iniciante', 'Intermediário', 'Mestre'],
        },
        fireTemp: { type: 'string', description: 'Ex: "230 °C (brasa média-alta)".' },
        internalTemp: { type: 'string', description: 'Ex: "55 °C ao ponto", se aplicável.' },
        totalTime: { type: 'string', description: 'Ex: "45 min".' },
        servings: { type: 'string', description: 'Ex: "4 a 6 pessoas".' },
      },
      required: ['difficulty', 'fireTemp', 'totalTime'],
    },
    pullQuote: {
      type: 'string',
      description: 'Frase curta e memorável de destaque sobre o ofício da brasa.',
    },
    ingredients: {
      type: 'array',
      items: { type: 'string' },
      description: 'Lista de ingredientes com medidas exatas (preencha especialmente na categoria receitas).',
    },
    chapters: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Identificador slug curto sem acentos.' },
          number: { type: 'string', description: 'Número com dois dígitos: 01, 02, 03.' },
          heading: { type: 'string', description: 'Subtítulo conciso da seção.' },
          paragraphs: {
            type: 'array',
            items: { type: 'string' },
            description: '2 parágrafos densos e bem escritos em português.',
          },
        },
        required: ['id', 'number', 'heading', 'paragraphs'],
      },
      description: 'Exatamente 3 capítulos editoriais progressivos.',
    },
    closingNote: {
      type: 'string',
      description: 'Nota final de bancada do editor, em 1 ou 2 frases.',
    },
    tags: {
      type: 'array',
      items: { type: 'string' },
      description: '3 a 5 palavras-chave em português minúsculo.',
    },
  },
  required: [
    'title',
    'subtitle',
    'excerpt',
    'imageCaption',
    'readTime',
    'specs',
    'pullQuote',
    'chapters',
    'closingNote',
    'tags',
  ],
} as const;

export async function generateChurrascoArticle(options: {
  category: ArticleCategory;
  topic?: string;
  existingTitles: string[];
}): Promise<Article> {
  const ai = getClient();
  const candidates = DEFAULT_TOPICS[options.category];
  const fallbackTopic =
    candidates.find(
      (candidate) =>
        !options.existingTitles.some((t) =>
          t.toLowerCase().includes(candidate.split(':')[0].toLowerCase())
        )
    ) ?? candidates[Math.floor(Math.random() * candidates.length)];

  const chosenTopic = options.topic?.trim() || fallbackTopic;
  const categoryLabel =
    options.category === 'cortes'
      ? 'Cortes de Carne'
      : options.category === 'receitas'
      ? 'Receitas de Brasa'
      : 'Dicas & Técnicas';

  const systemInstruction = `Você é o editor-chefe da publicação brasileira "Brasa & Ofício", um caderno editorial sóbrio, preciso e acolhedor sobre churrasco inspirado na tipografia e na elegância do tema Fidus.
Escreva exclusivamente em português do Brasil (pt-BR) culto e natural, sem jargões exagerados, sem emojis, sem pontos de exclamação em excesso e sem inventar nomes de lojas ou marcas.
Entregue sempre orientação técnica prática e confiável sobre temperatura de brasa, corte de fibras, ponto da carne, preparo de acompanhamentos ou arquitetura de fogo.`;

  const prompt = `Redija um artigo completo inédito para a editoria "${categoryLabel}".
Tema sugerido: ${chosenTopic}
Evite repetir os seguintes títulos já publicados:
${options.existingTitles.slice(0, 12).map((t) => `- ${t}`).join('\n')}

Requisitos:
- Exatamente 3 capítulos com 2 parágrafos substanciais cada.
- Na categoria "receitas", inclua lista de ingredientes realista com medidas precisas.
- Em "cortes" e "dicas", preencha o campo "ingredients" como array vazio ou com os insumos essenciais de tempero.
- Retorne exclusivamente JSON válido seguindo o schema solicitado.`;

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: prompt,
    system_instruction: systemInstruction,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: ARTICLE_SCHEMA,
    },
  });

  const rawJson = interaction.output_text?.trim();
  if (!rawJson) {
    throw new Error('O serviço de geração não retornou conteúdo textual.');
  }

  let parsed: Omit<
    Article,
    'id' | 'slug' | 'catalogCode' | 'category' | 'author' | 'authorRole' | 'publishedAt' | 'imageUrl' | 'source'
  >;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Resposta recebida em formato JSON inválido.');
  }

  const seq = getNextSequenceNumber();
  const year = new Date().getFullYear();
  const author = AUTHORS[seq % AUTHORS.length];
  const baseSlug = slugify(parsed.title || chosenTopic) || `artigo-brasa-${Date.now()}`;

  const chapters = (parsed.chapters || []).map((ch, idx) => ({
    id: slugify(ch.id || ch.heading || `capitulo-${idx + 1}`) || `capitulo-${idx + 1}`,
    number: ch.number || String(idx + 1).padStart(2, '0'),
    heading: ch.heading,
    paragraphs: Array.isArray(ch.paragraphs) ? ch.paragraphs.filter(Boolean) : [],
  }));

  const imageUrl =
    options.category === 'cortes' && seq % 2 === 0
      ? '/src/assets/images/cut_costela_fogo_1798484896052.jpg'
      : options.category === 'receitas' && seq % 2 === 0
      ? '/src/assets/images/recipe_pao_alho_farofa_1798484897453.jpg'
      : CATEGORY_IMAGES[options.category];

  return {
    id: `art-auto-${Date.now()}`,
    slug: baseSlug,
    catalogCode: `CAD. ${year}.${String(seq).padStart(2, '0')}`,
    title: parsed.title,
    subtitle: parsed.subtitle,
    excerpt: parsed.excerpt,
    category: options.category,
    author: author.name,
    authorRole: author.role,
    publishedAt: new Date().toISOString(),
    readTime: parsed.readTime || '5 min',
    imageUrl,
    imageCaption: parsed.imageCaption || `Fig. ${seq} — Registro editorial sobre ${chosenTopic.toLowerCase()}.`,
    source: 'auto',
    specs: {
      cut: parsed.specs?.cut,
      difficulty: parsed.specs?.difficulty || 'Intermediário',
      fireTemp: parsed.specs?.fireTemp || '220 °C (brasa média)',
      internalTemp: parsed.specs?.internalTemp,
      totalTime: parsed.specs?.totalTime || '40 min',
      servings: parsed.specs?.servings,
    },
    pullQuote: parsed.pullQuote,
    ingredients:
      Array.isArray(parsed.ingredients) && parsed.ingredients.length > 0
        ? parsed.ingredients
        : undefined,
    chapters,
    closingNote: parsed.closingNote,
    tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 5) : [options.category, 'churrasco'],
  };
}

export function articleToAstroMarkdown(article: Article): string {
  const escapeYaml = (str: string) => str.replace(/"/g, '\\"').replace(/\n/g, ' ');
  const frontmatterLines = [
    '---',
    `title: "${escapeYaml(article.title)}"`,
    `subtitle: "${escapeYaml(article.subtitle)}"`,
    `description: "${escapeYaml(article.excerpt)}"`,
    `pubDate: ${article.publishedAt}`,
    `category: "${article.category}"`,
    `catalogCode: "${article.catalogCode}"`,
    `author: "${escapeYaml(article.author)}"`,
    `authorRole: "${escapeYaml(article.authorRole)}"`,
    `readTime: "${article.readTime}"`,
    `image: "${article.imageUrl}"`,
    `imageCaption: "${escapeYaml(article.imageCaption)}"`,
    `difficulty: "${article.specs.difficulty}"`,
    `fireTemp: "${escapeYaml(article.specs.fireTemp)}"`,
    article.specs.internalTemp ? `internalTemp: "${escapeYaml(article.specs.internalTemp)}"` : null,
    article.specs.cut ? `cut: "${escapeYaml(article.specs.cut)}"` : null,
    `totalTime: "${escapeYaml(article.specs.totalTime)}"`,
    article.specs.servings ? `servings: "${escapeYaml(article.specs.servings)}"` : null,
    `source: "${article.source}"`,
    `tags: [${article.tags.map((t) => `"${escapeYaml(t)}"`).join(', ')}]`,
    '---',
    '',
  ].filter((line): line is string => line !== null);

  const bodyParts: string[] = [];

  if (article.ingredients && article.ingredients.length > 0) {
    bodyParts.push('## Ingredientes', '');
    for (const item of article.ingredients) {
      bodyParts.push(`- ${item}`);
    }
    bodyParts.push('');
  }

  for (const chapter of article.chapters) {
    bodyParts.push(`## ${chapter.number}. ${chapter.heading}`, '');
    for (const p of chapter.paragraphs) {
      bodyParts.push(p, '');
    }
  }

  if (article.pullQuote) {
    bodyParts.push(`> ${article.pullQuote}`, '');
  }

  if (article.closingNote) {
    bodyParts.push('---', '', `*Nota de bancada:* ${article.closingNote}`, '');
  }

  return [...frontmatterLines, ...bodyParts].join('\n');
}
