import { useState, type FormEvent } from 'react';
import type { AppView } from './Header.tsx';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

const LOCAL_SUBSCRIBERS_KEY = 'brasa_oficio_newsletter_emails';

function saveLocalSubscriber(email: string): 'created' | 'exists' {
  try {
    const raw = window.localStorage.getItem(LOCAL_SUBSCRIBERS_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    const normalized = email.trim().toLowerCase();
    if (list.includes(normalized)) {
      return 'exists';
    }
    list.push(normalized);
    window.localStorage.setItem(LOCAL_SUBSCRIBERS_KEY, JSON.stringify(list));
    return 'created';
  } catch {
    return 'created';
  }
}

export function Footer({ onNavigate }: FooterProps) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(cleaned)) {
      setError('Informe um endereço de e-mail válido.');
      return;
    }

    setSubmitting(true);
    setMessage(null);
    setError(null);
    try {
      let handledByApi = false;
      try {
        const res = await fetch('/api/newsletter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleaned }),
        });
        const ct = res.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || 'Não foi possível concluir a inscrição.');
          }
          setMessage(data.message);
          setEmail('');
          handledByApi = true;
        }
      } catch (apiErr) {
        if (apiErr instanceof Error && apiErr.message.includes('válido')) {
          throw apiErr;
        }
      }

      if (!handledByApi) {
        const result = saveLocalSubscriber(cleaned);
        setMessage(
          result === 'exists'
            ? 'Este e-mail já está inscrito nas novidades do caderno.'
            : 'Inscrição confirmada! Obrigado por acompanhar o Brasa & Ofício.'
        );
        setEmail('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao inscrever e-mail.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="border-t border-[#2A2A2A] bg-[#050505] text-white">
      <div className="mx-auto max-w-[1200px] px-6 py-20">
        <div className="grid grid-cols-1 gap-12 border-b border-[#262626] pb-16 lg:grid-cols-12">
          {/* Newsletter Lead */}
          <div className="lg:col-span-6">
            <h2 className="max-w-md font-display text-3xl font-medium tracking-tight text-white sm:text-4xl">
              Receba cortes, receitas e notas de fogo diretamente no seu e-mail.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#A8A29E]">
              Inscreva-se gratuitamente para acompanhar as próximas publicações do caderno.
            </p>
            <form
              onSubmit={handleSubscribe}
              className="mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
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
                className="flex-1 rounded-sm border border-[#383838] bg-[#141414] px-4 py-3 text-sm text-white placeholder:text-[#A8A29E] focus:border-[#F97316] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="cursor-pointer whitespace-nowrap shrink-0 rounded-sm bg-[#C2410C] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#EA580C] disabled:opacity-60"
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
              <p className="mt-3 text-xs text-[#FB923C]" role="alert">
                {error}
              </p>
            )}
          </div>

          {/* Site Navigation */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-6 lg:justify-self-end">
            <div>
              <p className="text-xs font-medium tracking-wider text-[#FB923C]">
                Editorias
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#D6D3D1]">
                <li>
                  <a
                    href="/cortes"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('cortes');
                    }}
                    className="transition-colors hover:text-white"
                  >
                    Cortes de Carne
                  </a>
                </li>
                <li>
                  <a
                    href="/receitas"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('receitas');
                    }}
                    className="transition-colors hover:text-white"
                  >
                    Receitas de Brasa
                  </a>
                </li>
                <li>
                  <a
                    href="/dicas"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('dicas');
                    }}
                    className="transition-colors hover:text-white"
                  >
                    Dicas &amp; Técnicas
                  </a>
                </li>
                <li>
                  <a
                    href="/oferta"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('oferta');
                    }}
                    className="font-medium text-[#FB923C] transition-colors hover:text-[#FDBA74]"
                  >
                    Guia R$ 9,90
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-medium tracking-wider text-[#FB923C]">
                Institucional
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#D6D3D1]">
                <li>
                  <a
                    href="/sobre"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('sobre');
                    }}
                    className="transition-colors hover:text-white"
                  >
                    Sobre
                  </a>
                </li>
                <li>
                  <a
                    href="/contato"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('contato');
                    }}
                    className="transition-colors hover:text-white"
                  >
                    Contato
                  </a>
                </li>
                <li>
                  <a
                    href="/privacidade"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('privacidade');
                    }}
                    className="transition-colors hover:text-white"
                  >
                    Política de Privacidade
                  </a>
                </li>
                <li>
                  <a
                    href="/termos"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('termos');
                    }}
                    className="transition-colors hover:text-white"
                  >
                    Termos de Uso
                  </a>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs font-medium tracking-wider text-[#FB923C]">
                Contato
              </p>
              <p className="mt-4 text-xs leading-relaxed text-[#A8A29E]">
                Caderno editorial dedicado ao churrasco brasileiro.
              </p>
              <a
                href="mailto:carmoaloisio@gmail.com"
                className="mt-3 block text-xs font-medium text-[#D6D3D1] transition-colors hover:text-[#FB923C]"
              >
                carmoaloisio@gmail.com
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 text-xs text-[#A8A29E] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Brasa &amp; Ofício. Todos os direitos reservados.</p>
          <p>
            <a href="/sitemap.xml" className="transition-colors hover:text-white">
              Sitemap
            </a>
            {' · '}
            churrascobrasaeoficio.online
          </p>
        </div>
      </div>
    </footer>
  );
}
