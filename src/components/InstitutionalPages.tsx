import { useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Copy, Mail } from 'lucide-react';
import { copyToClipboard } from '../utils/format.ts';
import type { AppView } from './Header.tsx';
import { SignatureMark } from './SignatureMark.tsx';

const CONTACT_EMAIL = 'carmoaloisio@gmail.com';
const SITE_URL = 'https://churrascobrasaeoficio.online';
const UPDATED_AT = '29 de dezembro de 2026';

interface PageShellProps {
  kicker: string;
  title: string;
  subtitle: string;
  onBack: () => void;
  children: React.ReactNode;
}

function PageShell({ kicker, title, subtitle, onBack, children }: PageShellProps) {
  return (
    <article className="mx-auto max-w-[920px] px-6 py-14 sm:py-16">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#D6D3D1] transition-colors hover:text-[#FB923C]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Voltar ao início</span>
      </button>

      <header className="mt-8 border-b border-[#2E2E2E] pb-10">
        <p className="text-xs font-medium tracking-wider text-[#FB923C]">{kicker}</p>
        <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-white sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#D6D3D1]">
          {subtitle}
        </p>
      </header>

      <div className="mt-10 space-y-8 text-[15.5px] leading-[1.8] text-[#E7E5E4]">
        {children}
      </div>
    </article>
  );
}

interface NavPageProps {
  onBack: () => void;
  onNavigate?: (view: AppView) => void;
}

export function AboutPage({ onBack, onNavigate }: NavPageProps) {
  return (
    <PageShell
      kicker="Institucional"
      title="Sobre o Brasa & Ofício"
      subtitle="Um caderno editorial brasileiro dedicado à cultura do churrasco, à escolha consciente dos cortes e à técnica precisa do fogo."
      onBack={onBack}
    >
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-medium text-white">
          Nossa proposta editorial
        </h2>
        <p>
          O <strong className="font-medium text-white">Brasa &amp; Ofício</strong> ({SITE_URL}) nasceu com o objetivo de oferecer leitura clara, prática e confiável para quem aprecia o churrasco feito com cuidado — do primeiro acendimento do carvão ao descanso final na tábua antes da fatia.
        </p>
        <p>
          Em vez de fórmulas sensacionalistas ou atalhos artificiais, priorizamos fundamentos verificáveis: anatomia e direção das fibras, equilíbrio da capa de gordura, controle térmico em duas zonas de brasa, acompanhamentos clássicos de mesa e higiene alimentar.
        </p>
      </section>

      <section className="border-y border-[#2E2E2E] py-8">
        <h2 className="font-display text-2xl font-medium text-white">
          Nossas três editorias
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div>
            <p className="font-mono text-xs text-[#F97316]">01.</p>
            <h3 className="mt-1 font-display text-lg font-medium text-white">
              Cortes de Carne
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#D6D3D1]">
              Fichas objetivas sobre marmoreio, espessura de bife, ponto interno e rendimento de cortes bovinos e suínos.
            </p>
          </div>
          <div>
            <p className="font-mono text-xs text-[#F97316]">02.</p>
            <h3 className="mt-1 font-display text-lg font-medium text-white">
              Receitas de Brasa
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#D6D3D1]">
              Entradas, molhos descansados, farofas em ferro fundido, legumes tostados e preparos clássicos de acompanhamento.
            </p>
          </div>
          <div>
            <p className="font-mono text-xs text-[#F97316]">03.</p>
            <h3 className="mt-1 font-display text-lg font-medium text-white">
              Dicas &amp; Técnicas
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#D6D3D1]">
              Escolha de carvão e lenhas frutíferas, leitura da cinza, salga correta, afiação de facas e descanso térmico.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-medium text-white">
          Transparência e contato
        </h2>
        <p>
          Para sugestões de pauta, correções técnicas, parcerias editoriais ou solicitações relacionadas à privacidade e direitos autorais, escreva diretamente para{' '}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="font-medium text-[#FB923C] underline underline-offset-4 hover:text-white"
          >
            {CONTACT_EMAIL}
          </a>
          .
        </p>

        <div className="pt-4">
          <SignatureMark className="h-11 w-40" strokeColor="#FB923C" />
          <p className="mt-1 text-sm font-medium text-white">Redação Brasa &amp; Ofício</p>
          <p className="text-xs text-[#A8A29E]">Responsável editorial: Aloisio do Carmo</p>
        </div>

        {onNavigate && (
          <div className="flex flex-wrap gap-4 pt-4">
            <button
              type="button"
              onClick={() => onNavigate('contato')}
              className="cursor-pointer rounded-sm bg-[#C2410C] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#EA580C]"
            >
              Falar com a redação
            </button>
          </div>
        )}
      </section>
    </PageShell>
  );
}

