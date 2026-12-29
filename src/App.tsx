/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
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
import {
  AboutPage,
  ContactPage,
  PrivacyPolicyPage,
  TermsPage,
} from './components/InstitutionalPages.tsx';
import { SalesPage } from './components/SalesPage.tsx';
import { SEED_ARTICLES } from './data/seedArticles.ts';
import autoArticlesJson from './data/autoArticles.json';

function parseLocationRoute(): { view: AppView; slug: string | null } {
  const rawPath = window.location.pathname.replace(/\/+$/, '') || '/';
  if (rawPath === '/') return { view: 'home', slug: null };
  if (rawPath === '/cortes') return { view: 'cortes', slug: null };
  if (rawPath === '/receitas') return { view: 'receitas', slug: null };
  if (rawPath === '/dicas') return { view: 'dicas', slug: null };
  if (rawPath === '/sobre') return { view: 'sobre', slug: null };
  if (rawPath === '/contato') return { view: 'contato', slug: null };
  if (rawPath === '/privacidade') return { view: 'privacidade', slug: null };
  if (rawPath === '/termos') return { view: 'termos', slug: null };
  if (rawPath === '/oferta') return { view: 'oferta', slug: null };
  if (rawPath.startsWith('/artigo/')) {
    const slug = decodeURIComponent(rawPath.slice('/artigo/'.length));
    if (slug) return { view: 'article', slug };
  }
  return { view: 'home', slug: null };
}

function viewToPath(view: AppView, slug?: string | null): string {
  if (view === 'article' && slug) return `/artigo/${encodeURIComponent(slug)}`;
  if (view === 'home') return '/';
  return `/${view}`;
}

