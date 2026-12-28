import fs from 'fs';
import path from 'path';
import { SEED_ARTICLES } from '../src/data/seedArticles.ts';
import type {
  Article,
  ArticleCategory,
  AutomationConfig,
  AutomationLogEntry,
} from '../src/types/blog.ts';

interface BlogDatabase {
  articles: Article[];
  automation: AutomationConfig;
  logs: AutomationLogEntry[];
  subscribers: { email: string; subscribedAt: string }[];
  sequence: number;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'blog-store.json');

const CATEGORY_ROTATION: ArticleCategory[] = ['cortes', 'receitas', 'dicas'];

function getDefaultDatabase(): BlogDatabase {
  const intervalHours = 12 as const;
  return {
    articles: SEED_ARTICLES,
    automation: {
      enabled: true,
      intervalHours,
      categoryMode: 'rotacao',
      nextCategory: 'cortes',
      lastRunAt: null,
      nextRunAt: new Date(Date.now() + intervalHours * 3600 * 1000).toISOString(),
    },
    logs: [],
    subscribers: [],
    sequence: SEED_ARTICLES.length,
  };
}

let memoryCache: BlogDatabase | null = null;

function ensureDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

const AUTO_ARTICLES_PATH = path.resolve(process.cwd(), 'src/data/autoArticles.json');

function loadGitHubAutoArticles(): Article[] {
  if (!fs.existsSync(AUTO_ARTICLES_PATH)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(AUTO_ARTICLES_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Article[]) : [];
  } catch {
    return [];
  }
}

function mergeUniqueArticles(primary: Article[], extra: Article[]): Article[] {
  const seen = new Set(primary.map((a) => a.slug));
  const merged = [...primary];
  for (const item of extra) {
    if (item && item.slug && !seen.has(item.slug)) {
      seen.add(item.slug);
      merged.push(item);
    }
  }
  return merged;
}

export function loadStore(): BlogDatabase {
  if (memoryCache) {
    return memoryCache;
  }
  ensureDir();
  const autoFromGitHub = loadGitHubAutoArticles();
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<BlogDatabase>;
      const baseArticles =
        Array.isArray(parsed.articles) && parsed.articles.length > 0
          ? parsed.articles
          : SEED_ARTICLES;
      const mergedArticles = mergeUniqueArticles(baseArticles, autoFromGitHub);
      memoryCache = {
        articles: mergedArticles,
        automation: {
          ...getDefaultDatabase().automation,
          ...(parsed.automation ?? {}),
        },
        logs: Array.isArray(parsed.logs) ? parsed.logs : [],
        subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : [],
        sequence: Math.max(
          typeof parsed.sequence === 'number' ? parsed.sequence : SEED_ARTICLES.length,
          mergedArticles.length
        ),
      };
      return memoryCache;
    } catch {
      // Fall back to fresh default if JSON was corrupted
    }
  }
  const fresh = getDefaultDatabase();
  fresh.articles = mergeUniqueArticles(fresh.articles, autoFromGitHub);
  fresh.sequence = Math.max(fresh.sequence, fresh.articles.length);
  memoryCache = fresh;
  saveStore(memoryCache);
  return memoryCache;
}

export function saveStore(db: BlogDatabase): void {
  ensureDir();
  memoryCache = db;
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

export function listArticles(category?: string, query?: string): Article[] {
  const db = loadStore();
  let items = [...db.articles].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  if (category && CATEGORY_ROTATION.includes(category as ArticleCategory)) {
    items = items.filter((a) => a.category === category);
  }

  if (query && query.trim()) {
    const q = query.trim().toLowerCase();
    items = items.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q)) ||
        (a.specs.cut && a.specs.cut.toLowerCase().includes(q))
    );
  }

  return items;
}

export function getArticleBySlug(slug: string): Article | undefined {
  const db = loadStore();
  return db.articles.find((a) => a.slug === slug);
}

export function addGeneratedArticle(article: Article): Article {
  const db = loadStore();
  let uniqueSlug = article.slug;
  let counter = 2;
  while (db.articles.some((a) => a.slug === uniqueSlug)) {
    uniqueSlug = `${article.slug}-${counter}`;
    counter += 1;
  }
  const finalized: Article = { ...article, slug: uniqueSlug };
  db.articles.unshift(finalized);
  db.sequence += 1;
  saveStore(db);
  return finalized;
}

export function deleteArticleBySlug(slug: string): boolean {
  const db = loadStore();
  const initialLen = db.articles.length;
  db.articles = db.articles.filter((a) => a.slug !== slug);
  if (db.articles.length === initialLen) {
    return false;
  }
  saveStore(db);
  return true;
}

export function getNextSequenceNumber(): number {
  return loadStore().sequence + 1;
}

export function getNextRotatedCategory(current: ArticleCategory): ArticleCategory {
  const idx = CATEGORY_ROTATION.indexOf(current);
  return CATEGORY_ROTATION[(idx + 1) % CATEGORY_ROTATION.length];
}

export function getAutomationState() {
  const db = loadStore();
  return {
    config: db.automation,
    logs: db.logs.slice(0, 30),
    totalAutoArticles: db.articles.filter((a) => a.source === 'auto').length,
  };
}

export function updateAutomationConfig(
  patch: Partial<Pick<AutomationConfig, 'enabled' | 'intervalHours' | 'categoryMode' | 'nextCategory'>>
): AutomationConfig {
  const db = loadStore();
  const nextInterval = patch.intervalHours ?? db.automation.intervalHours;
  const nextEnabled = patch.enabled ?? db.automation.enabled;
  const nextMode = patch.categoryMode ?? db.automation.categoryMode;
  const nextCat =
    nextMode === 'rotacao'
      ? patch.nextCategory ?? db.automation.nextCategory
      : nextMode;

  const nextRunAt = nextEnabled
    ? new Date(Date.now() + nextInterval * 3600 * 1000).toISOString()
    : null;

  db.automation = {
    ...db.automation,
    enabled: nextEnabled,
    intervalHours: nextInterval,
    categoryMode: nextMode,
    nextCategory: nextCat,
    nextRunAt,
  };
  saveStore(db);
  return db.automation;
}

export function recordAutomationRun(entry: Omit<AutomationLogEntry, 'id' | 'timestamp'>, advanceRotation: boolean): void {
  const db = loadStore();
  const now = new Date();
  const logEntry: AutomationLogEntry = {
    id: `log-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: now.toISOString(),
    ...entry,
  };
  db.logs.unshift(logEntry);
  if (db.logs.length > 50) {
    db.logs = db.logs.slice(0, 50);
  }
  db.automation.lastRunAt = now.toISOString();
  if (db.automation.enabled) {
    db.automation.nextRunAt = new Date(
      now.getTime() + db.automation.intervalHours * 3600 * 1000
    ).toISOString();
  }
  if (advanceRotation) {
    if (db.automation.categoryMode === 'rotacao') {
      db.automation.nextCategory = getNextRotatedCategory(entry.category);
    } else {
      db.automation.nextCategory = db.automation.categoryMode;
    }
  }
  saveStore(db);
}

export function addSubscriber(email: string): { status: 'created' | 'exists' } {
  const db = loadStore();
  const normalized = email.trim().toLowerCase();
  if (db.subscribers.some((s) => s.email === normalized)) {
    return { status: 'exists' };
  }
  db.subscribers.push({
    email: normalized,
    subscribedAt: new Date().toISOString(),
  });
  saveStore(db);
  return { status: 'created' };
}
