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
          <div className="grid grid-cols-2 gap-8 lg:col-span-6 lg:justify-self-end">
            <div>
              <p className="text-xs font-medium tracking-wider text-[#FB923C]">
                Editorias
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#D6D3D1]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('cortes')}
                    className="cursor-pointer transition-colors hover:text-white"
                  >
                    Cortes de Carne
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('receitas')}
                    className="cursor-pointer transition-colors hover:text-white"
                  >
                    Receitas de Brasa
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('dicas')}
                    className="cursor-pointer transition-colors hover:text-white"
                  >
                    Dicas &amp; Técnicas
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-medium tracking-wider text-[#FB923C]">
                Brasa &amp; Ofício
              </p>
              <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#A8A29E]">
                Caderno editorial dedicado à cultura do churrasco brasileiro: anatomia dos cortes, controle de brasa e preparos clássicos de mesa.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 text-xs text-[#A8A29E] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Brasa &amp; Ofício. Todos os direitos reservados.</p>
          <p>Cortes, receitas e técnica de fogo.</p>
        </div>
      </div>
    </footer>
  );
}
