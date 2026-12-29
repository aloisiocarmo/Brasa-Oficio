import { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  Flame,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';

const AFFILIATE_URL = 'https://pay.hotmart.com/C58565464K';

interface SalesPageProps {
  onBack: () => void;
}

const CHAPTERS = [
  {
    number: '01.',
    title: 'Carnes mais saborosas na escolha certa',
    description:
      'Entenda como escolher peças no açougue, limpar o excesso sem perder a suculência e respeitar o sentido das fibras na hora do corte.',
  },
  {
    number: '02.',
    title: 'Controle simples de fogo e brasa',
    description:
      'Aprenda a acender o carvão sem fumaça excessiva, reconhecer a brasa no ponto ideal e ajustar a altura da grelha para cada preparo.',
  },
  {
    number: '03.',
    title: 'Receitas fáceis e acompanhamentos práticos',
    description:
      'Preparos diretos ao ponto para deixar o churrasco completo sem complicar na cozinha, valorizando o sabor natural dos ingredientes.',
  },
  {
    number: '04.',
    title: 'Ponto exato, descanso e mesa posta',
    description:
      'Saiba quando virar, quando retirar do calor e como descansar a carne antes de fatiar para servir cada pedaço macio e suculento.',
  },
];

const HIGHLIGHTS = [
  'Linguagem direta para aplicar já no próximo churrasco',
  'Dicas práticas para carnes mais macias e saborosas',
  'Receitas fáceis que funcionam na grelha ou na churrasqueira comum',
  'Pagamento único de R$ 9,90, sem mensalidades',
  'Acesso digital enviado pela Hotmart após a confirmação',
];

const FAQS = [
  {
    question: 'Como recebo o material após a compra?',
    answer:
      'A compra é processada pela Hotmart. Assim que o pagamento é confirmado, você recebe as instruções de acesso diretamente no e-mail informado no checkout.',
  },
  {
    question: 'O valor de R$ 9,90 é pagamento único?',
    answer:
      'Sim. Você paga R$ 9,90 uma única vez, sem cobranças recorrentes ou taxas extras.',
  },
  {
    question: 'Serve para quem está começando a fazer churrasco?',
    answer:
      'Sim. As orientações foram pensadas para serem claras e fáceis de aplicar, tanto para iniciantes quanto para quem já pilota a grelha e quer melhorar os resultados.',
  },
  {
    question: 'A compra é segura?',
    answer:
      'Sim. Todo o pagamento ocorre no ambiente protegido da Hotmart, com opções como Pix, cartão e boleto conforme disponibilidade no checkout.',
  },
];

export function SalesPage({ onBack }: SalesPageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="bg-[#0A0A0A] text-white">
      {/* Top breadcrumb bar */}
      <div className="border-b border-[#262626] bg-[#0A0A0A]">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 text-xs font-medium text-[#D6D3D1] transition-colors hover:text-[#FB923C]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Voltar ao blog</span>
          </button>
          <span className="text-xs font-medium tracking-wider text-[#FB923C]">
            Guia Digital · R$ 9,90
          </span>
        </div>
      </div>

      {/* HERO — Proposition */}
      <section className="paper-surface border-b border-[#2A2A2A]">
        <div className="mx-auto max-w-[1200px] px-6 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="flex flex-col lg:col-span-7">
              <p className="animate-ink-rise text-xs font-semibold uppercase tracking-[0.14em] text-[#FB923C]">
                Especial Churrasco · Oferta por R$ 9,90
              </p>

              <h1
                className="animate-ink-rise mt-4 font-display text-4xl font-medium leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]"
                style={{ animationDelay: '60ms' }}
              >
                Churrasco é sempre uma boa ideia — e fica melhor quando você acerta cada detalhe.
              </h1>

              <p
                className="animate-ink-rise mt-6 max-w-xl text-base leading-relaxed text-[#D6D3D1] sm:text-lg"
                style={{ animationDelay: '120ms' }}
              >
                Descubra orientações práticas para preparar carnes mais saborosas, receitas fáceis e transformar qualquer encontro em momentos inesquecíveis ao redor da brasa.
              </p>

              <div
                className="animate-ink-rise mt-8 flex flex-wrap items-end gap-x-8 gap-y-6 border-t border-[#2E2E2E] pt-7"
                style={{ animationDelay: '180ms' }}
              >
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[#A8A29E]">
                    Pagamento único
                  </p>
                  <p className="mt-1 font-display text-4xl font-semibold tracking-tight text-[#FB923C] tabular-nums sm:text-5xl">
                    R$ 9,90
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <a
                    href={AFFILIATE_URL}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-sm bg-[#C2410C] px-7 py-4 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-[#EA580C]"
                  >
                    <span>Quero garantir por R$ 9,90</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <p className="text-xs text-[#A8A29E]">
                    Checkout seguro na Hotmart · Acesso digital
                  </p>
                </div>
              </div>

              <div
                className="animate-ink-rise mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-[#D6D3D1]"
                style={{ animationDelay: '220ms' }}
              >
                <span className="inline-flex items-center gap-2">
                  <Flame className="h-4 w-4 text-[#FB923C]" aria-hidden="true" />
                  Carnes mais saborosas
                </span>
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#FB923C]" aria-hidden="true" />
                  Receitas fáceis
                </span>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#FB923C]" aria-hidden="true" />
                  Compra protegida Hotmart
                </span>
              </div>
            </div>

            {/* Hero Poster — exact aspect ratio hides thin white side margins cleanly */}
            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <figure className="w-full max-w-[380px] overflow-hidden rounded-sm border border-[#F97316]/40 bg-[#141414] shadow-[0_24px_60px_-20px_rgba(234,88,12,0.35)]">
                <div className="aspect-[364/490] w-full overflow-hidden">
                  <img
                    src="/assets/aistudio/Oficio_1_8a2c62b5.png"
                    alt="Churrasco é sempre uma boa ideia: carnes mais saborosas, receitas fáceis e momentos inesquecíveis"
                    className="h-full w-full object-cover object-[49.4%_center]"
                  />
                </div>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* CORE CHAPTERS — Numbered Editorial Grid */}
      <section className="mx-auto max-w-[1200px] px-6 py-20">
        <div className="mb-12 border-b border-[#2E2E2E] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FB923C]">
            O que você encontra
          </p>
          <h2 className="mt-2 max-w-2xl font-display text-3xl font-medium tracking-tight text-white sm:text-4xl">
            Tudo pensado para simplificar a grelha e elevar o sabor.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-px bg-[#262626] md:grid-cols-2">
          {CHAPTERS.map((chapter) => (
            <div key={chapter.number} className="bg-[#0F0F0F] p-8 sm:p-10">
              <span className="font-mono text-sm font-medium tabular-nums text-[#FB923C]">
                {chapter.number}
              </span>
              <h3 className="mt-3 font-display text-2xl font-medium leading-snug text-white">
                {chapter.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#D6D3D1]">
                {chapter.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SECOND VISUAL SHOWCASE — Image 2 + Benefits */}
      <section className="border-y border-[#2A2A2A] bg-[#0F0F0F]">
        <div className="mx-auto max-w-[1200px] px-6 py-20">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="flex justify-center lg:col-span-5 lg:justify-start">
              <figure className="w-full max-w-[380px] overflow-hidden rounded-sm border border-[#F97316]/35 bg-[#141414] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)]">
                <div className="aspect-[366/490] w-full overflow-hidden">
                  <img
                    src="/assets/aistudio/oficio_2_baa7e69b.png"
                    alt="Churrasco com muito mais sabor: prepare, reúna a família e aproveite"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              </figure>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FB923C]">
                Prepare, reúna a família e aproveite
              </p>
              <h2 className="mt-3 font-display text-3xl font-medium leading-tight tracking-tight text-white sm:text-4xl">
                Mais confiança na hora de assar, mais sabor na hora de servir.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#D6D3D1]">
                Você não precisa de equipamentos caros nem de técnicas complicadas. Com os ajustes certos no fogo, no corte e no preparo, o churrasco de fim de semana ganha outro nível.
              </p>

              <ul className="mt-8 divide-y divide-[#262626] border-y border-[#262626]">
                {HIGHLIGHTS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 py-3.5 text-sm text-[#E7E5E4]"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <a
                  href={AFFILIATE_URL}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-sm bg-[#C2410C] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#EA580C]"
                >
                  <span>Acessar agora por R$ 9,90</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <span className="inline-flex items-center gap-2 text-xs text-[#A8A29E]">
                  <Smartphone className="h-4 w-4 text-[#FB923C]" aria-hidden="true" />
                  Acesse pelo celular ou computador
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OFFER CONVERSION BLOCK */}
      <section className="mx-auto max-w-[1200px] px-6 py-20">
        <div className="grid grid-cols-1 gap-10 border border-[#F97316]/35 bg-[#141414] p-8 sm:p-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FB923C]">
              Oferta disponível
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-white sm:text-4xl">
              Pronto para o seu próximo churrasco com muito mais sabor?
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#D6D3D1]">
              Por menos que o preço de um refrigerante no fim de semana, você leva um conteúdo prático para consultar sempre que acender a brasa.
            </p>
          </div>

          <div className="flex flex-col border-t border-[#2E2E2E] pt-8 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            <span className="text-xs font-medium uppercase tracking-wider text-[#A8A29E]">
              Investimento único
            </span>
            <p className="mt-1 font-display text-5xl font-semibold tracking-tight text-white tabular-nums">
              R$ <span className="text-[#FB923C]">9,90</span>
            </p>
            <p className="mt-2 text-xs text-[#D6D3D1]">
              Sem mensalidade · Entrega digital pela Hotmart
            </p>

            <a
              href={AFFILIATE_URL}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-[#C2410C] px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#EA580C]"
            >
              <span>Comprar agora na Hotmart</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <p className="mt-4 text-[11px] leading-relaxed text-[#A8A29E]">
              Link de afiliado Hotmart: ao adquirir por esta página, você realiza a compra no checkout oficial da plataforma e apoia o Brasa &amp; Ofício sem nenhum custo adicional.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-[#262626] bg-[#0A0A0A]">
        <div className="mx-auto max-w-[820px] px-6 py-20">
          <div className="mb-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FB923C]">
              Dúvidas frequentes
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-white">
              Antes de garantir o seu
            </h2>
          </div>

          <div className="divide-y divide-[#2E2E2E] border-y border-[#2E2E2E]">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left"
                  >
                    <span className="font-display text-lg font-medium text-white">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#FB923C] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm leading-relaxed text-[#D6D3D1]">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
