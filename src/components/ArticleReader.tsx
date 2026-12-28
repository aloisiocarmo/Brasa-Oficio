import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Copy, Download, Trash2 } from 'lucide-react';
import { CATEGORY_LABELS, type Article } from '../types/blog.ts';
import {
  copyToClipboard,
  formatDatePtBr,
  triggerTextDownload,
} from '../utils/format.ts';
import { ArticleImage } from './ArticleImage.tsx';
import { SignatureMark } from './SignatureMark.tsx';

interface ArticleReaderProps {
  article: Article;
  relatedArticles: Article[];
  onBack: () => void;
  onOpenArticle: (slug: string) => void;
  onDeleteArticle: (slug: string) => Promise<void>;
}

export function ArticleReader({
  article,
  relatedArticles,
  onBack,
  onOpenArticle,
  onDeleteArticle,
}: ArticleReaderProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeChapterId, setActiveChapterId] = useState<string>(
    article.chapters[0]?.id ?? ''
  );
  const [copiedMd, setCopiedMd] = useState(false);
  const [downloadingMd, setDownloadingMd] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setActiveChapterId(article.chapters[0]?.id ?? '');
    setConfirmDelete(false);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [article.slug, article.chapters]);

  useEffect(() => {
    const handleScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct =
        docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      setScrollProgress(pct);

      const offsets = article.chapters
        .map((ch) => {
          const el = document.getElementById(`chapter-${ch.id}`);
          if (!el) return null;
          return { id: ch.id, top: el.getBoundingClientRect().top };
        })
        .filter((x): x is { id: string; top: number } => x !== null);

      const current = [...offsets].reverse().find((item) => item.top <= 160);
      if (current) {
        setActiveChapterId(current.id);
      } else if (offsets[0]) {
        setActiveChapterId(offsets[0].id);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [article.chapters]);

  const fetchMarkdown = async (): Promise<string | null> => {
    const res = await fetch(`/api/articles/${encodeURIComponent(article.slug)}/markdown`);
    if (!res.ok) {
      setFeedback('Não foi possível exportar o arquivo Markdown.');
      return null;
    }
    return await res.text();
  };

  const handleDownloadMarkdown = async () => {
    setDownloadingMd(true);
    setFeedback(null);
    try {
      const md = await fetchMarkdown();
      if (md) {
        triggerTextDownload(`${article.slug}.md`, md);
        setFeedback('Arquivo Markdown pronto para src/content/insights/.');
      }
    } finally {
      setDownloadingMd(false);
    }
  };

  const handleCopyMarkdown = async () => {
    setFeedback(null);
    const md = await fetchMarkdown();
    if (md && (await copyToClipboard(md))) {
      setCopiedMd(true);
      setFeedback('Markdown copiado para a área de transferência.');
      window.setTimeout(() => setCopiedMd(false), 2200);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await onDeleteArticle(article.slug);
    } finally {
      setDeleting(false);
    }
  };

  const specRows: { label: string; value: string }[] = [
    article.specs.cut ? { label: 'Corte', value: article.specs.cut } : null,
    { label: 'Dificuldade', value: article.specs.difficulty },
    { label: 'Calor da brasa', value: article.specs.fireTemp },
    article.specs.internalTemp
      ? { label: 'Ponto interno', value: article.specs.internalTemp }
      : null,
    { label: 'Tempo total', value: article.specs.totalTime },
    article.specs.servings
      ? { label: 'Rendimento', value: article.specs.servings }
      : null,
  ].filter((x): x is { label: string; value: string } => x !== null);

  return (
    <article className="relative bg-[#F7F4EE]">
      {/* Reading progress hairline */}
      <div
        className="fixed left-0 top-16 z-30 h-[2px] bg-[#8A3B1B] transition-[width] duration-100"
        style={{ width: `${scrollProgress}%` }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-[1200px] px-6 py-10 sm:py-14">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#57534E] transition-colors hover:text-[#1C1917]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Voltar ao caderno</span>
        </button>

        {/* Article Header */}
        <header className="mt-8 border-b border-[#D6CEBE] pb-10">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#6B645C]">
            <span className="font-mono tabular-nums">{article.catalogCode}</span>
            <span aria-hidden="true">·</span>
            <span>{CATEGORY_LABELS[article.category]}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDatePtBr(article.publishedAt)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{article.readTime} de leitura</span>
            {article.source === 'auto' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#8A3B1B]">Publicação automática</span>
              </>
            )}
          </div>

          <h1 className="mt-5 max-w-4xl font-display text-3xl font-medium leading-[1.12] tracking-tight text-[#1C1917] sm:text-5xl">
            {article.title}
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#57534E]">
            {article.subtitle}
          </p>

          <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-[#57534E]">
              Por <span className="font-medium text-[#1C1917]">{article.author}</span>
              <span className="mx-2 text-[#D6CEBE]" aria-hidden="true">
                ·
              </span>
              <span>{article.authorRole}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDownloadMarkdown}
                disabled={downloadingMd}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-sm border border-[#1C1917] bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#F7F4EE] transition-colors hover:border-[#8A3B1B] hover:bg-[#8A3B1B] disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{downloadingMd ? 'Exportando…' : 'Baixar Markdown'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#1C1917]"
              >
                {copiedMd ? (
                  <Check className="h-3.5 w-3.5 text-[#8A3B1B]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copiedMd ? 'Copiado' : 'Copiar Frontmatter'}</span>
              </button>

              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 px-2.5 py-2 text-xs font-medium text-[#6B645C] transition-colors hover:text-[#8A3B1B]"
                  aria-label="Excluir artigo"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Excluir</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={handleDelete}
                    className="cursor-pointer rounded-sm bg-[#8A3B1B] px-3 py-2 font-medium text-[#F7F4EE] hover:bg-[#6D2E14]"
                  >
                    {deleting ? 'Excluindo…' : 'Confirmar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="cursor-pointer px-2 py-2 text-[#57534E] hover:text-[#1C1917]"
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          </div>

          {feedback && (
            <p className="mt-4 text-xs font-medium text-[#8A3B1B]" role="status">
              {feedback}
            </p>
          )}
        </header>

        {/* Lead Plate */}
        <figure className="mt-10">
          <ArticleImage
            src={article.imageUrl}
            alt={article.title}
            priority
            containerClassName="aspect-[16/9] w-full max-h-[540px]"
          />
          <figcaption className="mt-3 font-display text-xs italic text-[#6B645C]">
            {article.imageCaption}
          </figcaption>
        </figure>

        {/* Asymmetric Fidus Reading Grid (Sticky Index + Long-form Measure) */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Sticky Side Index (Signature Fidus component) */}
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-24">
              <p className="text-xs font-medium tracking-wider text-[#6B645C]">
                Índice de Leitura
              </p>
              <nav className="mt-4 flex flex-col divide-y divide-[#EBE6DC] border-y border-[#EBE6DC]">
                {article.ingredients && article.ingredients.length > 0 && (
                  <a
                    href="#ingredientes"
                    className="py-2.5 text-sm text-[#57534E] transition-colors hover:text-[#1C1917]"
                  >
                    <span className="mr-2 font-mono text-xs tabular-nums text-[#8A3B1B]">
                      00.
                    </span>
                    Ingredientes
                  </a>
                )}
                {article.chapters.map((chapter) => {
                  const isActive = activeChapterId === chapter.id;
                  return (
                    <a
                      key={chapter.id}
                      href={`#chapter-${chapter.id}`}
                      className={`py-2.5 text-sm transition-colors ${
                        isActive
                          ? 'font-medium text-[#1C1917]'
                          : 'text-[#6B645C] hover:text-[#1C1917]'
                      }`}
                    >
                      <span
                        className={`mr-2 font-mono text-xs tabular-nums ${
                          isActive ? 'text-[#8A3B1B]' : 'text-[#A8A29E]'
                        }`}
                      >
                        {chapter.number}.
                      </span>
                      {chapter.heading}
                    </a>
                  );
                })}
              </nav>

              {/* Technical Spec List */}
              <div className="mt-8">
                <p className="text-xs font-medium tracking-wider text-[#6B645C]">
                  Ficha de Bancada
                </p>
                <dl className="mt-3 divide-y divide-[#EBE6DC] border-y border-[#EBE6DC] text-xs">
                  {specRows.map((row) => (
                    <div key={row.label} className="flex flex-col gap-0.5 py-2.5">
                      <dt className="text-[#6B645C]">{row.label}</dt>
                      <dd className="font-mono tabular-nums text-[#1C1917]">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </aside>

          {/* Main Reading Column (optimal 65-75ch measure) */}
          <div className="max-w-[70ch] lg:col-span-9">
            <p className="editorial-drop-cap text-lg leading-[1.8] text-[#292524]">
              {article.excerpt}
            </p>

            {/* Ingredients (if recipe) */}
            {article.ingredients && article.ingredients.length > 0 && (
              <section
                id="ingredientes"
                className="mt-12 border-y border-[#D6CEBE] bg-[#FBF9F5] px-6 py-7"
              >
                <h2 className="font-display text-xl font-medium text-[#1C1917]">
                  Insumos &amp; Medidas
                </h2>
                <ul className="mt-4 grid grid-cols-1 gap-2.5 text-sm leading-relaxed text-[#292524] sm:grid-cols-2">
                  {article.ingredients.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 border-b border-[#EBE6DC] pb-2"
                    >
                      <span
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#8A3B1B]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Chapters */}
            <div className="mt-12 space-y-14">
              {article.chapters.map((chapter, idx) => (
                <section
                  key={chapter.id}
                  id={`chapter-${chapter.id}`}
                  className="scroll-mt-24"
                >
                  <p className="font-mono text-xs tabular-nums text-[#8A3B1B]">
                    Capítulo {chapter.number}
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl font-medium text-[#1C1917] sm:text-3xl">
                    {chapter.heading}
                  </h2>
                  <div className="mt-5 space-y-5 text-[16.5px] leading-[1.8] text-[#292524]">
                    {chapter.paragraphs.map((paragraph, pIdx) => (
                      <p key={pIdx}>{paragraph}</p>
                    ))}
                  </div>

                  {/* Pull quote placed delicately after first chapter */}
                  {idx === 0 && article.pullQuote && (
                    <blockquote className="my-12 border-y border-[#D6CEBE] py-8 text-center">
                      <p className="mx-auto max-w-xl font-display text-xl italic leading-relaxed text-[#1C1917] sm:text-2xl">
                        “{article.pullQuote}”
                      </p>
                    </blockquote>
                  )}
                </section>
              ))}
            </div>

            {/* Closing editorial note with ink signature */}
            <footer className="mt-16 border-t border-[#D6CEBE] pt-10">
              <p className="text-xs font-medium tracking-wider text-[#6B645C]">
                Nota de Bancada
              </p>
              <p className="mt-3 font-display text-lg italic leading-relaxed text-[#1C1917]">
                {article.closingNote}
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <SignatureMark className="h-12 w-44" />
                  <p className="mt-1 text-sm font-medium text-[#1C1917]">
                    {article.author}
                  </p>
                  <p className="text-xs text-[#6B645C]">{article.authorRole}</p>
                </div>

                <div className="text-xs text-[#6B645C]">
                  {article.tags.join(' · ')}
                </div>
              </div>
            </footer>
          </div>
        </div>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section className="mt-20 border-t border-[#D6CEBE] pt-14">
            <h2 className="font-display text-2xl font-medium text-[#1C1917]">
              Continue no caderno
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
              {relatedArticles.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenArticle(item.slug)}
                  className="group flex cursor-pointer flex-col text-left"
                >
                  <ArticleImage
                    src={item.imageUrl}
                    alt={item.title}
                    containerClassName="aspect-[4/3] w-full"
                    className="h-full w-full object-cover group-hover:scale-[1.03]"
                  />
                  <div className="mt-4 flex items-center gap-2 text-xs text-[#6B645C]">
                    <span>{CATEGORY_LABELS[item.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.readTime}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-medium leading-snug text-[#1C1917] transition-colors group-hover:text-[#8A3B1B]">
                    {item.title}
                  </h3>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
