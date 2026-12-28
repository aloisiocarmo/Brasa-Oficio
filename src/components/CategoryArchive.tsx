import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  CATEGORY_DESCRIPTIONS,
  CATEGORY_LABELS,
  type Article,
  type ArticleCategory,
} from '../types/blog.ts';
import { formatDatePtBr } from '../utils/format.ts';
import { ArticleImage } from './ArticleImage.tsx';

interface CategoryArchiveProps {
  category: ArticleCategory;
  articles: Article[];
  onOpenArticle: (slug: string) => void;
}

const DIFFICULTIES = ['Todos', 'Iniciante', 'Intermediário', 'Mestre'] as const;

export function CategoryArchive({
  category,
  articles,
  onOpenArticle,
}: CategoryArchiveProps) {
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] =
    useState<(typeof DIFFICULTIES)[number]>('Todos');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((item) => {
      if (item.category !== category) return false;
      if (difficulty !== 'Todos' && item.specs.difficulty !== difficulty) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q)) ||
        (item.specs.cut && item.specs.cut.toLowerCase().includes(q))
      );
    });
  }, [articles, category, difficulty, query]);

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-14 sm:py-16">
      <header className="border-b border-[#2E2E2E] pb-10">
        <p className="text-xs font-medium tracking-wider text-[#FB923C]">
          Acervo · {CATEGORY_LABELS[category]}
        </p>
        <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-white sm:text-5xl">
          {category === 'cortes'
            ? 'Cortes de Carne'
            : category === 'receitas'
            ? 'Receitas de Brasa'
            : 'Dicas & Técnicas'}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#D6D3D1]">
          {CATEGORY_DESCRIPTIONS[category]}
        </p>

        {/* Functional filter toolbar */}
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-sm flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A8A29E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Buscar em ${CATEGORY_LABELS[category].toLowerCase()}…`}
              aria-label={`Buscar artigos em ${CATEGORY_LABELS[category]}`}
              className="w-full rounded-sm border border-[#383838] bg-[#141414] py-2.5 pl-9 pr-4 text-sm text-white placeholder:text-[#A8A29E] focus:border-[#F97316] focus:outline-none"
            />
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-sm bg-[#1C1C1C] p-1"
            role="group"
            aria-label="Filtrar por nível"
          >
            {DIFFICULTIES.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficulty(level)}
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
                  difficulty === level
                    ? 'bg-[#C2410C] text-white'
                    : 'text-[#D6D3D1] hover:text-white'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </header>

      {filtered.length === 0 ? (
        <div className="py-20 text-center">
          <p className="font-display text-xl text-white">
            Nenhum artigo encontrado para esse filtro.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setDifficulty('Todos');
            }}
            className="mt-4 cursor-pointer text-sm font-medium text-[#FB923C] hover:underline"
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => (
            <button
              key={article.id}
              type="button"
              onClick={() => onOpenArticle(article.slug)}
              className="group flex cursor-pointer flex-col text-left"
            >
              <ArticleImage
                src={article.imageUrl}
                alt={article.title}
                containerClassName="aspect-[4/3] w-full"
                className="h-full w-full object-cover group-hover:scale-[1.03]"
              />
              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A8A29E]">
                <span className="font-mono tabular-nums">{article.catalogCode}</span>
                <span aria-hidden="true">·</span>
                <span>{formatDatePtBr(article.publishedAt)}</span>
                <span aria-hidden="true">·</span>
                <span>{article.specs.difficulty}</span>
                {article.source === 'auto' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#FB923C]">Auto</span>
                  </>
                )}
              </div>
              <h2 className="mt-2 font-display text-xl font-medium leading-snug text-white transition-colors group-hover:text-[#FB923C]">
                {article.title}
              </h2>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#D6D3D1]">
                {article.excerpt}
              </p>
              <div className="mt-4 border-t border-[#262626] pt-3 font-mono text-xs tabular-nums text-[#FB923C]">
                {article.specs.fireTemp} · {article.specs.totalTime}
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
