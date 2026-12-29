import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type AppView =
  | 'home'
  | 'cortes'
  | 'receitas'
  | 'dicas'
  | 'sobre'
  | 'contato'
  | 'privacidade'
  | 'termos'
  | 'oferta'
  | 'redacao'
  | 'cloudflare'
  | 'article';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'cortes', label: 'Cortes' },
  { id: 'receitas', label: 'Receitas' },
  { id: 'dicas', label: 'Dicas' },
  { id: 'oferta', label: 'Guia R$ 9,90' },
];

export function Header({ activeView, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#2A2A2A] bg-[#0A0A0A]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="cursor-pointer whitespace-nowrap shrink-0 font-display text-xl font-semibold tracking-tight text-white transition-colors hover:text-[#FB923C]"
        >
          Brasa &amp; Ofício
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#D6D3D1]"
          aria-label="Navegação principal"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-active={isActive ? 'true' : 'false'}
                onClick={() => handleSelect(item.id)}
                className={`nav-link-underline cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  isActive ? 'text-[#FB923C]' : 'hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 reader-friendly primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              const input = document.getElementById('newsletter-email');
              if (input) {
                input.scrollIntoView({ behavior: 'smooth', block: 'center' });
                window.setTimeout(() => input.focus(), 350);
              }
            }}
            className="hidden sm:inline-flex cursor-pointer items-center justify-center whitespace-nowrap shrink-0 rounded-sm bg-[#C2410C] px-4 py-2 text-xs font-medium tracking-wide text-white transition-colors hover:bg-[#EA580C]"
          >
            Assinar
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-white md:hidden"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-[#2A2A2A] bg-[#141414] px-6 py-4 md:hidden">
          <nav className="flex flex-col divide-y divide-[#262626]" aria-label="Menu móvel">
            <button
              type="button"
              onClick={() => handleSelect('home')}
              className="py-3 text-left text-sm font-medium text-white"
            >
              Início
            </button>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`py-3 text-left text-sm font-medium ${
                  activeView === item.id ? 'text-[#FB923C]' : 'text-[#D6D3D1]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
