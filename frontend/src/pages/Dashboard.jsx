import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { http } from "@/lib/api";
import { toast } from "sonner";
import { GraduationCap, Send, LogOut, Sparkles, User as UserIcon, BookOpen } from "lucide-react";

function getOrCreateSessionId() {
  let id = localStorage.getItem("eduka_session_id");
  if (!id) {
    id = (crypto && crypto.randomUUID) ? crypto.randomUUID() : `sess_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    localStorage.setItem("eduka_session_id", id);
  }
  return id;
}

export default function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(location.state?.user || null);
  const [checking, setChecking] = useState(!location.state?.user);
  const greeting = (u) => `Olá ${u?.name?.split(" ")[0] || "aluno"}, como posso te ajudar hoje?`;
  const [messages, setMessages] = useState(() => [
    { role: "ai", text: greeting(location.state?.user) },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const sessionId = useMemo(() => getOrCreateSessionId(), []);

  useEffect(() => {
    if (user) return;
    (async () => {
      try {
        const { data } = await http.get("/auth/me");
        setUser(data);
        setMessages((m) => (m.length === 1 && m[0].role === "ai" ? [{ role: "ai", text: greeting(data) }] : m));
      } catch {
        navigate("/", { replace: true });
      } finally {
        setChecking(false);
      }
    })();
  }, [user, navigate]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const send = async () => {
    const text = input.trim();
    if (!text || sending) return;
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setSending(true);
    try {
      const { data } = await http.post("/chat/send", { message: text, sessionId });
      setMessages((m) => [...m, { role: "ai", text: data.reply }]);
    } catch (e) {
      const status = e?.response?.status;
      const msg =
        e?.response?.data?.detail ||
        (status === 502 || status === 504
          ? "O tutor está fora do ar no momento. Verifique o fluxo N8N e tente novamente."
          : "Não consegui falar com o Eduka agora. Tenta de novo.");
      toast.error(msg);
      setMessages((m) => [
        ...m,
        { role: "ai", text: "Tive um problema para pensar sobre isso agora. Você pode reformular ou tentar novamente?", error: true },
      ]);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const onKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const logout = async () => {
    try {
      await http.post("/auth/logout");
    } catch {}
    localStorage.removeItem("eduka_session_id");
    navigate("/", { replace: true });
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-[#0A192F] border-t-[#00E5FF] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#FAFAFA] text-[#0A192F]" data-testid="dashboard-page">
      {/* Top bar */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-white/85 border-b border-black/10">
        <div className="max-w-5xl mx-auto flex items-center justify-between px-5 lg:px-8 py-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-md bg-[#0A192F] flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-[#00E5FF]" strokeWidth={1.75} />
            </div>
            <div>
              <div className="font-serif text-xl font-bold leading-none">Eduka</div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-[#0F172A]/50">Tutor Socrático</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-sm text-[#0F172A]/70" data-testid="user-info">
              {user?.picture ? (
                <img src={user.picture} alt="" className="w-7 h-7 rounded-full border border-black/10" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-[#0A192F] flex items-center justify-center text-white">
                  <UserIcon className="w-3.5 h-3.5" strokeWidth={1.75} />
                </div>
              )}
              <span className="font-medium">{user?.name}</span>
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-2 text-sm font-medium hover:border-[#0A192F] transition-colors"
              data-testid="logout-btn"
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Messages */}
      <main
        ref={scrollRef}
        className="flex-1 overflow-y-auto chat-scroll"
        data-testid="chat-scroll"
      >
        <div className="max-w-3xl mx-auto px-5 lg:px-6 py-10 space-y-8">
          <IntroBanner name={user?.name?.split(" ")[0]} />
          {messages.map((m, i) => (
            <MessageBubble key={i} role={m.role} text={m.text} error={m.error} />
          ))}
          {sending && <TypingIndicator />}
        </div>
      </main>

      {/* Composer */}
      <footer className="sticky bottom-0 z-30 bg-gradient-to-t from-[#FAFAFA] via-[#FAFAFA] to-transparent pt-6 pb-6">
        <div className="max-w-3xl mx-auto px-5 lg:px-6">
          <div className="flex items-end gap-2 bg-white border border-black/10 rounded-2xl p-2 shadow-sm focus-within:border-[#0A192F] transition-colors">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
              rows={1}
              placeholder="Faça uma pergunta ao Eduka…"
              className="flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] outline-none placeholder:text-[#0F172A]/40 max-h-40"
              data-testid="chat-input"
            />
            <button
              onClick={send}
              disabled={!input.trim() || sending}
              className="btn-primary shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#0A192F] text-white disabled:opacity-40 disabled:cursor-not-allowed"
              data-testid="send-message-btn"
              aria-label="Enviar"
            >
              <Send className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>
          <p className="mt-2 text-center text-[11px] text-[#0F172A]/50">
            Eduka faz perguntas para você pensar. Nem sempre entrega a resposta pronta — esse é o método.
          </p>
        </div>
      </footer>
    </div>
  );
}

function IntroBanner({ name }) {
  return (
    <div className="border border-black/10 bg-white rounded-md p-6 relative overflow-hidden animate-fade-up" data-testid="intro-banner">
      <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-[#00E5FF]/15 blur-2xl" />
      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] font-bold text-[#0A192F]/60">
        <Sparkles className="w-3.5 h-3.5 text-[#00E5FF]" strokeWidth={2} />
        Bem-vindo{name ? `, ${name}` : ""}
      </div>
      <h2 className="mt-3 font-serif text-2xl sm:text-3xl font-bold tracking-tight">
        Vamos pensar juntos.
      </h2>
      <p className="mt-2 text-[#0F172A]/70 leading-relaxed">
        Traga sua dúvida. Eu não vou apenas te dar a resposta — vou te fazer as perguntas certas até você chegar nela.
      </p>
    </div>
  );
}

function MessageBubble({ role, text, error }) {
  if (role === "user") {
    return (
      <div className="flex justify-end animate-fade-up" data-testid="user-message">
        <div className="max-w-[85%] bg-white border border-black/10 rounded-2xl rounded-tr-sm px-4 py-3 text-[15px] leading-relaxed shadow-sm">
          {text}
        </div>
      </div>
    );
  }
  return (
    <div
      className={`border-l-4 pl-5 pr-1 animate-fade-up ${error ? "border-red-400" : "border-[#0A192F]"}`}
      data-testid="ai-message"
    >
      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] font-bold text-[#0A192F]/60 mb-1.5">
        <BookOpen className="w-3.5 h-3.5" strokeWidth={2} />
        Eduka
      </div>
      <div className="text-[15px] leading-relaxed whitespace-pre-wrap text-[#0F172A]">{text}</div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="border-l-4 border-[#00E5FF] pl-5 animate-fade-up" data-testid="typing-indicator">
      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] font-bold text-[#0A192F]/60 mb-1.5">
        <BookOpen className="w-3.5 h-3.5" strokeWidth={2} />
        Eduka está pensando
      </div>
      <div className="flex items-center gap-1.5 py-1">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </div>
  );
}
