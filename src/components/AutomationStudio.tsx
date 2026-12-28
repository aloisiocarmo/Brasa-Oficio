import { useState, type FormEvent } from 'react';
import { ArrowRight, Download, Loader2 } from 'lucide-react';
import {
  CATEGORY_LABELS,
  type Article,
  type ArticleCategory,
  type AutomationState,
} from '../types/blog.ts';
import { formatDateTimePtBr, triggerTextDownload } from '../utils/format.ts';

interface AutomationStudioProps {
  articles: Article[];
  automation: AutomationState;
  onArticleCreated: (article: Article, nextAutomation: AutomationState) => void;
  onAutomationUpdated: (nextAutomation: AutomationState) => void;
  onOpenArticle: (slug: string) => void;
  onOpenCloudflare: () => void;
}

export function AutomationStudio({
  articles,
  automation,
  onArticleCreated,
  onAutomationUpdated,
  onOpenArticle,
  onOpenCloudflare,
}: AutomationStudioProps) {
  const [category, setCategory] = useState<ArticleCategory>(
    automation.config.nextCategory
  );
  const [topic, setTopic] = useState('');
  const [generating, setGenerating] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [exportingAll, setExportingAll] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/articles/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          topic: topic.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.automation) {
          onAutomationUpdated(data.automation);
        }
        throw new Error(data.error || 'Falha ao gerar o artigo.');
      }
      onArticleCreated(data.article, data.automation);
      setTopic('');
      setSuccessMsg(`Novo artigo publicado: "${data.article.title}"`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao conectar à redação.');
    } finally {
      setGenerating(false);
    }
  };

  const handleUpdateConfig = async (
    patch: Partial<{
      enabled: boolean;
      intervalHours: 1 | 6 | 12 | 24;
      categoryMode: 'rotacao' | ArticleCategory;
    }>
  ) => {
    setSavingConfig(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/automation', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Não foi possível salvar a programação.');
      }
      onAutomationUpdated(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao atualizar agendador.');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleExportBundle = async () => {
    setExportingAll(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/export/bundle');
      const data = await res.json();
      if (!res.ok) {
        throw new Error('Não foi possível exportar o acervo.');
      }
      triggerTextDownload(
        'brasa-e-oficio-astro-collection.json',
        JSON.stringify(data, null, 2),
        'application/json;charset=utf-8'
      );
      setSuccessMsg(
        `Acervo exportado com ${data.count} artigos prontos para src/content/insights/.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro na exportação.');
    } finally {
      setExportingAll(false);
    }
  };

  const autoArticles = articles.filter((a) => a.source === 'auto');

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-14 sm:py-16">
      {/* Page Title */}
      <header className="border-b border-[#D6CEBE] pb-10">
        <p className="text-xs font-medium tracking-wider text-[#6B645C]">
          Automação Editorial · Publicação Contínua
        </p>
        <div className="mt-3 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl font-medium tracking-tight text-[#1C1917] sm:text-5xl">
              Redação Automática
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#57534E]">
              Gere novos ensaios de cortes, receitas e técnicas sob demanda ou ative o ciclo programado para manter o caderno sempre atualizado — com exportação pronta para o repositório GitHub e Cloudflare Pages.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportBundle}
            disabled={exportingAll}
            className="inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-2.5 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#1C1917]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{exportingAll ? 'Exportando…' : 'Exportar Acervo (.json)'}</span>
          </button>
        </div>

        {/* Clean Hairline Summary Strip */}
        <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-[#EBE6DC] pt-6 sm:grid-cols-4">
          <div>
            <dt className="text-xs text-[#6B645C]">Artigos publicados</dt>
            <dd className="mt-1 font-display text-2xl font-medium tabular-nums text-[#1C1917]">
              {articles.length}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#6B645C]">Postagens automáticas</dt>
            <dd className="mt-1 font-display text-2xl font-medium tabular-nums text-[#1C1917]">
              {autoArticles.length}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#6B645C]">Ciclo agendado</dt>
            <dd className="mt-1 text-sm font-medium text-[#1C1917]">
              {automation.config.enabled
                ? `Ativo (a cada ${automation.config.intervalHours} h)`
                : 'Pausado'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#6B645C]">Próxima publicação</dt>
            <dd className="mt-1 font-mono text-xs tabular-nums text-[#1C1917]">
              {automation.config.enabled
                ? formatDateTimePtBr(automation.config.nextRunAt)
                : 'Aguardando ativação'}
            </dd>
          </div>
        </dl>
      </header>

      {/* Alerts */}
      {errorMsg && (
        <div
          role="alert"
          className="mt-8 border border-[#8A3B1B]/40 bg-[#8A3B1B]/5 px-5 py-3.5 text-sm text-[#6D2E14]"
        >
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div
          role="status"
          className="mt-8 border border-[#D6CEBE] bg-[#FBF9F5] px-5 py-3.5 text-sm text-[#1C1917]"
        >
          {successMsg}
        </div>
      )}

      {/* Main 2-column Editorial Workspace */}
      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Manual Instant Generation Form */}
        <div className="border border-[#D6CEBE] bg-[#FBF9F5] p-6 sm:p-8 lg:col-span-7">
          <p className="text-xs font-medium tracking-wider text-[#6B645C]">
            Publicação Imediata
          </p>
          <h2 className="mt-2 font-display text-2xl font-medium text-[#1C1917]">
            Redigir e publicar um novo artigo agora
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
            Escolha a editoria desejada e, se quiser, indique uma pauta específica. Sem pauta informada, a redação escolhe um tema inédito automaticamente.
          </p>

          <form onSubmit={handleGenerate} className="mt-6 space-y-6">
            <div>
              <label className="block text-xs font-medium text-[#1C1917]">
                Editoria do artigo
              </label>
              <div className="mt-2 inline-flex flex-wrap gap-1 rounded-sm bg-[#EBE6DC] p-1">
                {(['cortes', 'receitas', 'dicas'] as ArticleCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`cursor-pointer whitespace-nowrap shrink-0 rounded-sm px-4 py-2 text-xs font-medium transition-colors ${
                      category === cat
                        ? 'bg-[#FBF9F5] text-[#1C1917] shadow-xs'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="article-topic"
                className="block text-xs font-medium text-[#1C1917]"
              >
                Pauta específica (opcional)
              </label>
              <input
                id="article-topic"
                type="text"
                maxLength={160}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Ex.: Cupim casqueirado na manteiga de garrafa e flor de sal"
                className="mt-2 w-full rounded-sm border border-[#D6CEBE] bg-[#F7F4EE] px-4 py-3 text-sm text-[#1C1917] placeholder:text-[#8C847A] focus:border-[#1C1917] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="submit"
                disabled={generating}
                className="inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-sm bg-[#8A3B1B] px-5 py-3 text-sm font-medium text-[#F7F4EE] transition-colors hover:bg-[#6D2E14] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {generating && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>{generating ? 'Redigindo artigo…' : 'Publicar artigo agora'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenCloudflare}
                className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#57534E] transition-colors hover:text-[#1C1917]"
              >
                <span>Ver rotina GitHub + Cloudflare</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>

        {/* Scheduler Configuration */}
        <div className="border border-[#D6CEBE] bg-[#EBE6DC]/55 p-6 sm:p-8 lg:col-span-5">
          <p className="text-xs font-medium tracking-wider text-[#6B645C]">
            Agendador do Servidor
          </p>
          <h2 className="mt-2 font-display text-2xl font-medium text-[#1C1917]">
            Postagem automática
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
            Quando ativo, o servidor verifica o relógio e publica um artigo inédito alternando entre cortes, receitas e dicas.
          </p>

          <div className="mt-6 space-y-6">
            <div className="flex items-center justify-between border-y border-[#D6CEBE] py-4">
              <div>
                <p className="text-sm font-medium text-[#1C1917]">
                  Rotina automática
                </p>
                <p className="text-xs text-[#6B645C]">
                  {automation.config.enabled ? 'Publicação periódica ativada' : 'Atualmente pausada'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={automation.config.enabled}
                disabled={savingConfig}
                onClick={() =>
                  handleUpdateConfig({ enabled: !automation.config.enabled })
                }
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-sm border px-4 py-2 text-xs font-medium transition-colors ${
                  automation.config.enabled
                    ? 'border-[#8A3B1B] bg-[#8A3B1B] text-[#F7F4EE] hover:bg-[#6D2E14]'
                    : 'border-[#1C1917] bg-transparent text-[#1C1917] hover:bg-[#1C1917] hover:text-[#F7F4EE]'
                }`}
              >
                {automation.config.enabled ? 'Ativada' : 'Ativar'}
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1C1917]">
                Intervalo entre artigos
              </label>
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {([1, 6, 12, 24] as const).map((hours) => (
                  <button
                    key={hours}
                    type="button"
                    disabled={savingConfig}
                    onClick={() => handleUpdateConfig({ intervalHours: hours })}
                    className={`cursor-pointer rounded-sm border py-2 font-mono text-xs tabular-nums transition-colors ${
                      automation.config.intervalHours === hours
                        ? 'border-[#1C1917] bg-[#1C1917] text-[#F7F4EE]'
                        : 'border-[#D6CEBE] bg-[#FBF9F5] text-[#57534E] hover:border-[#1C1917]'
                    }`}
                  >
                    {hours}h
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="category-mode"
                className="block text-xs font-medium text-[#1C1917]"
              >
                Seleção de editoria
              </label>
              <select
                id="category-mode"
                disabled={savingConfig}
                value={automation.config.categoryMode}
                onChange={(e) =>
                  handleUpdateConfig({
                    categoryMode: e.target.value as 'rotacao' | ArticleCategory,
                  })
                }
                className="mt-2 w-full rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2.5 text-sm text-[#1C1917] focus:border-[#1C1917] focus:outline-none"
              >
                <option value="rotacao">
                  Rotação automática (Cortes → Receitas → Dicas)
                </option>
                <option value="cortes">Somente Cortes de Carne</option>
                <option value="receitas">Somente Receitas de Brasa</option>
                <option value="dicas">Somente Dicas &amp; Técnicas</option>
              </select>
              <p className="mt-2 text-xs text-[#6B645C]">
                Próxima pauta na fila: {CATEGORY_LABELS[automation.config.nextCategory]}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Publication History Log */}
      <div className="mt-14 border-t border-[#D6CEBE] pt-10">
        <h2 className="font-display text-2xl font-medium text-[#1C1917]">
          Registro de execuções
        </h2>
        <p className="mt-1 text-sm text-[#57534E]">
          Histórico real de artigos produzidos de forma manual ou pelo agendador automático.
        </p>

        {automation.logs.length === 0 ? (
          <div className="mt-6 border border-[#EBE6DC] bg-[#FBF9F5] px-6 py-10 text-center text-sm text-[#6B645C]">
            Nenhuma publicação automática registrada ainda. Clique em “Publicar artigo agora” acima para redigir o primeiro ensaio.
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto border-y border-[#D6CEBE]">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#D6CEBE] text-xs font-medium text-[#6B645C]">
                  <th className="py-3 pr-4">Data / Hora</th>
                  <th className="py-3 pr-4">Origem</th>
                  <th className="py-3 pr-4">Editoria</th>
                  <th className="py-3 pr-4">Resultado</th>
                  <th className="py-3">Artigo / Detalhe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBE6DC]">
                {automation.logs.map((entry) => (
                  <tr key={entry.id} className="align-top">
                    <td className="py-3.5 pr-4 font-mono text-xs tabular-nums text-[#57534E] whitespace-nowrap">
                      {formatDateTimePtBr(entry.timestamp)}
                    </td>
                    <td className="py-3.5 pr-4 text-xs capitalize text-[#57534E]">
                      {entry.trigger}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-[#1C1917]">
                      {CATEGORY_LABELS[entry.category]}
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-medium">
                      <span
                        className={
                          entry.status === 'sucesso'
                            ? 'text-[#1C1917]'
                            : 'text-[#8A3B1B]'
                        }
                      >
                        {entry.status === 'sucesso' ? 'Publicado' : 'Falha'}
                      </span>
                    </td>
                    <td className="py-3.5">
                      {entry.articleSlug && entry.articleTitle ? (
                        <button
                          type="button"
                          onClick={() => onOpenArticle(entry.articleSlug!)}
                          className="cursor-pointer text-left font-medium text-[#1C1917] underline-offset-4 hover:text-[#8A3B1B] hover:underline"
                        >
                          {entry.articleTitle}
                        </button>
                      ) : (
                        <span className="text-xs text-[#6B645C]">
                          {entry.message}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
