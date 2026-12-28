export type ArticleCategory = 'cortes' | 'receitas' | 'dicas';

export interface ArticleChapter {
  id: string;
  number: string;
  heading: string;
  paragraphs: string[];
}

export interface ArticleSpecs {
  cut?: string;
  difficulty: 'Iniciante' | 'Intermediário' | 'Mestre';
  fireTemp: string;
  internalTemp?: string;
  totalTime: string;
  servings?: string;
}

export interface Article {
  id: string;
  slug: string;
  catalogCode: string;
  title: string;
  subtitle: string;
  excerpt: string;
  category: ArticleCategory;
  author: string;
  authorRole: string;
  publishedAt: string;
  readTime: string;
  imageUrl: string;
  imageCaption: string;
  featured?: boolean;
  source: 'editorial' | 'auto';
  specs: ArticleSpecs;
  pullQuote: string;
  ingredients?: string[];
  chapters: ArticleChapter[];
  closingNote: string;
  tags: string[];
}

export interface AutomationLogEntry {
  id: string;
  timestamp: string;
  status: 'sucesso' | 'erro';
  trigger: 'manual' | 'agendado';
  category: ArticleCategory;
  articleTitle?: string;
  articleSlug?: string;
  message: string;
}

export interface AutomationConfig {
  enabled: boolean;
  intervalHours: 1 | 6 | 12 | 24;
  categoryMode: 'rotacao' | ArticleCategory;
  nextCategory: ArticleCategory;
  lastRunAt: string | null;
  nextRunAt: string | null;
}

export interface AutomationState {
  config: AutomationConfig;
  logs: AutomationLogEntry[];
  totalAutoArticles: number;
}

export interface CloudflareKitFile {
  id: string;
  path: string;
  title: string;
  description: string;
  language: string;
  content: string;
}

export const CATEGORY_LABELS: Record<ArticleCategory, string> = {
  cortes: 'Cortes',
  receitas: 'Receitas',
  dicas: 'Dicas & Técnicas',
};

export const CATEGORY_DESCRIPTIONS: Record<ArticleCategory, string> = {
  cortes: 'Anatomia bovina e suína, marmoreio, espessura de corte e ponto ideal na grelha.',
  receitas: 'Preparos autorais de brasa, molhos frescos, acompanhamentos clássicos e embutidos.',
  dicas: 'Gestão de calor, escolha de lenha e carvão, descanso térmico e conservação.',
};

export const CATEGORY_IMAGES: Record<ArticleCategory, string> = {
  cortes: '/src/assets/images/cut_ancho_tomahawk_1798484896947.jpg',
  receitas: '/src/assets/images/recipe_choripan_chimichurri_1798484898353.jpg',
  dicas: '/src/assets/images/technique_charcoal_fire_1798484898792.jpg',
};
