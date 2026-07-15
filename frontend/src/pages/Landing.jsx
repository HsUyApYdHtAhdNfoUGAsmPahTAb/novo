import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { http } from "@/lib/api";
import { Brain, Sparkles, GraduationCap, MessageSquareText, ArrowRight, BookOpen, Compass, Lightbulb } from "lucide-react";

// REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
function loginWithGoogle() {
  const redirectUrl = window.location.origin + "/dashboard";
  window.location.href =
    "https://auth.emergentagent.com/?redirect=" + encodeURIComponent(redirectUrl);
}

export default function Landing() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // If session_id fragment is present, skip /me check (AuthCallback handles it)
    if (window.location.hash?.includes("session_id=")) {
      setChecking(false);
      return;
    }
    (async () => {
      try {
        await http.get("/auth/me");
        navigate("/dashboard", { replace: true });
      } catch {
        setChecking(false);
      }
    })();
  }, [navigate]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-[#0A192F] border-t-[#00E5FF] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#0A192F] font-sans overflow-x-hidden" data-testid="landing-page">
      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/80 border-b border-black/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 lg:px-10 py-4">
          <a href="#top" className="flex items-center gap-2" data-testid="brand-logo">
            <div className="relative">
              <div className="w-9 h-9 rounded-md bg-[#0A192F] flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-[#00E5FF]" strokeWidth={1.75} />
              </div>
              <div className="absolute -right-1 -bottom-1 w-2.5 h-2.5 bg-[#00E5FF] rounded-full animate-pulse-ring" />
            </div>
            <span className="font-serif text-2xl font-bold tracking-tight">Eduka</span>
          </a>
          <nav className="hidden md:flex items-center gap-8 text-sm text-[#0F172A]/70">
            <a href="#metodo" className="hover:text-[#0A192F] transition-colors">O Método</a>
            <a href="#recursos" className="hover:text-[#0A192F] transition-colors">Recursos</a>
            <a href="#como" className="hover:text-[#0A192F] transition-colors">Como funciona</a>
          </nav>
          <button
            onClick={loginWithGoogle}
            className="btn-primary inline-flex items-center gap-2 rounded-full bg-[#0A192F] px-5 py-2.5 text-sm font-semibold text-white"
            data-testid="header-login-btn"
          >
            Entrar
            <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="relative">
        <div className="absolute inset-0 bg-grid bg-grid-anim opacity-70 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-16 lg:pt-24 pb-24 grid lg:grid-cols-12 gap-10 lg:gap-16 items-center relative">
          {/* Left */}
          <div className="lg:col-span-7 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-1 text-xs uppercase tracking-[0.2em] font-bold text-[#0A192F]/70 mb-8">
              <Sparkles className="w-3.5 h-3.5 text-[#00E5FF]" strokeWidth={2} />
              Método Socrático · IA para estudantes
            </div>
            <h1 className="font-serif font-black tracking-tighter leading-[0.95] text-5xl sm:text-6xl lg:text-7xl">
              Pense mais,
              <br />
              <span className="relative inline-block">
                decore menos.
                <span className="absolute left-0 -bottom-1 h-1.5 w-full bg-[#00E5FF]" />
              </span>
            </h1>
            <p className="mt-8 text-lg sm:text-xl text-[#0F172A]/70 max-w-xl leading-relaxed">
              Eduka não te dá as respostas. Ele te ensina a chegar nelas.
              O tutor de IA que usa o método Socrático para transformar
              alunos em pensadores críticos.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                onClick={loginWithGoogle}
                className="btn-primary inline-flex items-center gap-3 rounded-full bg-[#0A192F] px-7 py-3.5 text-base font-semibold text-white"
                data-testid="hero-google-login-btn"
              >
                <GoogleGlyph />
                Entrar com Google
              </button>
              <a
                href="#metodo"
                className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-6 py-3.5 text-base font-semibold text-[#0A192F] hover:border-[#0A192F] transition-colors"
                data-testid="hero-learn-more-btn"
              >
                Conheça o método
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </a>
            </div>
            <div className="mt-10 flex items-center gap-6 text-sm text-[#0F172A]/60">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#00E5FF]" />
                Conectado ao seu fluxo N8N
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#0A192F]" />
                Login seguro com Google
              </div>
            </div>
          </div>

          {/* Right — Floating chat mockup */}
          <div className="lg:col-span-5 relative">
            <div className="relative animate-float-slow">
              <div className="absolute -inset-6 bg-[#00E5FF]/10 blur-3xl rounded-[40px]" />
              <div className="relative bg-white border border-black/10 rounded-2xl shadow-2xl shadow-[#0A192F]/10 p-6 overflow-hidden">
                <div className="flex items-center gap-2 pb-4 border-b border-black/5">
                  <div className="w-8 h-8 rounded-md bg-[#0A192F] flex items-center justify-center">
                    <GraduationCap className="w-4 h-4 text-[#00E5FF]" strokeWidth={1.75} />
                  </div>
                  <div>
                    <div className="font-serif font-bold text-sm">Eduka</div>
                    <div className="text-[10px] uppercase tracking-widest text-[#0F172A]/50">Tutor Socrático</div>
                  </div>
                </div>

                <div className="mt-5 flex justify-end">
                  <div className="max-w-[85%] bg-[#F1F5F9] rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm">
                    Qual a fórmula de Bhaskara?
                  </div>
                </div>

                <div className="mt-5 border-l-4 border-[#0A192F] pl-4">
                  <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#0A192F]/60 mb-1">Eduka pergunta</div>
                  <p className="text-sm leading-relaxed text-[#0F172A]">
                    Antes da fórmula — você lembra o que uma <em>equação de segundo grau</em> representa graficamente? O que ela desenha no plano cartesiano?
                  </p>
                </div>

                <div className="mt-5 flex justify-end">
                  <div className="max-w-[85%] bg-[#F1F5F9] rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm">
                    Uma parábola?
                  </div>
                </div>

                <div className="mt-5 border-l-4 border-[#00E5FF] pl-4">
                  <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#0A192F]/60 mb-1">Eduka continua</div>
                  <p className="text-sm leading-relaxed">
                    Exatamente. E o que as raízes dessa equação significam <strong>na parábola</strong>?
                  </p>
                  <div className="mt-3 flex items-center gap-1.5">
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                  </div>
                </div>
              </div>
            </div>

            {/* Floating badges */}
            <div className="hidden lg:flex absolute -left-6 top-10 items-center gap-2 bg-white border border-black/10 px-3 py-1.5 rounded-full shadow-md animate-float-slow" style={{ animationDelay: "0.6s" }}>
              <Lightbulb className="w-3.5 h-3.5 text-[#0A192F]" strokeWidth={1.75} />
              <span className="text-xs font-semibold">Pergunta → Pensa → Aprende</span>
            </div>
            <div className="hidden lg:flex absolute -right-4 bottom-16 items-center gap-2 bg-[#0A192F] text-white px-3 py-1.5 rounded-full shadow-md animate-float-slow" style={{ animationDelay: "1.2s" }}>
              <Compass className="w-3.5 h-3.5 text-[#00E5FF]" strokeWidth={1.75} />
              <span className="text-xs font-semibold">Guia, não decora</span>
            </div>
          </div>
        </div>
      </section>

      {/* Method */}
      <section id="metodo" className="border-t border-black/10 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-24">
          <div className="max-w-3xl">
            <div className="text-xs font-bold uppercase tracking-[0.25em] text-[#00E5FF]">O Método</div>
            <h2 className="mt-4 font-serif text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
              A resposta pronta esconde o aprendizado.
              <br />
              <span className="text-[#0A192F]/50">Nós devolvemos ele pra você.</span>
            </h2>
            <p className="mt-6 text-lg text-[#0F172A]/70 leading-relaxed">
              Eduka é inspirado no método Socrático: em vez de entregar a solução,
              faz perguntas guiadas até você mesmo enxergar o caminho.
              É a diferença entre memorizar e realmente entender.
            </p>
          </div>

          <div className="mt-16 grid md:grid-cols-3 gap-8" data-testid="method-grid">
            <MethodCard
              icon={<Brain className="w-6 h-6" strokeWidth={1.5} />}
              step="01"
              title="Pergunta que provoca"
              text="Ao invés de responder, Eduka lança a próxima pergunta certa — aquela que ativa seu raciocínio."
            />
            <MethodCard
              icon={<BookOpen className="w-6 h-6" strokeWidth={1.5} />}
              step="02"
              title="Conceito pelo caminho"
              text="Você redescobre os conceitos por conta própria, ancorados em exemplos concretos do seu dia a dia."
            />
            <MethodCard
              icon={<Lightbulb className="w-6 h-6" strokeWidth={1.5} />}
              step="03"
              title="Insight que fica"
              text="Quando a ficha cai, ela cai de verdade. É o aprendizado que resiste à prova, ao tempo e à vida real."
            />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="recursos" className="border-t border-black/10">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-24 grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <div className="text-xs font-bold uppercase tracking-[0.25em] text-[#00E5FF]">Recursos</div>
            <h2 className="mt-4 font-serif text-4xl sm:text-5xl font-bold tracking-tight">
              Feito para quem quer aprender de verdade.
            </h2>
            <p className="mt-6 text-lg text-[#0F172A]/70">
              Um estúdio de pensamento — não uma máquina de respostas.
            </p>
          </div>
          <div className="lg:col-span-8 grid sm:grid-cols-2 gap-6">
            <FeatureCard
              title="Diálogo Socrático"
              text="Cada resposta é uma pergunta melhor. Você conduz o raciocínio; Eduka guia o caminho."
            />
            <FeatureCard
              title="Adaptativo"
              text="Detecta lacunas, ajusta o nível e escolhe a próxima pergunta certa para você."
            />
            <FeatureCard
              title="Multi-disciplinar"
              text="Matemática, redação, história, ciências — o método funciona em qualquer matéria."
            />
            <FeatureCard
              title="Sempre disponível"
              text="Tutor 24/7 com paciência infinita. Sem julgamento, sem pressa, sem atalho."
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="como" className="border-t border-black/10 bg-[#0A192F] text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-10 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-24 relative">
          <div className="max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-[0.25em] text-[#00E5FF]">Como funciona</div>
            <h2 className="mt-4 font-serif text-4xl sm:text-5xl font-bold tracking-tight">
              Três passos até a próxima ideia sua.
            </h2>
          </div>
          <div className="mt-16 grid md:grid-cols-3 gap-8">
            <StepCard n="1" title="Entre com Google" text="Login seguro em um clique. Sem cadastro chato, sem senha para lembrar." />
            <StepCard n="2" title="Faça sua pergunta" text="Cole a questão, descreva o exercício ou traga a dúvida do jeito que ela apareceu." />
            <StepCard n="3" title="Pense junto" text="Eduka devolve a próxima pergunta certa. Você raciocina. E aprende de verdade." />
          </div>
          <div className="mt-16 flex justify-center">
            <button
              onClick={loginWithGoogle}
              className="btn-primary inline-flex items-center gap-3 rounded-full bg-[#00E5FF] px-8 py-4 text-base font-semibold text-[#0A192F]"
              data-testid="cta-google-login-btn"
            >
              <GoogleGlyph dark />
              Começar agora — é grátis
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-black/10 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#0A192F] flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-[#00E5FF]" strokeWidth={1.75} />
            </div>
            <span className="font-serif text-lg font-bold">Eduka</span>
          </div>
          <p className="text-sm text-[#0F172A]/60">© {new Date().getFullYear()} Eduka · O tutor que te ensina a pensar.</p>
        </div>
      </footer>
    </div>
  );
}

