/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  CATEGORY_LABELS,
  type Article,
  type ArticleCategory,
  type AutomationState,
} from './types/blog.ts';
import { formatDatePtBr } from './utils/format.ts';
import { Header, type AppView } from './components/Header.tsx';
import { ArticleImage } from './components/ArticleImage.tsx';
import { PaperFolders } from './components/PaperFolders.tsx';
import { ArticleReader } from './components/ArticleReader.tsx';
import { CategoryArchive } from './components/CategoryArchive.tsx';
import { AutomationStudio } from './components/AutomationStudio.tsx';
import { CloudflareKitView } from './components/CloudflareKitView.tsx';
import { Footer } from './components/Footer.tsx';
import { SignatureMark } from './components/SignatureMark.tsx';
import { SEED_ARTICLES } from './data/seedArticles.ts';
import autoArticlesJson from './data/autoArticles.json';

const STATIC_ARTICLES: Article[] = [
  ...(autoArticlesJson as Article[]),
  ...SEED_ARTICLES,
].sort(
  (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
);

const EMPTY_AUTOMATION: AutomationState = {
  config: {
    enabled: true,
    intervalHours: 24,
    categoryMode: 'rotacao',
    nextCategory: 'cortes',
    lastRunAt: null,
    nextRunAt: null,
  },
  logs: [],
  totalAutoArticles: (autoArticlesJson as Article[]).length,
};

export default function App() {
  const [articles, setArticles] = useState<Article[]>(STATIC_ARTICLES);
  const [automation, setAutomation] = useState<AutomationState>(EMPTY_AUTOMATION);
  const [view, setView] = useState<AppView>('home');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [previousView, setPreviousView] = useState<AppView>('home');
  const [loadError, setLoadError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [articlesRes, autoRes] = await Promise.all([
        fetch('/api/articles'),
        fetch('/api/automation'),
      ]);
      if (articlesRes.ok) {
        const ct = articlesRes.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          const data = (await articlesRes.json()) as { articles: Article[] };
          setArticles(data.articles);
        }
      }
      if (autoRes.ok) {
        const ct = autoRes.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          const autoData = (await autoRes.json()) as AutomationState;
          setAutomation(autoData);
        }
      }
      setLoadError(null);
    } catch {
      // Static hosting (e.g. Cloudflare Pages) uses bundled STATIC_ARTICLES gracefully
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Periodically refresh articles if auto-posting is active
  useEffect(() => {
    if (!automation.config.enabled) {
      return;
    }
    const timer = window.setInterval(fetchData, 60_000);
    return () => window.clearInterval(timer);
  }, [automation.config.enabled, fetchData]);

  const handleNavigate = (nextView: AppView) => {
    if (nextView !== 'article') {
      setPreviousView(nextView);
      setSelectedSlug(null);
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenArticle = (slug: string) => {
    if (view !== 'article') {
      setPreviousView(view);
    }
    setSelectedSlug(slug);
    setView('article');
  };

  const handleBrowseCategory = (category: ArticleCategory) => {
    handleNavigate(category);
  };

  const handleArticleCreated = (article: Article, nextAutomation: AutomationState) => {
    setArticles((prev) => [article, ...prev]);
    setAutomation(nextAutomation);
  };

  const handleDeleteArticle = async (slug: string) => {
    const res = await fetch(`/api/articles/${encodeURIComponent(slug)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setArticles((prev) => prev.filter((a) => a.slug !== slug));
      handleNavigate(previousView === 'article' ? 'home' : previousView);
    }
  };

  const activeArticle =
    view === 'article' && selectedSlug
      ? articles.find((a) => a.slug === selectedSlug) ?? articles[0]
      : null;

  const leadArticle = articles.find((a) => a.featured) ?? articles[0];
  const secondaryArticles = articles
    .filter((a) => a.id !== leadArticle?.id)
    .slice(0, 3);
  const archiveRows = articles
    .filter((a) => a.id !== leadArticle?.id)
    .slice(0, 6);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F4EE] text-[#1C1917]">
      <Header activeView={view} onNavigate={handleNavigate} />

      <main className="flex-1">
        {loadError && (
          <div className="border-b border-[#8A3B1B]/30 bg-[#8A3B1B]/5 px-6 py-2.5 text-center text-xs text-[#6D2E14]">
            {loadError}
          </div>
        )}

        {view === 'home' && leadArticle && (
          <>
            {/* HERO — Fidus warm paper broadsheet stage */}
            <section className="paper-surface border-b border-[#D6CEBE]">
              <div className="mx-auto max-w-[1200px] px-6 py-12 sm:py-16 lg:py-20">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
                  <div className="flex flex-col justify-between gap-8 lg:col-span-5">
                    <div>
                      <p className="animate-ink-rise text-xs font-medium tracking-wider text-[#6B645C]">
                        Caderno Editorial · Churrasco Brasileiro
                      </p>
                      <h1
                        className="animate-ink-rise mt-4 font-display text-4xl font-medium leading-[1.08] tracking-tight text-[#1C1917] sm:text-5xl lg:text-[3.35rem]"
                        style={{ animationDelay: '60ms' }}
                      >
                        O tempo, a brasa e o corte exato.
                      </h1>
                      <p
                        className="animate-ink-rise mt-6 max-w-md text-base leading-relaxed text-[#57534E]"
                        style={{ animationDelay: '120ms' }}
                      >
                        Guias práticos sobre anatomia de carnes, receitas de parrilla e técnica de fogo — com redação automática contínua pronta para GitHub e Cloudflare Pages.
                      </p>
                    </div>

                    <div
                      className="animate-ink-rise flex flex-col gap-6 border-t border-[#D6CEBE] pt-6"
                      style={{ animationDelay: '180ms' }}
                    >
                      <div className="flex flex-wrap items-center gap-5">
                        <button
                          type="button"
                          onClick={() => handleOpenArticle(leadArticle.slug)}
                          className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-sm bg-[#1C1917] px-5 py-3 text-sm font-medium text-[#F7F4EE] transition-colors hover:bg-[#8A3B1B]"
                        >
                          <span>Ler capa da edição</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleNavigate('redacao')}
                          className="nav-link-underline cursor-pointer whitespace-nowrap shrink-0 text-sm font-medium text-[#1C1917]"
                        >
                          Redação Automática
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B645C]">
                        <span className="font-mono tabular-nums">{leadArticle.catalogCode}</span>
                        <span aria-hidden="true">·</span>
                        <span>{CATEGORY_LABELS[leadArticle.category]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{leadArticle.readTime} de leitura</span>
                      </div>
                    </div>
                  </div>

                  {/* Hero Lead Photography */}
                  <div className="flex flex-col lg:col-span-7">
                    <button
                      type="button"
                      onClick={() => handleOpenArticle(leadArticle.slug)}
                      className="group flex h-full cursor-pointer flex-col text-left"
                    >
                      <ArticleImage
                        src={leadArticle.imageUrl}
                        alt={leadArticle.title}
                        priority
                        containerClassName="aspect-[16/9] w-full flex-1 lg:min-h-[380px]"
                        className="h-full w-full object-cover group-hover:scale-[1.02]"
                      />
                      <div className="mt-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                        <p className="font-display text-sm italic text-[#57534E]">
                          {leadArticle.imageCaption}
                        </p>
                        <span className="shrink-0 text-xs font-medium text-[#8A3B1B]">
                          Abrir ensaio
                        </span>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* SECONDARY FEATURES — 3-Column Editorial Plates */}
            <section className="mx-auto max-w-[1200px] px-6 py-20">
              <div className="mb-10 flex flex-col gap-3 border-b border-[#D6CEBE] pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-medium tracking-wider text-[#6B645C]">
                    Edições Recentes
                  </p>
                  <h2 className="mt-1.5 font-display text-3xl font-medium tracking-tight text-[#1C1917]">
                    Destaques da bancada
                  </h2>
                </div>
                <span className="font-mono text-xs tabular-nums text-[#6B645C]">
                  {articles.length} artigos catalogados
                </span>
              </div>

              <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-3">
                {secondaryArticles.map((article) => (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => handleOpenArticle(article.slug)}
                    className="group flex cursor-pointer flex-col text-left"
                  >
                    <ArticleImage
                      src={article.imageUrl}
                      alt={article.title}
                      containerClassName="aspect-[4/3] w-full"
                      className="h-full w-full object-cover group-hover:scale-[1.03]"
                    />
                    <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B645C]">
                      <span>{CATEGORY_LABELS[article.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDatePtBr(article.publishedAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{article.readTime}</span>
                      {article.source === 'auto' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#8A3B1B]">Auto</span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-2 font-display text-xl font-medium leading-snug text-[#1C1917] transition-colors group-hover:text-[#8A3B1B]">
                      {article.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#57534E]">
                      {article.excerpt}
                    </p>
                  </button>
                ))}
              </div>
            </section>

            {/* SIGNATURE FIDUS PAPER FOLDERS */}
            <div className="border-y border-[#D6CEBE] bg-[#EBE6DC]/45">
              <PaperFolders
                articles={articles}
                onOpenArticle={handleOpenArticle}
                onBrowseCategory={handleBrowseCategory}
              />
            </div>

            {/* EDITORIAL ARCHIVE LEDGER + MANIFESTO */}
            <section className="mx-auto max-w-[1200px] px-6 py-20">
              <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
                {/* Compact Reading Ledger */}
                <div className="lg:col-span-7">
                  <p className="text-xs font-medium tracking-wider text-[#6B645C]">
                    Índice Geral
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#1C1917]">
                    Últimas publicações
                  </h2>

                  <div className="mt-8 divide-y divide-[#D6CEBE] border-y border-[#D6CEBE]">
                    {archiveRows.map((article) => (
                      <button
                        key={article.id}
                        type="button"
                        onClick={() => handleOpenArticle(article.slug)}
                        className="group flex w-full cursor-pointer flex-col gap-2 py-5 text-left transition-colors sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#6B645C]">
                            <span className="font-mono tabular-nums">{article.catalogCode}</span>
                            <span aria-hidden="true">·</span>
                            <span>{CATEGORY_LABELS[article.category]}</span>
                            {article.source === 'auto' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#8A3B1B]">Publicação automática</span>
                              </>
                            )}
                          </div>
                          <h3 className="mt-1 font-display text-lg font-medium text-[#1C1917] transition-colors group-hover:text-[#8A3B1B]">
                            {article.title}
                          </h3>
                        </div>
                        <span className="shrink-0 font-mono text-xs tabular-nums text-[#6B645C]">
                          {formatDatePtBr(article.publishedAt)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Editorial Note & Signature (echoing fidus-astro) */}
                <aside className="flex flex-col justify-between border border-[#D6CEBE] bg-[#FBF9F5] p-8 lg:col-span-5">
                  <div>
                    <p className="text-xs font-medium tracking-wider text-[#6B645C]">
                      Sobre o Caderno
                    </p>
                    <h3 className="mt-3 font-display text-2xl font-medium leading-snug text-[#1C1917]">
                      Publicação autônoma, memória de brasa e deploy contínuo.
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-[#57534E]">
                      Assim como portais modernos mantidos por automação editorial, o Brasa &amp; Ofício combina redação programada de artigos inéditos com a velocidade estática do Cloudflare Pages via GitHub Actions.
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                      Cada artigo pode ser baixado em Markdown com frontmatter YAML pronto para a coleção do tema <span className="font-mono text-xs text-[#1C1917]">agnilem/fidus-astro</span>.
                    </p>
                  </div>

                  <div className="mt-10 border-t border-[#EBE6DC] pt-6">
                    <SignatureMark className="h-11 w-40" />
                    <p className="mt-1 text-sm font-medium text-[#1C1917]">
                      Henrique Albuquerque
                    </p>
                    <p className="text-xs text-[#6B645C]">
                      Editor &amp; Curador de Brasa
                    </p>

                    <button
                      type="button"
                      onClick={() => handleNavigate('cloudflare')}
                      className="mt-6 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#8A3B1B] transition-colors hover:text-[#6D2E14]"
                    >
                      <span>Configurar GitHub + Cloudflare Pages</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </aside>
              </div>
            </section>
          </>
        )}

        {(view === 'cortes' || view === 'receitas' || view === 'dicas') && (
          <CategoryArchive
            category={view}
            articles={articles}
            onOpenArticle={handleOpenArticle}
          />
        )}

        {view === 'redacao' && (
          <AutomationStudio
            articles={articles}
            automation={automation}
            onArticleCreated={handleArticleCreated}
            onAutomationUpdated={setAutomation}
            onOpenArticle={handleOpenArticle}
            onOpenCloudflare={() => handleNavigate('cloudflare')}
          />
        )}

        {view === 'cloudflare' && <CloudflareKitView />}

        {view === 'article' && activeArticle && (
          <ArticleReader
            article={activeArticle}
            relatedArticles={articles
              .filter(
                (a) =>
                  a.slug !== activeArticle.slug &&
                  a.category === activeArticle.category
              )
              .concat(
                articles.filter(
                  (a) =>
                    a.slug !== activeArticle.slug &&
                    a.category !== activeArticle.category
                )
              )
              .slice(0, 3)}
            onBack={() =>
              handleNavigate(previousView === 'article' ? 'home' : previousView)
            }
            onOpenArticle={handleOpenArticle}
            onDeleteArticle={handleDeleteArticle}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