const STATIC_ARTICLES: Article[] = [
  ...(autoArticlesJson as Article[]),
  ...SEED_ARTICLES,
].sort(
  (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
);

const EMPTY_AUTOMATION: AutomationState = {
  config: {
    enabled: true,
    intervalHours: 12,
    categoryMode: 'rotacao',
    nextCategory: 'cortes',
    lastRunAt: null,
    nextRunAt: null,
  },
  logs: [],
  totalAutoArticles: (autoArticlesJson as Article[]).length,
};

export default function App() {
  const initialRoute = parseLocationRoute();
  const [articles, setArticles] = useState<Article[]>(STATIC_ARTICLES);
  const [automation, setAutomation] = useState<AutomationState>(EMPTY_AUTOMATION);
  const [view, setView] = useState<AppView>(initialRoute.view);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialRoute.slug);
  const [previousView, setPreviousView] = useState<AppView>('home');
  const [loadError, setLoadError] = useState<string | null>(null);
  const lastTrackedPath = useRef<string | null>(null);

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
      // Static hosting (Cloudflare) uses bundled STATIC_ARTICLES gracefully
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const onPopState = () => {
      const next = parseLocationRoute();
      setView(next.view);
      setSelectedSlug(next.slug);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const titles: Record<AppView, string> = {
      home: 'Brasa & Ofício — Blog de Churrasco, Cortes e Receitas',
      cortes: 'Cortes de Carne — Brasa & Ofício',
      receitas: 'Receitas de Brasa — Brasa & Ofício',
      dicas: 'Dicas & Técnicas — Brasa & Ofício',
      sobre: 'Sobre — Brasa & Ofício',
      contato: 'Contato — Brasa & Ofício',
      privacidade: 'Política de Privacidade — Brasa & Ofício',
      termos: 'Termos de Uso — Brasa & Ofício',
      oferta: 'Guia de Churrasco — R$ 9,90 | Brasa & Ofício',
      redacao: 'Redação — Brasa & Ofício',
      cloudflare: 'Publicação — Brasa & Ofício',
      article: 'Brasa & Ofício',
    };
    if (view === 'article' && selectedSlug) {
      const art = articles.find((a) => a.slug === selectedSlug);
      document.title = art ? `${art.title} — Brasa & Ofício` : titles.home;
    } else {
      document.title = titles[view];
    }
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const currentPath = viewToPath(view, selectedSlug);
    const fullUrl = `https://churrascobrasaeoficio.online${currentPath}`;
    if (canonical) {
      canonical.href = fullUrl;
    }

    if (lastTrackedPath.current === null) {
      lastTrackedPath.current = currentPath;
      return;
    }
    if (lastTrackedPath.current === currentPath) {
      return;
    }
    lastTrackedPath.current = currentPath;
    const win = window as Window & {
      gtag?: (...args: unknown[]) => void;
    };
    if (typeof win.gtag === 'function') {
      win.gtag('event', 'page_view', {
        page_path: currentPath,
        page_location: window.location.href,
        page_title: document.title,
      });
    }
  }, [view, selectedSlug, articles]);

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
      const nextPath = viewToPath(nextView);
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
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
    const nextPath = viewToPath('article', slug);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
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
    <div className="flex min-h-screen flex-col bg-[#0A0A0A] text-white">
      <Header activeView={view} onNavigate={handleNavigate} />

      <main className="flex-1">
        {loadError && (
          <div className="border-b border-[#F97316]/30 bg-[#C2410C]/15 px-6 py-2.5 text-center text-xs text-white">
            {loadError}
          </div>
        )}

        {view === 'home' && leadArticle && (
          <>
            {/* HERO — Black & orange editorial stage */}
            <section className="paper-surface border-b border-[#2A2A2A]">
              <div className="mx-auto max-w-[1200px] px-6 py-12 sm:py-16 lg:py-20">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
                  <div className="flex flex-col justify-between gap-8 lg:col-span-5">
                    <div>
                      <p className="animate-ink-rise text-xs font-medium tracking-wider text-[#FB923C]">
                        Caderno Editorial · Churrasco Brasileiro
                      </p>
                      <h1
                        className="animate-ink-rise mt-4 font-display text-4xl font-medium leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.35rem]"
                        style={{ animationDelay: '60ms' }}
                      >
                        O tempo, a brasa e o corte exato.
                      </h1>
                      <p
                        className="animate-ink-rise mt-6 max-w-md text-base leading-relaxed text-[#D6D3D1]"
                        style={{ animationDelay: '120ms' }}
                      >
                        Guias práticos sobre anatomia de carnes, receitas de parrilla e técnica de fogo para elevar cada encontro ao redor da grelha.
                      </p>
                    </div>

                    <div
                      className="animate-ink-rise flex flex-col gap-6 border-t border-[#2E2E2E] pt-6"
                      style={{ animationDelay: '180ms' }}
                    >
                      <div className="flex flex-wrap items-center gap-5">
                        <button
                          type="button"
                          onClick={() => handleOpenArticle(leadArticle.slug)}
                          className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-sm bg-[#C2410C] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#EA580C]"
                        >
                          <span>Ler capa da edição</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleNavigate('cortes')}
                          className="nav-link-underline cursor-pointer whitespace-nowrap shrink-0 text-sm font-medium text-white hover:text-[#FB923C]"
                        >
                          Explorar cortes
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A8A29E]">
                        <span className="font-mono tabular-nums">{leadArticle.catalogCode}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#FB923C]">{CATEGORY_LABELS[leadArticle.category]}</span>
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
                        containerClassName="aspect-[16/9] w-full flex-1 lg:min-h-[380px] border border-[#2A2A2A]"
                        className="h-full w-full object-cover group-hover:scale-[1.02]"
                      />
                      <div className="mt-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                        <p className="font-display text-sm italic text-[#D6D3D1]">
                          {leadArticle.imageCaption}
                        </p>
                        <span className="shrink-0 text-xs font-medium text-[#FB923C]">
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
              <div className="mb-10 flex flex-col gap-3 border-b border-[#2E2E2E] pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-medium tracking-wider text-[#FB923C]">
                    Edições Recentes
                  </p>
                  <h2 className="mt-1.5 font-display text-3xl font-medium tracking-tight text-white">
                    Destaques da bancada
                  </h2>
                </div>
                <span className="font-mono text-xs tabular-nums text-[#A8A29E]">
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
                      containerClassName="aspect-[4/3] w-full border border-[#262626]"
                      className="h-full w-full object-cover group-hover:scale-[1.03]"
                    />
                    <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A8A29E]">
                      <span className="text-[#FB923C]">{CATEGORY_LABELS[article.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDatePtBr(article.publishedAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{article.readTime}</span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-medium leading-snug text-white transition-colors group-hover:text-[#FB923C]">
                      {article.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#D6D3D1]">
                      {article.excerpt}
                    </p>
                  </button>
                ))}
              </div>
            </section>

            {/* SIGNATURE PAPER FOLDERS */}
            <div className="border-y border-[#2A2A2A] bg-[#0F0F0F]">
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
                  <p className="text-xs font-medium tracking-wider text-[#FB923C]">
                    Índice Geral
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-white">
                    Últimas publicações
                  </h2>

                  <div className="mt-8 divide-y divide-[#2E2E2E] border-y border-[#2E2E2E]">
                    {archiveRows.map((article) => (
                      <button
                        key={article.id}
                        type="button"
                        onClick={() => handleOpenArticle(article.slug)}
                        className="group flex w-full cursor-pointer flex-col gap-2 py-5 text-left transition-colors sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#A8A29E]">
                            <span className="font-mono tabular-nums">{article.catalogCode}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#FB923C]">{CATEGORY_LABELS[article.category]}</span>
                          </div>
                          <h3 className="mt-1 font-display text-lg font-medium text-white transition-colors group-hover:text-[#FB923C]">
                            {article.title}
                          </h3>
                        </div>
                        <span className="shrink-0 font-mono text-xs tabular-nums text-[#A8A29E]">
                          {formatDatePtBr(article.publishedAt)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Editorial Note & Signature */}
                <aside className="flex flex-col justify-between border border-[#2E2E2E] bg-[#141414] p-8 lg:col-span-5">
                  <div>
                    <p className="text-xs font-medium tracking-wider text-[#FB923C]">
                      Sobre o Caderno
                    </p>
                    <h3 className="mt-3 font-display text-2xl font-medium leading-snug text-white">
                      Respeito ao fogo, ao corte e ao tempo da mesa.
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-[#D6D3D1]">
                      O Brasa &amp; Ofício reúne estudos objetivos sobre marmoreio, selagem, pontos internos, acompanhamentos clássicos e preparo consciente de carvão e lenha.
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#D6D3D1]">
                      Novas leituras são catalogadas continuamente para servir como consulta prática antes de acender a churrasqueira.
                    </p>
                  </div>

                  <div className="mt-10 border-t border-[#262626] pt-6">
                    <SignatureMark className="h-11 w-40" strokeColor="#FB923C" />
                    <p className="mt-1 text-sm font-medium text-white">
                      Henrique Albuquerque
                    </p>
                    <p className="text-xs text-[#A8A29E]">
                      Editor &amp; Curador de Brasa
                    </p>

                    <button
                      type="button"
                      onClick={() => handleNavigate('receitas')}
                      className="mt-6 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#FB923C] transition-colors hover:text-[#FDBA74]"
                    >
                      <span>Explorar receitas de brasa</span>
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

        {view === 'sobre' && (
          <AboutPage
            onBack={() => handleNavigate('home')}
            onNavigate={handleNavigate}
          />
        )}

        {view === 'contato' && <ContactPage onBack={() => handleNavigate('home')} />}

        {view === 'privacidade' && (
          <PrivacyPolicyPage onBack={() => handleNavigate('home')} />
        )}

        {view === 'termos' && <TermsPage onBack={() => handleNavigate('home')} />}

        {view === 'oferta' && <SalesPage onBack={() => handleNavigate('home')} />}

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
