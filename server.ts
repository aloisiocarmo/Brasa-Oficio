import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import {
  addGeneratedArticle,
  addSubscriber,
  deleteArticleBySlug,
  getArticleBySlug,
  getAutomationState,
  listArticles,
  loadStore,
  recordAutomationRun,
  updateAutomationConfig,
} from './server/store.ts';
import {
  articleToAstroMarkdown,
  generateChurrascoArticle,
} from './server/geminiService.ts';
import { getCloudflareKitFiles } from './server/cloudflareKit.ts';
import type { ArticleCategory } from './src/types/blog.ts';

const PORT = Number(process.env.PORT || 3000);
const VALID_CATEGORIES = new Set<ArticleCategory>(['cortes', 'receitas', 'dicas']);
let isGenerating = false;

async function runGeneration(options: {
  category: ArticleCategory;
  topic?: string;
  trigger: 'manual' | 'agendado';
}) {
  if (isGenerating) {
    throw new Error('Já existe uma geração de artigo em andamento. Aguarde alguns segundos.');
  }
  isGenerating = true;
  try {
    const existing = listArticles().map((a) => a.title);
    const article = await generateChurrascoArticle({
      category: options.category,
      topic: options.topic,
      existingTitles: existing,
    });
    const saved = addGeneratedArticle(article);
    recordAutomationRun(
      {
        status: 'sucesso',
        trigger: options.trigger,
        category: saved.category,
        articleTitle: saved.title,
        articleSlug: saved.slug,
        message:
          options.trigger === 'agendado'
            ? 'Artigo publicado automaticamente pelo agendador.'
            : 'Artigo gerado e salvo na redação.',
      },
      true
    );
    return saved;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Falha desconhecida ao gerar artigo.';
    recordAutomationRun(
      {
        status: 'erro',
        trigger: options.trigger,
        category: options.category,
        message,
      },
      false
    );
    throw err;
  } finally {
    isGenerating = false;
  }
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Ensure initial store exists on disk
  loadStore();

  // Articles API
  app.get('/api/articles', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    res.json({ articles: listArticles(category, q) });
  });

  app.get('/api/articles/:slug', (req, res) => {
    const article = getArticleBySlug(req.params.slug);
    if (!article) {
      res.status(404).json({ error: 'Artigo não encontrado.' });
      return;
    }
    res.json({ article });
  });

  app.delete('/api/articles/:slug', (req, res) => {
    const removed = deleteArticleBySlug(req.params.slug);
    if (!removed) {
      res.status(404).json({ error: 'Artigo não encontrado.' });
      return;
    }
    res.json({ ok: true });
  });

  app.get('/api/articles/:slug/markdown', (req, res) => {
    const article = getArticleBySlug(req.params.slug);
    if (!article) {
      res.status(404).json({ error: 'Artigo não encontrado.' });
      return;
    }
    const markdown = articleToAstroMarkdown(article);
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${article.slug}.md"`
    );
    res.send(markdown);
  });

  app.get('/api/export/bundle', (_req, res) => {
    const articles = listArticles();
    const files = articles.map((a) => ({
      path: `src/content/insights/${a.slug}.md`,
      slug: a.slug,
      title: a.title,
      category: a.category,
      content: articleToAstroMarkdown(a),
    }));
    res.json({ count: files.length, files });
  });

  // Real Gemini API article generation
  app.post('/api/articles/generate', async (req, res) => {
    try {
      const requestedCategory = req.body?.category as string | undefined;
      const topic = typeof req.body?.topic === 'string' ? req.body.topic.slice(0, 160) : undefined;
      const autoState = getAutomationState();

      const category: ArticleCategory =
        requestedCategory && VALID_CATEGORIES.has(requestedCategory as ArticleCategory)
          ? (requestedCategory as ArticleCategory)
          : autoState.config.nextCategory;

      const article = await runGeneration({
        category,
        topic,
        trigger: 'manual',
      });

      res.status(201).json({ article, automation: getAutomationState() });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao gerar artigo.';
      const status = message.includes('em andamento') ? 409 : 500;
      res.status(status).json({ error: message, automation: getAutomationState() });
    }
  });

  // Automation scheduler API
  app.get('/api/automation', (_req, res) => {
    res.json(getAutomationState());
  });

  app.put('/api/automation', (req, res) => {
    const body = req.body ?? {};
    const validIntervals = new Set([1, 6, 12, 24]);
    const patch: {
      enabled?: boolean;
      intervalHours?: 1 | 6 | 12 | 24;
      categoryMode?: 'rotacao' | ArticleCategory;
    } = {};

    if (typeof body.enabled === 'boolean') {
      patch.enabled = body.enabled;
    }
    if (typeof body.intervalHours === 'number' && validIntervals.has(body.intervalHours)) {
      patch.intervalHours = body.intervalHours as 1 | 6 | 12 | 24;
    }
    if (
      body.categoryMode === 'rotacao' ||
      VALID_CATEGORIES.has(body.categoryMode as ArticleCategory)
    ) {
      patch.categoryMode = body.categoryMode;
    }

    updateAutomationConfig(patch);
    res.json(getAutomationState());
  });

  // Newsletter subscription API
  app.post('/api/newsletter', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      res.status(400).json({ error: 'Informe um endereço de e-mail válido.' });
      return;
    }
    const result = addSubscriber(email);
    res.json({
      ok: true,
      message:
        result.status === 'exists'
          ? 'Este e-mail já está inscrito no caderno semanal.'
          : 'Inscrição confirmada para a edição dominical.',
    });
  });

  // Cloudflare Pages + GitHub Actions Kit API
  app.get('/api/cloudflare-kit', (_req, res) => {
    res.json({ files: getCloudflareKitFiles() });
  });

  // Background scheduler ticker (every 60s)
  const ticker = setInterval(async () => {
    const state = getAutomationState();
    if (!state.config.enabled || !state.config.nextRunAt || isGenerating) {
      return;
    }
    if (Date.now() >= new Date(state.config.nextRunAt).getTime()) {
      try {
        await runGeneration({
          category: state.config.nextCategory,
          trigger: 'agendado',
        });
      } catch (err) {
        console.error('Erro no agendador automático:', err);
      }
    }
  }, 60_000);
  ticker.unref();

  // Vite dev middleware or production static assets
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Brasa & Ofício rodando em http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Falha ao iniciar servidor:', err);
  process.exit(1);
});