function MethodCard({ icon, step, title, text }) {
  return (
    <div className="group relative bg-[#FAFAFA] border border-black/10 p-8 rounded-md hover:border-[#0A192F] transition-colors">
      <div className="flex items-start justify-between">
        <div className="w-11 h-11 rounded-md bg-[#0A192F] text-[#00E5FF] flex items-center justify-center">
          {icon}
        </div>
        <span className="font-serif text-4xl italic text-[#0A192F]/15 group-hover:text-[#00E5FF] transition-colors">{step}</span>
      </div>
      <h3 className="mt-6 font-serif text-2xl font-bold">{title}</h3>
      <p className="mt-3 text-[#0F172A]/70 leading-relaxed">{text}</p>
    </div>
  );
}

function FeatureCard({ title, text }) {
  return (
    <div className="border border-black/10 bg-white p-6 rounded-md hover:-translate-y-1 transition-transform" style={{ transitionProperty: "transform, border-color" }}>
      <div className="flex items-center gap-2 text-[#00E5FF]">
        <MessageSquareText className="w-4 h-4" strokeWidth={1.75} />
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0A192F]/60">Recurso</span>
      </div>
      <h3 className="mt-4 font-serif text-xl font-bold">{title}</h3>
      <p className="mt-2 text-[#0F172A]/70">{text}</p>
    </div>
  );
}

function StepCard({ n, title, text }) {
  return (
    <div className="relative border-l-4 border-[#00E5FF] pl-6">
      <div className="font-serif text-5xl font-black text-[#00E5FF]">{n}</div>
      <h3 className="mt-3 font-serif text-2xl font-bold">{title}</h3>
      <p className="mt-2 text-white/70 leading-relaxed">{text}</p>
    </div>
  );
}

function GoogleGlyph({ dark = false }) {
  const bg = dark ? "#0A192F" : "white";
  return (
    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full" style={{ background: bg }}>
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5">
        <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.24 1.4-1.68 4.1-5.4 4.1-3.24 0-5.9-2.7-5.9-6s2.66-6 5.9-6c1.86 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.7 14.6 2.7 12 2.7 6.9 2.7 2.7 6.9 2.7 12s4.2 9.3 9.3 9.3c5.4 0 8.9-3.8 8.9-9.1 0-.6-.06-1.1-.14-1.6H12z"/>
      </svg>
    </span>
  );
}
