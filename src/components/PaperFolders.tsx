import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  CATEGORY_LABELS,
  type Article,
  type ArticleCategory,
} from '../types/blog.ts';
import { ArticleImage } from './ArticleImage.tsx';

interface PaperFoldersProps {
  articles: Article[];
  onOpenArticle: (slug: string) => void;
  onBrowseCategory: (category: ArticleCategory) => void;
}

interface FolderMeta {
  id: ArticleCategory;
  index: string;
  title: string;
  fileLabel: string;
  summary: string;
  quickSpecs: { label: string; value: string }[];
}

const FOLDERS: FolderMeta[] = [
  {
    id: 'cortes',
    index: '01',
    title: 'Cortes de Carne',
    fileLabel: 'Pasta de Açougue',
    summary:
      'Estudos práticos sobre anatomia, direção de fibras, capa de gordura e janela térmica dos principais cortes bovinos e suínos da parrilla brasileira.',
    quickSpecs: [
      { label: 'Picanha (peça inteira)', value: '54 °C · 35 min' },
      { label: 'Bife ancho (4 cm)', value: '55 °C · 22 min' },
      { label: 'Costela janela', value: '94 °C · 6 h 30' },
    ],
  },
  {
    id: 'receitas',
    index: '02',
    title: 'Receitas de Brasa',
    fileLabel: 'Pasta de Cozinha',
    summary:
      'Entradas clássicas, acompanhamentos preparados em ferro fundido, molhos descansados e contrastes ácidos pensados para acompanhar carnes de pasto.',
    quickSpecs: [
      { label: 'Choripán & chimichurri', value: '200 °C · 30 min' },
      { label: 'Pão de alho confitado', value: '190 °C · 28 min' },
      { label: 'Farofa na frigideira', value: 'Calor brando · 15 min' },
    ],
  },
  {
    id: 'dicas',
    index: '03',
    title: 'Dicas & Técnicas',
    fileLabel: 'Pasta de Ofício',
    summary:
      'Arquitetura de duas zonas de calor, leitura da cinza, seleção de lenhas frutíferas, descanso térmico e manutenção de lâminas.',
    quickSpecs: [
      { label: 'Zona de selagem', value: '250 °C (2 seg à mão)' },
      { label: 'Zona de descanso', value: '140 °C (indireto)' },
      { label: 'Acendimento limpo', value: '40 min antes' },
    ],
  },
];

export function PaperFolders({
  articles,
  onOpenArticle,
  onBrowseCategory,
}: PaperFoldersProps) {
  const [activeId, setActiveId] = useState<ArticleCategory>('cortes');
  const activeFolder = FOLDERS.find((f) => f.id === activeId) ?? FOLDERS[0];
  const folderArticles = articles.filter((a) => a.category === activeId).slice(0, 3);
  const leadArticle = folderArticles[0];

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-20" aria-labelledby="pastas-heading">
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <p className="text-xs font-medium tracking-wider text-[#6B645C]">
            Arquivo do Caderno · Três Frentes
          </p>
          <h2
            id="pastas-heading"
            className="mt-2 font-display text-3xl font-medium tracking-tight text-[#1C1917] sm:text-4xl"
          >
            Pastas de consulta rápida para a grelha
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-[#57534E]">
          Selecione uma pasta para consultar referências térmicas, abrir os ensaios mais recentes ou explorar o catálogo completo.
        </p>
      </div>

      {/* Folder Tabs (analog manila tabs inspired by fidus-astro) */}
      <div
        className="flex flex-wrap items-end gap-2 border-b border-[#D6CEBE]"
        role="tablist"
        aria-label="Pastas temáticas de churrasco"
      >
        {FOLDERS.map((folder) => {
          const isSelected = folder.id === activeId;
          const count = articles.filter((a) => a.category === folder.id).length;
          return (
            <button
              key={folder.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveId(folder.id)}
              className={`relative cursor-pointer whitespace-nowrap shrink-0 rounded-t-sm border px-5 py-3 text-left transition-colors ${
                isSelected
                  ? '-mb-px border-[#D6CEBE] border-b-[#FBF9F5] bg-[#FBF9F5] text-[#1C1917]'
                  : 'border-transparent bg-[#EBE6DC]/75 text-[#57534E] hover:bg-[#EBE6DC] hover:text-[#1C1917]'
              }`}
            >
              <span className="font-mono text-xs tabular-nums text-[#8A3B1B]">
                {folder.index}.
              </span>{' '}
              <span className="font-display text-base font-medium">{folder.title}</span>{' '}
              <span className="ml-1 font-mono text-[11px] tabular-nums text-[#6B645C]">
                ({count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Paper Folder Sheet */}
      <div
        role="tabpanel"
        className="grid grid-cols-1 gap-10 border border-t-0 border-[#D6CEBE] bg-[#FBF9F5] p-6 sm:p-10 lg:grid-cols-12 lg:items-stretch"
      >
        <div className="flex flex-col justify-between gap-8 lg:col-span-7">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#6B645C]">
              {activeFolder.fileLabel} · {CATEGORY_LABELS[activeFolder.id]}
            </p>
            <h3 className="mt-2 font-display text-2xl font-medium text-[#1C1917] sm:text-3xl">
              {activeFolder.title}
            </h3>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-[#57534E]">
              {activeFolder.summary}
            </p>

            {/* Hairline Quick Reference Table */}
            <dl className="mt-8 divide-y divide-[#EBE6DC] border-y border-[#EBE6DC]">
              {activeFolder.quickSpecs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <dt className="text-[#1C1917]">{spec.label}</dt>
                  <dd className="font-mono text-xs tabular-nums text-[#57534E]">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Articles inside this folder */}
          <div>
            <div className="flex flex-col divide-y divide-[#EBE6DC]">
              {folderArticles.map((article) => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => onOpenArticle(article.slug)}
                  className="group flex cursor-pointer items-baseline justify-between gap-4 py-3 text-left transition-colors hover:text-[#8A3B1B]"
                >
                  <span className="font-display text-base font-medium text-[#1C1917] transition-colors group-hover:text-[#8A3B1B]">
                    {article.title}
                  </span>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-[#6B645C]">
                    {article.readTime}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onBrowseCategory(activeFolder.id)}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#8A3B1B] transition-colors hover:text-[#6D2E14]"
            >
              <span>Ver toda a pasta de {activeFolder.title.toLowerCase()}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Folder Lead Plate */}
        <div className="flex flex-col lg:col-span-5">
          {leadArticle ? (
            <button
              type="button"
              onClick={() => onOpenArticle(leadArticle.slug)}
              className="group flex h-full cursor-pointer flex-col text-left"
            >
              <ArticleImage
                src={leadArticle.imageUrl}
                alt={leadArticle.title}
                containerClassName="aspect-[4/3] w-full flex-1 lg:min-h-[280px]"
                className="h-full w-full object-cover group-hover:scale-[1.02]"
              />
              <p className="mt-3 font-display text-xs italic leading-relaxed text-[#6B645C]">
                {leadArticle.imageCaption}
              </p>
            </button>
          ) : (
            <div className="flex h-full min-h-[240px] items-center justify-center bg-[#EBE6DC] p-6 text-sm text-[#57534E]">
              Nenhum artigo registrado nesta pasta ainda.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
