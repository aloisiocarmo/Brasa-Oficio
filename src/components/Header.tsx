import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type AppView = 'home' | 'cortes' | 'receitas' | 'dicas' | 'redacao' | 'cloudflare' | 'article';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'cortes', label: 'Cortes' },
  { id: 'receitas', label: 'Receitas' },
  { id: 'dicas', label: 'Dicas' },
  { id: 'redacao', label: 'Redação' },
  { id: 'cloudflare', label: 'Cloudflare' },
];

export function Header({ activeView, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#D6CEBE] bg-[#F7F4EE]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="cursor-pointer whitespace-nowrap shrink-0 font-display text-xl font-semibold tracking-tight text-[#1C1917] transition-opacity hover:opacity-75"
        >
          Brasa &amp; Ofício
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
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
                  isActive ? 'text-[#1C1917]' : 'hover:text-[#1C1917]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('redacao')}
            className="hidden sm:inline-flex cursor-pointer items-center justify-center whitespace-nowrap shrink-0 rounded-sm bg-[#1C1917] px-4 py-2 text-xs font-medium tracking-wide text-[#F7F4EE] transition-colors hover:bg-[#8A3B1B]"
          >
            Gerar Artigo
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[#1C1917] md:hidden"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-[#D6CEBE] bg-[#FBF9F5] px-6 py-4 md:hidden">
          <nav className="flex flex-col divide-y divide-[#EBE6DC]" aria-label="Menu móvel">
            <button
              type="button"
              onClick={() => handleSelect('home')}
              className="py-3 text-left text-sm font-medium text-[#1C1917]"
            >
              Início
            </button>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`py-3 text-left text-sm font-medium ${
                  activeView === item.id ? 'text-[#8A3B1B]' : 'text-[#57534E]'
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
