import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';

const AUTO_JSON_PATH = path.resolve('src/data/autoArticles.json');
const INSIGHTS_DIR = path.resolve('src/content/insights');
const CATEGORIES = ['cortes', 'receitas', 'dicas'];

const CATEGORY_IMAGES = {
  cortes: '/src/assets/images/cut_ancho_tomahawk_1798484896947.jpg',
  receitas: '/src/assets/images/recipe_choripan_chimichurri_1798484898353.jpg',
  dicas: '/src/assets/images/technique_charcoal_fire_1798484898792.jpg',
};

const DEFAULT_TOPICS = {
  cortes: [
    'Fraldinha na brasa: limpeza da peca, direcao da fibra e selagem rapida',
    'Cupim casqueirado: coccao lenta com manteiga e sal de parrilla',
    'Bife de chorizo: crosta caramelizada e ponto uniforme',
    'Maminha na grelha: ponto ideal e corte transversal',
    'Tomahawk bovino: metodo de selagem reversa com termometro',
  ],
  receitas: [
    'Vinagrete rustico de tomate assado na brasa e cebola roxa',
    'Batata ao murro defumada com manteiga de ervas e flor de sal',
    'Sobrecoxa desossada com laranja, alho e paprica defumada',
    'Abacaxi assado inteiro com canela e mel silvestre',
    'Queijo coalho na brasa com melado de cana e pimenta-rosa',
  ],
  dicas: [
    'O papel do descanso termico antes de fatiar a carne',
    'Sal grosso versus sal de parrilla: quando aplicar cada um',
    'Como acender a churrasqueira sem alcool liquido',
    'Afiacao e cuidado de facas de churrasco entre assados',
    'Como definir a altura da grelha com o teste termico da mao',
  ],
};

const AUTHORS = [
  { name: 'Henrique Albuquerque', role: 'Mestre Assador & Editor' },
  { name: 'Clara Mendonça', role: 'Pesquisadora de Açougue & Cortes' },
  { name: 'Mateus Carvalho', role: 'Cozinheiro de Brasa' },
];

const SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    subtitle: { type: 'string' },
    excerpt: { type: 'string' },
    imageCaption: { type: 'string' },
    readTime: { type: 'string' },
    specs: {
      type: 'object',
      properties: {
        cut: { type: 'string' },
        difficulty: { type: 'string', enum: ['Iniciante', 'Intermediário', 'Mestre'] },
        fireTemp: { type: 'string' },
        internalTemp: { type: 'string' },
        totalTime: { type: 'string' },
        servings: { type: 'string' },
      },
      required: ['difficulty', 'fireTemp', 'totalTime'],
    },
    pullQuote: { type: 'string' },
    ingredients: { type: 'array', items: { type: 'string' } },
    chapters: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          number: { type: 'string' },
          heading: { type: 'string' },
          paragraphs: { type: 'array', items: { type: 'string' } },
        },
        required: ['id', 'number', 'heading', 'paragraphs'],
      },
    },
    closingNote: { type: 'string' },
    tags: { type: 'array', items: { type: 'string' } },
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
};

