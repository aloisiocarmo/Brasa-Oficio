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
      <header className="border-b border-[#2E2E2E] pb-10">
        <p className="text-xs font-medium tracking-wider text-[#FB923C]">
          Automação Editorial · Publicação a cada 12 horas
        </p>
        <div className="mt-3 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl font-medium tracking-tight text-white sm:text-5xl">
              Redação Automática
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#D6D3D1]">
              Gere novos ensaios de cortes, receitas e técnicas sob demanda ou acompanhe o ciclo programado de 12 em 12 horas — com exportação pronta para GitHub Actions e Cloudflare.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportBundle}
            disabled={exportingAll}
            className="inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-sm border border-[#383838] bg-[#141414] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:border-[#F97316]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{exportingAll ? 'Exportando…' : 'Exportar Acervo (.json)'}</span>
          </button>
        </div>

        {/* Clean Hairline Summary Strip */}
        <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-[#262626] pt-6 sm:grid-cols-4">
          <div>
            <dt className="text-xs text-[#A8A29E]">Artigos publicados</dt>
            <dd className="mt-1 font-display text-2xl font-medium tabular-nums text-white">
              {articles.length}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#A8A29E]">Postagens automáticas</dt>
            <dd className="mt-1 font-display text-2xl font-medium tabular-nums text-[#FB923C]">
              {autoArticles.length}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#A8A29E]">Ciclo agendado</dt>
            <dd className="mt-1 text-sm font-medium text-white">
              {automation.config.enabled
                ? `Ativo (a cada ${automation.config.intervalHours} h)`
                : 'Pausado'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#A8A29E]">Próxima publicação</dt>
            <dd className="mt-1 font-mono text-xs tabular-nums text-white">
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
          className="mt-8 border border-[#F97316]/50 bg-[#C2410C]/15 px-5 py-3.5 text-sm text-white"
        >
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div
          role="status"
          className="mt-8 border border-[#2E2E2E] bg-[#141414] px-5 py-3.5 text-sm text-white"
        >
          {successMsg}
        </div>
      )}

      {/* Main 2-column Editorial Workspace */}
      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Manual Instant Generation Form */}
        <div className="border border-[#2E2E2E] bg-[#141414] p-6 sm:p-8 lg:col-span-7">
          <p className="text-xs font-medium tracking-wider text-[#FB923C]">
            Publicação Imediata
          </p>
          <h2 className="mt-2 font-display text-2xl font-medium text-white">
            Redigir e publicar um novo artigo agora
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#D6D3D1]">
            Escolha a editoria desejada e, se quiser, indique uma pauta específica. Sem pauta informada, a redação escolhe um tema inédito automaticamente.
          </p>

          <form onSubmit={handleGenerate} className="mt-6 space-y-6">
            <div>
              <label className="block text-xs font-medium text-white">
                Editoria do artigo
              </label>
              <div className="mt-2 inline-flex flex-wrap gap-1 rounded-sm bg-[#1C1C1C] p-1">
                {(['cortes', 'receitas', 'dicas'] as ArticleCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`cursor-pointer whitespace-nowrap shrink-0 rounded-sm px-4 py-2 text-xs font-medium transition-colors ${
                      category === cat
                        ? 'bg-[#C2410C] text-white'
                        : 'text-[#D6D3D1] hover:text-white'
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
                className="block text-xs font-medium text-white"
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
                className="mt-2 w-full rounded-sm border border-[#383838] bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder:text-[#A8A29E] focus:border-[#F97316] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="submit"
                disabled={generating}
                className="inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-sm bg-[#C2410C] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#EA580C] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {generating && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>{generating ? 'Redigindo artigo…' : 'Publicar artigo agora'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenCloudflare}
                className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#FB923C] transition-colors hover:text-white"
              >
                <span>Ver rotina GitHub + Cloudflare</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>

        {/* Scheduler Configuration */}
        <div className="border border-[#2E2E2E] bg-[#1C1C1C]/65 p-6 sm:p-8 lg:col-span-5">
          <p className="text-xs font-medium tracking-wider text-[#FB923C]">
            Agendador do Servidor
          </p>
          <h2 className="mt-2 font-display text-2xl font-medium text-white">
            Postagem automática
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#D6D3D1]">
            Configurado para alternar entre cortes, receitas e dicas a cada 12 horas (09h e 21h BRT no GitHub Actions).
          </p>

          <div className="mt-6 space-y-6">
            <div className="flex items-center justify-between border-y border-[#2E2E2E] py-4">
              <div>
                <p className="text-sm font-medium text-white">
                  Rotina automática
                </p>
                <p className="text-xs text-[#A8A29E]">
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
                    ? 'border-[#C2410C] bg-[#C2410C] text-white hover:bg-[#EA580C]'
                    : 'border-[#525252] bg-transparent text-white hover:border-[#F97316]'
                }`}
              >
                {automation.config.enabled ? 'Ativada' : 'Ativar'}
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-white">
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
                        ? 'border-[#C2410C] bg-[#C2410C] text-white'
                        : 'border-[#383838] bg-[#141414] text-[#D6D3D1] hover:border-[#F97316]'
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
                className="block text-xs font-medium text-white"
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
                className="mt-2 w-full rounded-sm border border-[#383838] bg-[#141414] px-3 py-2.5 text-sm text-white focus:border-[#F97316] focus:outline-none"
              >
                <option value="rotacao">
                  Rotação automática (Cortes → Receitas → Dicas)
                </option>
                <option value="cortes">Somente Cortes de Carne</option>
                <option value="receitas">Somente Receitas de Brasa</option>
                <option value="dicas">Somente Dicas &amp; Técnicas</option>
              </select>
              <p className="mt-2 text-xs text-[#A8A29E]">
                Próxima pauta na fila: <span className="text-[#FB923C]">{CATEGORY_LABELS[automation.config.nextCategory]}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Publication History Log */}
      <div className="mt-14 border-t border-[#2E2E2E] pt-10">
        <h2 className="font-display text-2xl font-medium text-white">
          Registro de execuções
        </h2>
        <p className="mt-1 text-sm text-[#D6D3D1]">
          Histórico real de artigos produzidos de forma manual ou pelo agendador automático.
        </p>

        {automation.logs.length === 0 ? (
          <div className="mt-6 border border-[#262626] bg-[#141414] px-6 py-10 text-center text-sm text-[#A8A29E]">
            Nenhuma publicação registrada nesta sessão ainda. Clique em “Publicar artigo agora” acima para redigir um novo ensaio.
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto border-y border-[#2E2E2E]">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#2E2E2E] text-xs font-medium text-[#A8A29E]">
                  <th className="py-3 pr-4">Data / Hora</th>
                  <th className="py-3 pr-4">Origem</th>
                  <th className="py-3 pr-4">Editoria</th>
                  <th className="py-3 pr-4">Resultado</th>
                  <th className="py-3">Artigo / Detalhe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262626]">
                {automation.logs.map((entry) => (
                  <tr key={entry.id} className="align-top">
                    <td className="py-3.5 pr-4 font-mono text-xs tabular-nums text-[#D6D3D1] whitespace-nowrap">
                      {formatDateTimePtBr(entry.timestamp)}
                    </td>
                    <td className="py-3.5 pr-4 text-xs capitalize text-[#D6D3D1]">
                      {entry.trigger}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-white">
                      {CATEGORY_LABELS[entry.category]}
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-medium">
                      <span
                        className={
                          entry.status === 'sucesso'
                            ? 'text-white'
                            : 'text-[#FB923C]'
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
                          className="cursor-pointer text-left font-medium text-white underline-offset-4 hover:text-[#FB923C] hover:underline"
                        >
                          {entry.articleTitle}
                        </button>
                      ) : (
                        <span className="text-xs text-[#A8A29E]">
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
