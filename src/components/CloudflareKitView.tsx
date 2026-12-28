import { useEffect, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import type { CloudflareKitFile } from '../types/blog.ts';
import { copyToClipboard, triggerTextDownload } from '../utils/format.ts';

export function CloudflareKitView() {
  const [files, setFiles] = useState<CloudflareKitFile[]>([]);
  const [activeId, setActiveId] = useState<string>('workflow');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/cloudflare-kit')
      .then((res) => {
        if (!res.ok) throw new Error('Falha ao carregar kit Cloudflare.');
        return res.json();
      })
      .then((data: { files: CloudflareKitFile[] }) => {
        if (!active) return;
        setFiles(data.files);
        if (data.files[0]) setActiveId(data.files[0].id);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Erro inesperado.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const currentFile = files.find((f) => f.id === activeId) ?? files[0];

  const handleCopy = async (file: CloudflareKitFile) => {
    const ok = await copyToClipboard(file.content);
    if (ok) {
      setCopiedId(file.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleDownload = (file: CloudflareKitFile) => {
    const name = file.path.split('/').pop() || `${file.id}.txt`;
    triggerTextDownload(name, file.content, 'text/plain;charset=utf-8');
  };

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-14 sm:py-16">
      <header className="border-b border-[#D6CEBE] pb-10">
        <p className="text-xs font-medium tracking-wider text-[#6B645C]">
          GitHub Actions · Cloudflare Pages · agnilem/fidus-astro
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-3xl font-medium tracking-tight text-[#1C1917] sm:text-5xl">
          Hospedagem contínua na Cloudflare via GitHub
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#57534E]">
          Para operar com o mesmo fluxo automatizado de um portal de notícias estático e o visual editorial do tema{' '}
          <span className="font-mono text-sm text-[#1C1917]">agnilem/fidus-astro</span>, utilize os arquivos prontos abaixo no seu repositório GitHub.
        </p>
      </header>

      {/* 3-step Deployment Architecture */}
      <div className="mt-12 grid grid-cols-1 gap-8 border-b border-[#D6CEBE] pb-12 md:grid-cols-3">
        <div>
          <p className="font-mono text-xs tabular-nums text-[#8A3B1B]">01.</p>
          <h2 className="mt-2 font-display text-xl font-medium text-[#1C1917]">
            Repositório com tema Fidus
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
            Clone o template <span className="font-mono text-xs">fidus-astro</span> no GitHub, adicione os arquivos de automação abaixo e salve os artigos exportados em <span className="font-mono text-xs">src/content/insights/</span>.
          </p>
        </div>

        <div>
          <p className="font-mono text-xs tabular-nums text-[#8A3B1B]">02.</p>
          <h2 className="mt-2 font-display text-xl font-medium text-[#1C1917]">
            Publicação diária via Actions
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
            A rotina agendada executa todo dia às 09h (horário de Brasília), gera um novo artigo inédito em Markdown com frontmatter YAML e grava um commit no branch principal.
          </p>
        </div>

        <div>
          <p className="font-mono text-xs tabular-nums text-[#8A3B1B]">03.</p>
          <h2 className="mt-2 font-display text-xl font-medium text-[#1C1917]">
            Deploy global na Cloudflare
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
            Conecte o repositório ao Cloudflare Pages com comando de build{' '}
            <span className="font-mono text-xs text-[#1C1917]">npm run build</span> e diretório de saída{' '}
            <span className="font-mono text-xs text-[#1C1917]">dist</span>. Cada commit publica o site atualizado em segundos.
          </p>
        </div>
      </div>

      {/* Cloudflare Build Reference */}
      <dl className="mt-10 grid grid-cols-1 gap-4 border-b border-[#EBE6DC] pb-10 sm:grid-cols-4">
        <div>
          <dt className="text-xs text-[#6B645C]">Preset de framework</dt>
          <dd className="mt-1 font-mono text-sm text-[#1C1917]">Astro</dd>
        </div>
        <div>
          <dt className="text-xs text-[#6B645C]">Comando de build</dt>
          <dd className="mt-1 font-mono text-sm text-[#1C1917]">npm run build</dd>
        </div>
        <div>
          <dt className="text-xs text-[#6B645C]">Diretório de saída</dt>
          <dd className="mt-1 font-mono text-sm text-[#1C1917]">dist</dd>
        </div>
        <div>
          <dt className="text-xs text-[#6B645C]">Pasta de artigos</dt>
          <dd className="mt-1 font-mono text-sm text-[#1C1917]">src/content/insights/</dd>
        </div>
      </dl>

      {/* File Viewer */}
      <div className="mt-10">
        {loading ? (
          <p className="py-8 text-sm text-[#6B645C]">Carregando arquivos de configuração…</p>
        ) : error ? (
          <p className="py-8 text-sm text-[#8A3B1B]">{error}</p>
        ) : (
          <>
            <div
              className="flex flex-wrap gap-2 border-b border-[#D6CEBE]"
              role="tablist"
              aria-label="Arquivos do kit Cloudflare e GitHub"
            >
              {files.map((file) => {
                const isSelected = file.id === activeId;
                return (
                  <button
                    key={file.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveId(file.id)}
                    className={`cursor-pointer whitespace-nowrap shrink-0 rounded-t-sm border px-4 py-2.5 font-mono text-xs transition-colors ${
                      isSelected
                        ? '-mb-px border-[#D6CEBE] border-b-[#141210] bg-[#141210] text-[#F7F4EE]'
                        : 'border-transparent bg-[#EBE6DC] text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {file.path}
                  </button>
                );
              })}
            </div>

            {currentFile && (
              <div className="bg-[#141210] text-[#F7F4EE]">
                <div className="flex flex-col gap-4 border-b border-white/10 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-display text-lg font-medium text-[#F7F4EE]">
                      {currentFile.title}
                    </h3>
                    <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#A8A29E]">
                      {currentFile.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(currentFile)}
                      className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-sm border border-white/20 px-3 py-2 text-xs font-medium text-[#F7F4EE] transition-colors hover:border-white/50"
                    >
                      {copiedId === currentFile.id ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{copiedId === currentFile.id ? 'Copiado' : 'Copiar'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(currentFile)}
                      className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-sm bg-[#8A3B1B] px-3 py-2 text-xs font-medium text-[#F7F4EE] transition-colors hover:bg-[#6D2E14]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Baixar</span>
                    </button>
                  </div>
                </div>

                <pre className="overflow-x-auto px-6 py-6 font-mono text-xs leading-relaxed text-[#E7E5E4]">
                  <code>{currentFile.content}</code>
                </pre>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