function slugify(value) {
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

function toAstroMarkdown(article) {
  const esc = (s) => String(s || '').replace(/"/g, '\\"').replace(/\n/g, ' ');
  const fm = [
    '---',
    `title: "${esc(article.title)}"`,
    `subtitle: "${esc(article.subtitle)}"`,
    `description: "${esc(article.excerpt)}"`,
    `pubDate: ${article.publishedAt}`,
    `category: "${article.category}"`,
    `catalogCode: "${article.catalogCode}"`,
    `author: "${esc(article.author)}"`,
    `authorRole: "${esc(article.authorRole)}"`,
    `readTime: "${article.readTime}"`,
    `image: "${article.imageUrl}"`,
    `imageCaption: "${esc(article.imageCaption)}"`,
    `difficulty: "${article.specs.difficulty}"`,
    `fireTemp: "${esc(article.specs.fireTemp)}"`,
    article.specs.internalTemp ? `internalTemp: "${esc(article.specs.internalTemp)}"` : null,
    article.specs.cut ? `cut: "${esc(article.specs.cut)}"` : null,
    `totalTime: "${esc(article.specs.totalTime)}"`,
    article.specs.servings ? `servings: "${esc(article.specs.servings)}"` : null,
    `source: "auto"`,
    `tags: [${article.tags.map((t) => `"${esc(t)}"`).join(', ')}]`,
    '---',
    '',
  ].filter((l) => l !== null);

  const body = [];
  if (article.ingredients && article.ingredients.length > 0) {
    body.push('## Ingredientes', '');
    for (const item of article.ingredients) body.push(`- ${item}`);
    body.push('');
  }
  for (const ch of article.chapters) {
    body.push(`## ${ch.number}. ${ch.heading}`, '');
    for (const p of ch.paragraphs) body.push(p, '');
  }
  if (article.pullQuote) body.push(`> ${article.pullQuote}`, '');
  if (article.closingNote) body.push('---', '', `*Nota de bancada:* ${article.closingNote}`, '');
  return [...fm, ...body].join('\n');
}

async function main() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim().replace(/^["']|["']$/g, '');
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY ausente nas variaveis de ambiente.');
  }

  const existing = fs.existsSync(AUTO_JSON_PATH)
    ? JSON.parse(fs.readFileSync(AUTO_JSON_PATH, 'utf8'))
    : [];

  const requestedMode = (process.env.POST_CATEGORY || 'rotacao').trim().toLowerCase();
  const category = CATEGORIES.includes(requestedMode)
    ? requestedMode
    : CATEGORIES[existing.length % CATEGORIES.length];

  const existingTitles = existing.map((a) => a.title);
  const pool = DEFAULT_TOPICS[category];
  const topic =
    (process.env.POST_TOPIC || '').trim() ||
    pool.find((t) => !existingTitles.some((e) => e.toLowerCase().includes(t.split(':')[0].toLowerCase()))) ||
    pool[existing.length % pool.length];

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    system_instruction:
      'Voce e editor-chefe do caderno brasileiro Brasa & Oficio, um blog de churrasco sobrio e elegante inspirado no tema fidus-astro. Escreva exclusivamente em portugues do Brasil culto e natural, sem emojis e sem sensacionalismo.',
    input: `Redija um artigo completo inedito na editoria "${category}". Tema: ${topic}. Evite repetir: ${existingTitles.slice(0, 12).join('; ')}. Inclua exatamente 3 capitulos com 2 paragrafos substanciais cada e retorne JSON valido.`,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: SCHEMA,
    },
  });

  const raw = interaction.output_text?.trim();
  if (!raw) throw new Error('Nenhum conteudo retornado pelo Gemini.');
  const parsed = JSON.parse(raw);

  const seq = 6 + existing.length + 1;
  const year = new Date().getFullYear();
  const author = AUTHORS[seq % AUTHORS.length];
  let slug = slugify(parsed.title || topic) || `artigo-${Date.now()}`;
  if (existing.some((a) => a.slug === slug)) {
    slug = `${slug}-${seq}`;
  }

  const article = {
    id: `art-gh-${Date.now()}`,
    slug,
    catalogCode: `CAD. ${year}.${String(seq).padStart(2, '0')}`,
    title: parsed.title,
    subtitle: parsed.subtitle,
    excerpt: parsed.excerpt,
    category,
    author: author.name,
    authorRole: author.role,
    publishedAt: new Date().toISOString(),
    readTime: parsed.readTime || '5 min',
    imageUrl:
      category === 'cortes' && seq % 2 === 0
        ? '/src/assets/images/cut_costela_fogo_1798484896052.jpg'
        : category === 'receitas' && seq % 2 === 0
        ? '/src/assets/images/recipe_pao_alho_farofa_1798484897453.jpg'
        : CATEGORY_IMAGES[category],
    imageCaption: parsed.imageCaption || `Fig. ${seq} — ${topic}.`,
    source: 'auto',
    specs: {
      cut: parsed.specs?.cut,
      difficulty: parsed.specs?.difficulty || 'Intermediário',
      fireTemp: parsed.specs?.fireTemp || '220 °C',
      internalTemp: parsed.specs?.internalTemp,
      totalTime: parsed.specs?.totalTime || '40 min',
      servings: parsed.specs?.servings,
    },
    pullQuote: parsed.pullQuote,
    ingredients:
      Array.isArray(parsed.ingredients) && parsed.ingredients.length > 0
        ? parsed.ingredients
        : undefined,
    chapters: (parsed.chapters || []).map((ch, idx) => ({
      id: slugify(ch.id || ch.heading || `cap-${idx + 1}`),
      number: ch.number || String(idx + 1).padStart(2, '0'),
      heading: ch.heading,
      paragraphs: Array.isArray(ch.paragraphs) ? ch.paragraphs : [],
    })),
    closingNote: parsed.closingNote,
    tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 5) : [category, 'churrasco'],
  };

  existing.unshift(article);
  fs.mkdirSync(path.dirname(AUTO_JSON_PATH), { recursive: true });
  fs.writeFileSync(AUTO_JSON_PATH, JSON.stringify(existing, null, 2) + '\n', 'utf8');

  fs.mkdirSync(INSIGHTS_DIR, { recursive: true });
  fs.writeFileSync(path.join(INSIGHTS_DIR, `${slug}.md`), toAstroMarkdown(article), 'utf8');

  try {
    const { generateSitemap } = await import('./generate-sitemap.mjs');
    generateSitemap();
  } catch (sitemapErr) {
    console.warn('Aviso ao atualizar sitemap.xml:', sitemapErr);
  }

  console.log(`Publicado: ${article.title} (${slug})`);
}

main().catch((err) => {
  const rawBody =
    err && typeof err === 'object' && 'body' in err && typeof err.body === 'string'
      ? err.body
      : '';
  const rawMessage = err instanceof Error ? err.message : String(err);
  const detail = rawBody || rawMessage;
  const singleLine = detail.replace(/\s+/g, ' ').slice(0, 400);
  console.error(`::error::Falha ao gerar artigo: ${singleLine}`);
  console.error(err);
  process.exit(1);
});
