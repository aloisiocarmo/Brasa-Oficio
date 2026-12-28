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
      <header className="border-b border-[#2E2E2E] pb-10">
        <p className="text-xs font-medium tracking-wider text-[#FB923C]">
          GitHub Actions · Cloudflare Workers Assets · agnilem/fidus-astro
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-3xl font-medium tracking-tight text-white sm:text-5xl">
          Hospedagem contínua na Cloudflare via GitHub
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#D6D3D1]">
          Workflow configurado para publicar automaticamente a cada{' '}
          <span className="font-medium text-white">12 horas (09h e 21h BRT)</span>, com os arquivos prontos de automação e compatibilidade com{' '}
          <span className="font-mono text-sm text-[#FB923C]">agnilem/fidus-astro</span>.
        </p>
      </header>

      {/* 3-step Deployment Architecture */}
      <div className="mt-12 grid grid-cols-1 gap-8 border-b border-[#2E2E2E] pb-12 md:grid-cols-3">
        <div>
          <p className="font-mono text-xs tabular-nums text-[#F97316]">01.</p>
          <h2 className="mt-2 font-display text-xl font-medium text-white">
            Repositório no GitHub
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#D6D3D1]">
            O projeto sincronizado já inclui os workflows e o diretório{' '}
            <span className="font-mono text-xs text-white">src/content/insights/</span> pronto para receber artigos em Markdown.
          </p>
        </div>

        <div>
          <p className="font-mono text-xs tabular-nums text-[#F97316]">02.</p>
          <h2 className="mt-2 font-display text-xl font-medium text-white">
            Publicação a cada 12 horas
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#D6D3D1]">
            O GitHub Actions executa às 09h e 21h (horário de Brasília), gera um artigo inédito, atualiza o JSON estático e cria um novo commit na branch principal.
          </p>
        </div>

        <div>
          <p className="font-mono text-xs tabular-nums text-[#F97316]">03.</p>
          <h2 className="mt-2 font-display text-xl font-medium text-white">
            Deploy global na Cloudflare
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#D6D3D1]">
            A cada commit, a Cloudflare roda{' '}
            <span className="font-mono text-xs text-white">npm run build</span> e{' '}
            <span className="font-mono text-xs text-white">npx wrangler deploy</span>, atualizando o site no ar automaticamente.
          </p>
        </div>
      </div>

      {/* Build Reference */}
      <dl className="mt-10 grid grid-cols-1 gap-4 border-b border-[#262626] pb-10 sm:grid-cols-4">
        <div>
          <dt className="text-xs text-[#A8A29E]">Frequência</dt>
          <dd className="mt-1 font-mono text-sm text-[#FB923C]">09h e 21h BRT (12h)</dd>
        </div>
        <div>
          <dt className="text-xs text-[#A8A29E]">Comando de build</dt>
          <dd className="mt-1 font-mono text-sm text-white">npm run build</dd>
        </div>
        <div>
          <dt className="text-xs text-[#A8A29E]">Diretório de saída</dt>
          <dd className="mt-1 font-mono text-sm text-white">dist</dd>
        </div>
        <div>
          <dt className="text-xs text-[#A8A29E]">Pasta de artigos</dt>
          <dd className="mt-1 font-mono text-sm text-white">src/content/insights/</dd>
        </div>
      </dl>

      {/* File Viewer */}
      <div className="mt-10">
        {loading ? (
          <p className="py-8 text-sm text-[#A8A29E]">Carregando arquivos de configuração…</p>
        ) : error ? (
          <p className="py-8 text-sm text-[#FB923C]">{error}</p>
        ) : (
          <>
            <div
              className="flex flex-wrap gap-2 border-b border-[#2E2E2E]"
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
                        ? '-mb-px border-[#2E2E2E] border-b-[#141414] bg-[#141414] text-[#FB923C]'
                        : 'border-transparent bg-[#1C1C1C] text-[#A8A29E] hover:text-white'
                    }`}
                  >
                    {file.path}
                  </button>
                );
              })}
            </div>

            {currentFile && (
              <div className="border border-t-0 border-[#2E2E2E] bg-[#141414] text-white">
                <div className="flex flex-col gap-4 border-b border-[#262626] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-display text-lg font-medium text-white">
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
                      className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-sm border border-[#383838] px-3 py-2 text-xs font-medium text-white transition-colors hover:border-[#F97316]"
                    >
                      {copiedId === currentFile.id ? (
                        <Check className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{copiedId === currentFile.id ? 'Copiado' : 'Copiar'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(currentFile)}
                      className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-sm bg-[#C2410C] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#EA580C]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Baixar</span>
                    </button>
                  </div>
                </div>

                <pre className="overflow-x-auto bg-[#050505] px-6 py-6 font-mono text-xs leading-relaxed text-[#E7E5E4]">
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