export function ContactPage({ onBack }: NavPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Sugestão de pauta ou dúvida');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [sentNote, setSentNote] = useState<string | null>(null);

  const handleCopyEmail = async () => {
    const ok = await copyToClipboard(CONTACT_EMAIL);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const body = `Nome: ${name}\nE-mail: ${email}\n\n${message}`;
    const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      `[Brasa & Ofício] ${subject}`
    )}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
    setSentNote(
      `Seu aplicativo de e-mail foi acionado para enviar a mensagem para ${CONTACT_EMAIL}. Caso não abra automaticamente, copie o e-mail acima.`
    );
  };

  return (
    <PageShell
      kicker="Fale Conosco"
      title="Contato"
      subtitle="Envie dúvidas sobre cortes e receitas, sugestões de temas, correções ou propostas comerciais."
      onBack={onBack}
    >
      <div className="border border-[#2E2E2E] bg-[#141414] p-6 sm:p-8">
        <p className="text-xs font-medium tracking-wider text-[#FB923C]">
          E-mail direto
        </p>
        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="inline-flex items-center gap-2.5 font-display text-2xl font-medium text-white transition-colors hover:text-[#FB923C]"
          >
            <Mail className="h-5 w-5 text-[#F97316]" aria-hidden="true" />
            <span>{CONTACT_EMAIL}</span>
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-sm border border-[#383838] bg-[#0A0A0A] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-[#F97316]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copied ? 'E-mail copiado' : 'Copiar e-mail'}</span>
          </button>
        </div>
        <p className="mt-3 text-xs text-[#A8A29E]">
          Atendimento editorial e comercial em português. Prazo médio de resposta: até 2 dias úteis.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 border border-[#2E2E2E] bg-[#141414] p-6 sm:p-8"
      >
        <h2 className="font-display text-2xl font-medium text-white">
          Enviar mensagem
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="block text-xs font-medium text-white">
              Seu nome
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome completo"
              className="mt-2 w-full rounded-sm border border-[#383838] bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder:text-[#A8A29E] focus:border-[#F97316] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="block text-xs font-medium text-white">
              Seu e-mail
            </label>
            <input
              id="contact-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com.br"
              className="mt-2 w-full rounded-sm border border-[#383838] bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder:text-[#A8A29E] focus:border-[#F97316] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="contact-subject" className="block text-xs font-medium text-white">
            Assunto
          </label>
          <select
            id="contact-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="mt-2 w-full rounded-sm border border-[#383838] bg-[#0A0A0A] px-4 py-3 text-sm text-white focus:border-[#F97316] focus:outline-none"
          >
            <option>Sugestão de pauta ou dúvida</option>
            <option>Parcerias e publicidade</option>
            <option>Privacidade e dados pessoais (LGPD)</option>
            <option>Correção técnica ou direitos autorais</option>
          </select>
        </div>

        <div>
          <label htmlFor="contact-message" className="block text-xs font-medium text-white">
            Mensagem
          </label>
          <textarea
            id="contact-message"
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Escreva sua mensagem…"
            className="mt-2 w-full rounded-sm border border-[#383838] bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder:text-[#A8A29E] focus:border-[#F97316] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="cursor-pointer rounded-sm bg-[#C2410C] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#EA580C]"
        >
          Abrir mensagem no e-mail
        </button>

        {sentNote && (
          <p className="text-xs leading-relaxed text-[#FB923C]" role="status">
            {sentNote}
          </p>
        )}
      </form>
    </PageShell>
  );
}

export function PrivacyPolicyPage({ onBack }: NavPageProps) {
  return (
    <PageShell
      kicker={`Documento Legal · Atualizado em ${UPDATED_AT}`}
      title="Política de Privacidade"
      subtitle="Como o Brasa & Ofício coleta, utiliza e protege informações dos visitantes, em conformidade com a LGPD (Lei nº 13.709/2018) e diretrizes de publicidade digital."
      onBack={onBack}
    >
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-medium text-white">
          1. Informações gerais
        </h2>
        <p>
          A privacidade dos visitantes do site <strong className="font-medium text-white">Brasa &amp; Ofício</strong> ({SITE_URL}) é prioridade. Esta Política descreve quais dados podem ser coletados durante a navegação e de que maneira são tratados.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-medium text-white">
          2. Cookies e publicidade (Google AdSense)
        </h2>
        <p>
          Podemos utilizar serviços de publicidade de terceiros, incluindo o <strong className="font-medium text-white">Google AdSense</strong>, para exibir anúncios relevantes aos leitores. Fornecedores terceiros, inclusive o Google, usam cookies (como o cookie DART) para veicular anúncios com base em visitas anteriores a este ou a outros sites na internet.
        </p>
        <p>
          Os visitantes podem desativar a publicidade personalizada a qualquer momento acessando as{' '}
          <a
            href="https://adssettings.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#FB923C] underline underline-offset-4 hover:text-white"
          >
            Configurações de anúncios do Google
          </a>
          , ou gerenciar preferências de cookies diretamente nas configurações do próprio navegador.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-medium text-white">
          3. Registros de acesso e análise de tráfego
        </h2>
        <p>
          Assim como outros portais na internet, nossa infraestrutura de hospedagem (Cloudflare) pode registrar dados técnicos padrão de navegação — como endereço IP anonimizado, tipo de navegador, páginas visitadas, horário de acesso e país de origem — exclusivamente para segurança, prevenção contra abusos e melhoria de desempenho.
        </p>
        <p>
          Também utilizamos o <strong className="font-medium text-white">Google Analytics</strong> para compreender, de forma agregada e estatística, quais artigos e páginas são mais acessados pelos leitores. O Google Analytics pode usar cookies próprios para mensurar sessões e origem de tráfego, sem identificar pessoalmente o visitante.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-medium text-white">
          4. Newsletter e formulário de contato
        </h2>
        <p>
          O e-mail informado voluntariamente no formulário de inscrição da newsletter ou enviado por meio da página de contato será utilizado exclusivamente para responder à solicitação ou compartilhar novidades do blog. Não vendemos, alugamos nem cedemos listas de e-mails a terceiros para fins promocionais sem consentimento explícito.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-medium text-white">
          5. Links para sites externos
        </h2>
        <p>
          Nossos artigos podem conter referências a sites externos. Não controlamos o conteúdo nem as práticas de privacidade desses domínios e recomendamos a leitura das respectivas políticas ao deixar o Brasa &amp; Ofício.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-medium text-white">
          6. Seus direitos (LGPD)
        </h2>
        <p>
          Em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você pode solicitar confirmação de tratamento, acesso, correção ou exclusão de seus dados pessoais a qualquer momento pelo e-mail{' '}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="font-medium text-[#FB923C] underline underline-offset-4 hover:text-white"
          >
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-medium text-white">
          7. Alterações nesta Política
        </h2>
        <p>
          Este documento pode ser atualizado periodicamente para refletir mudanças legais, técnicas ou nos serviços exibidos no site. A data de última revisão permanecerá visível no topo desta página.
        </p>
      </section>
    </PageShell>
  );
}

export function TermsPage({ onBack }: NavPageProps) {
  return (
    <PageShell
      kicker={`Documento Legal · Atualizado em ${UPDATED_AT}`}
      title="Termos de Uso"
      subtitle="Condições gerais de acesso e leitura do conteúdo publicado no site Brasa & Ofício."
      onBack={onBack}
    >
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-medium text-white">
          1. Aceitação dos termos
        </h2>
        <p>
          Ao acessar e navegar pelo site <strong className="font-medium text-white">Brasa &amp; Ofício</strong> ({SITE_URL}), o visitante concorda em cumprir estes Termos de Uso, bem como a legislação brasileira aplicável. Caso não concorde com alguma condição, recomendamos interromper o uso do site.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-medium text-white">
          2. Natureza informativa e segurança alimentar
        </h2>
        <p>
          Os artigos, guias de cortes, tempos de brasa e receitas publicados têm caráter exclusivamente informativo e culinário. Recomenda-se sempre observar boas práticas de higiene, refrigeração adequada de carnes, segurança ao manusear fogo e carvão e a confirmação de temperaturas internas seguras antes do consumo.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-medium text-white">
          3. Propriedade intelectual
        </h2>
        <p>
          Todo o conteúdo original publicado no site — incluindo textos, identidade visual, estrutura editorial e fotografias próprias — é protegido por direitos autorais. É permitida a citação breve com atribuição de fonte e link direto para o artigo original, sendo proibida a reprodução integral para fins comerciais sem autorização prévia.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-medium text-white">
          4. Publicidade e serviços de terceiros
        </h2>
        <p>
          Para sustentar a manutenção editorial, o site pode exibir anúncios e links patrocinados (incluindo via Google AdSense). Negociações, compras ou interações realizadas diretamente com anunciantes ocorrem exclusivamente entre o visitante e o respectivo terceiro.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-medium text-white">
          5. Limitação de responsabilidade e alterações
        </h2>
        <p>
          Empregamos cuidado contínuo para manter informações corretas e atualizadas, mas não garantimos ausência absoluta de erros tipográficos ou variações de preparo decorrentes de equipamentos e ingredientes distintos. Estes Termos podem ser atualizados a qualquer tempo sem aviso prévio.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-medium text-white">
          6. Contato
        </h2>
        <p>
          Dúvidas relacionadas a estes Termos de Uso devem ser encaminhadas para{' '}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="font-medium text-[#FB923C] underline underline-offset-4 hover:text-white"
          >
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </section>
    </PageShell>
  );
}
