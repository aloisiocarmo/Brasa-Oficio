import { useState, type FormEvent } from 'react';
import type { AppView } from './Header.tsx';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Não foi possível concluir a inscrição.');
      }
      setMessage(data.message);
      setEmail('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao inscrever e-mail.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#141210] text-[#F7F4EE]">
      <div className="mx-auto max-w-[1200px] px-6 py-20">
        <div className="grid grid-cols-1 gap-12 border-b border-white/15 pb-16 lg:grid-cols-12">
          {/* Newsletter Lead */}
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-wider text-[#A8A29E]">
              Edição Dominical
            </p>
            <h2 className="mt-3 max-w-md font-display text-3xl font-medium tracking-tight text-[#F7F4EE] sm:text-4xl">
              Receba um corte, uma receita e uma nota de fogo toda semana.
            </h2>
            <form
              onSubmit={handleSubscribe}
              className="mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Seu melhor e-mail
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com.br"
                className="flex-1 rounded-sm border border-white/20 bg-white/5 px-4 py-3 text-sm text-[#F7F4EE] placeholder:text-[#A8A29E] focus:border-[#F7F4EE] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="cursor-pointer whitespace-nowrap shrink-0 rounded-sm bg-[#8A3B1B] px-5 py-3 text-sm font-medium text-[#F7F4EE] transition-colors hover:bg-[#A14520] disabled:opacity-60"
              >
                {submitting ? 'Enviando…' : 'Inscrever-se'}
              </button>
            </form>
            {message && (
              <p className="mt-3 text-xs text-[#E7E5E4]" role="status">
                {message}
              </p>
            )}
            {error && (
              <p className="mt-3 text-xs text-[#E9A082]" role="alert">
                {error}
              </p>
            )}
          </div>

          {/* Site Navigation */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-6 lg:justify-self-end">
            <div>
              <p className="text-xs font-medium tracking-wider text-[#A8A29E]">
                Editorias
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#E7E5E4]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('cortes')}
                    className="cursor-pointer hover:text-white"
                  >
                    Cortes de Carne
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('receitas')}
                    className="cursor-pointer hover:text-white"
                  >
                    Receitas de Brasa
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('dicas')}
                    className="cursor-pointer hover:text-white"
                  >
                    Dicas &amp; Técnicas
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-medium tracking-wider text-[#A8A29E]">
                Publicação
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#E7E5E4]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('redacao')}
                    className="cursor-pointer hover:text-white"
                  >
                    Redação Automática
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('cloudflare')}
                    className="cursor-pointer hover:text-white"
                  >
                    GitHub &amp; Cloudflare
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs font-medium tracking-wider text-[#A8A29E]">
                Referência
              </p>
              <p className="mt-4 text-xs leading-relaxed text-[#A8A29E]">
                Linguagem visual inspirada na sobriedade tipográfica e nas pastas de arquivo do tema Fidus Astro.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 text-xs text-[#A8A29E] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Brasa &amp; Ofício. Caderno editorial de churrasco brasileiro.</p>
          <p>Arquitetura pronta para Cloudflare Pages via GitHub.</p>
        </div>
      </div>
    </footer>
  );
}
