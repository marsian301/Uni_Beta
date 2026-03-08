"use client";

import { useState, useRef, useEffect, useCallback, FormEvent } from "react";

const FONT_NAME = "Sora";

// ── Types ─────────────────────────────────────────────────────
type Message = { role: "user" | "assistant"; content: string };

// ── i18n ──────────────────────────────────────────────────────
const i18n = {
  en: {
    welcome: "Hello! I'm Diyor",
    subtitle:
      "I help students find the perfect university for them abroad. Ask me anything about rankings, scholarships, grades, costs or visa requirements!",
    newChat: "New chat",
    recent: "Recent",
    settings: "Settings",
    upgrade: "Upgrade to Pro",
    darkMode: "Dark mode",
    lightMode: "Light mode",
    placeholder: "Ask Diyor anything about studying abroad...",
    conversations: [
      { id: 1, title: "IELTS requirements for Manchester" },
      { id: 2, title: "Warwick vs Leeds for engineering" },
      { id: 3, title: "Scholarships in Germany" },
      { id: 4, title: "Visa process for Netherlands" },
    ],
    suggestions: [
      "What IELTS score do I need for Leeds?",
      "Compare scholarships at Warwick vs Manchester",
      "Cheapest engineering programs in Germany",
      "How do I get a UK student visa?",
    ],
  },
  ru: {
    welcome: "Привет! Я Диёр",
    subtitle:
      "Я помогаю студентам найти идеальный университет за рубежом. Спрашивайте о рейтингах, стипендиях, оценках, стоимости или визовых требованиях!",
    newChat: "Новый чат",
    recent: "Недавние",
    settings: "Настройки",
    upgrade: "Перейти на Pro",
    darkMode: "Тёмная тема",
    lightMode: "Светлая тема",
    placeholder: "Спросите Диёра о поступлении за рубеж...",
    conversations: [
      { id: 1, title: "Требования IELTS для Манчестера" },
      { id: 2, title: "Уорик или Лидс для инженерии" },
      { id: 3, title: "Стипендии в Германии" },
      { id: 4, title: "Виза в Нидерланды" },
    ],
    suggestions: [
      "Какой балл IELTS нужен для Лидса?",
      "Сравни стипендии в Уорике и Манчестере",
      "Самые доступные инженерные программы в Германии",
      "Как получить студенческую визу в Великобританию?",
    ],
  },
};

// ── Color tokens ──────────────────────────────────────────────
const t = (dark: boolean) => ({
  bg: dark ? "#1A1A18" : "#FAFAF5",
  sidebarBg: dark ? "#222220" : "#F5F4EF",
  sidebarBorder: dark ? "#333330" : "#E8E8DC",
  text: dark ? "#E8E8E0" : "#1A1A1A",
  textMuted: dark ? "#8A8A80" : "#6B6B60",
  textSoft: dark ? "#A0A098" : "#5A5A50",
  textSubtle: dark ? "#6A6A62" : "#A0A094",
  cardBg: dark ? "#252524" : "#FFFFFF",
  cardBorder: dark ? "#333330" : "#EDEDEA",
  infoBg: dark ? "#2A2A26" : "#F5F5ED",
  infoBorder: dark ? "#3A3A35" : "#E8E8DC",
  userBubble: dark ? "#2E2D28" : "#F0EDE6",
  inputBg: dark ? "#252524" : "#FFFFFF",
  inputBorder: dark ? "#3A3A35" : "#E0E0D8",
  chipBg: dark ? "#252524" : "#FFFFFF",
  chipBorder: dark ? "#3A3A35" : "#E8E8DC",
  chipText: dark ? "#C8C8C0" : "#3A3A35",
  chipHoverBg: dark ? "#2A3A38" : "#F0FAF8",
  hoverBg: dark ? "#2A2A28" : "#EDEDEA",
  overlay: dark ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.2)",
  btnBorder: dark ? "#444440" : "#D8D8CC",
});

type Colors = ReturnType<typeof t>;
type Lang = typeof i18n.en;

// ── Markdown helper ───────────────────────────────────────────
function renderMarkdown(text: string) {
  const paragraphs = text.split(/\n\n/);
  return paragraphs.map((paragraph, i) => {
    const withBold = paragraph.split(/\*\*(.*?)\*\*/g).map((segment, j) =>
      j % 2 === 1 ? <strong key={j}>{segment}</strong> : segment
    );
    const withBreaks: React.ReactNode[] = [];
    withBold.forEach((node, j) => {
      if (typeof node === "string") {
        const lines = node.split("\n");
        lines.forEach((line, k) => {
          if (k > 0) withBreaks.push(<br key={`br-${j}-${k}`} />);
          withBreaks.push(line);
        });
      } else {
        withBreaks.push(node);
      }
    });
    return (
      <p key={i} className={i > 0 ? "mt-2" : ""}>
        {withBreaks}
      </p>
    );
  });
}

// ── Icons ─────────────────────────────────────────────────────
function SunIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <circle cx="12" cy="12" r="5" />
      <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10A15.3 15.3 0 0 1 12 2z" />
    </svg>
  );
}

// ── Toggle buttons ────────────────────────────────────────────
function DarkModeToggle({ dark, onToggle, c, L }: { dark: boolean; onToggle: () => void; c: Colors; L: Lang }) {
  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer"
      style={{ color: c.textSoft }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = c.hoverBg)}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
      <span className="hidden md:inline">{dark ? L.lightMode : L.darkMode}</span>
    </button>
  );
}

function LangToggle({ lang, onToggle, c }: { lang: string; onToggle: () => void; c: Colors }) {
  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer"
      style={{ color: c.textSoft }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = c.hoverBg)}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
    >
      <GlobeIcon />
      <span className="hidden md:inline">{lang === "en" ? "Русский" : "English"}</span>
    </button>
  );
}

// ── Sub-components ────────────────────────────────────────────
function DiyorAvatar() {
  return (
    <div className="w-8 h-8 rounded-full bg-[#2A9D8F] flex items-center justify-center shrink-0">
      <span className="text-white text-sm font-semibold">D</span>
    </div>
  );
}

function TypingIndicator({ c }: { c: Colors }) {
  return (
    <div className="flex gap-3 items-start">
      <DiyorAvatar />
      <div
        className="px-5 py-4 rounded-2xl rounded-bl-md shadow-sm"
        style={{
          backgroundColor: c.cardBg,
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: c.cardBorder,
        }}
      >
        <div className="flex gap-1.5 items-center py-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-2 h-2 rounded-full animate-bounce"
              style={{
                backgroundColor: c.textMuted,
                animationDelay: `${i * 0.15}s`,
                animationDuration: "0.6s",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function WelcomeState({
  c,
  L,
  onSuggestionClick,
}: {
  c: Colors;
  L: Lang;
  onSuggestionClick: (text: string) => void;
}) {
  return (
    <div className="flex-1 flex items-center justify-center px-4">
      <div className="max-w-lg w-full text-center">
        <h1 className="text-4xl md:text-5xl font-semibold mb-4 tracking-tight" style={{ color: c.text }}>
          {L.welcome}
        </h1>
        <p className="text-lg leading-relaxed mb-10 max-w-md mx-auto" style={{ color: c.textMuted }}>
          {L.subtitle}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
          {L.suggestions.map((s) => (
            <button
              key={s}
              onClick={() => onSuggestionClick(s)}
              className="text-left text-sm px-4 py-3 rounded-xl transition-colors cursor-pointer"
              style={{
                backgroundColor: c.chipBg,
                borderWidth: 1,
                borderStyle: "solid",
                borderColor: c.chipBorder,
                color: c.chipText,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#2A9D8F";
                e.currentTarget.style.backgroundColor = c.chipHoverBg;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = c.chipBorder;
                e.currentTarget.style.backgroundColor = c.chipBg;
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChatMessages({
  messages,
  isStreaming,
  c,
}: {
  messages: Message[];
  isStreaming: boolean;
  c: Colors;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-8 py-8">
      <div className="max-w-2xl mx-auto flex flex-col gap-5">
        {messages.map((msg, i) =>
          msg.role === "user" ? (
            <div key={i} className="flex justify-end">
              <div
                className="px-5 py-4 rounded-2xl rounded-br-md max-w-md text-base leading-relaxed"
                style={{ backgroundColor: c.userBubble, color: c.text }}
              >
                {msg.content}
              </div>
            </div>
          ) : (
            <div key={i} className="flex gap-3 items-start">
              <DiyorAvatar />
              <div
                className="px-5 py-4 rounded-2xl rounded-bl-md max-w-lg shadow-sm"
                style={{
                  backgroundColor: c.cardBg,
                  borderWidth: 1,
                  borderStyle: "solid",
                  borderColor: c.cardBorder,
                }}
              >
                <div className="text-base leading-relaxed" style={{ color: c.text }}>
                  {renderMarkdown(msg.content)}
                </div>
              </div>
            </div>
          )
        )}
        {isStreaming && <TypingIndicator c={c} />}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

function ChatInput({
  c,
  L,
  onSend,
  disabled,
}: {
  c: Colors;
  L: Lang;
  onSend: (text: string) => void;
  disabled: boolean;
}) {
  const [input, setInput] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setInput("");
  };

  return (
    <div className="px-4 md:px-8 py-4" style={{ borderTop: `1px solid ${c.cardBorder}`, backgroundColor: c.bg }}>
      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto flex items-center gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={L.placeholder}
          disabled={disabled}
          className="flex-1 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-1 focus:ring-[#2A9D8F] transition-colors disabled:opacity-50"
          style={{
            backgroundColor: c.inputBg,
            borderWidth: 1,
            borderStyle: "solid",
            borderColor: c.inputBorder,
            color: c.text,
          }}
        />
        <button
          type="submit"
          disabled={disabled || !input.trim()}
          className="bg-[#2A9D8F] hover:bg-[#238478] text-white p-3 rounded-xl transition-colors cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5"
          >
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </form>
    </div>
  );
}

function Sidebar({
  activeChat,
  onSelectChat,
  onNewChat,
  open,
  onClose,
  dark,
  onToggleDark,
  lang,
  onToggleLang,
  c,
  L,
}: {
  activeChat: number | null;
  onSelectChat: (id: number) => void;
  onNewChat: () => void;
  open: boolean;
  onClose: () => void;
  dark: boolean;
  onToggleDark: () => void;
  lang: string;
  onToggleLang: () => void;
  c: Colors;
  L: Lang;
}) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 md:hidden"
          style={{ backgroundColor: c.overlay }}
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed md:static inset-y-0 left-0 z-40
          w-72 flex flex-col
          transform transition-transform duration-200 ease-in-out
          ${open ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
        `}
        style={{
          backgroundColor: c.sidebarBg,
          borderRight: `1px solid ${c.sidebarBorder}`,
        }}
      >
        <div className="px-5 pt-6 pb-2">
          <span className="text-2xl font-semibold tracking-tight" style={{ color: c.text }}>
            diyor
          </span>
        </div>

        <div className="px-4 py-3">
          <button
            onClick={onNewChat}
            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm transition-colors cursor-pointer"
            style={{
              borderWidth: 1,
              borderStyle: "solid",
              borderColor: c.btnBorder,
              color: c.chipText,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = c.hoverBg)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            {L.newChat}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-1">
          <p className="text-xs uppercase tracking-wider px-2 mb-2" style={{ color: c.textSubtle }}>
            {L.recent}
          </p>
          {L.conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => onSelectChat(conv.id)}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm mb-0.5 transition-colors cursor-pointer truncate"
              style={{
                backgroundColor: activeChat === conv.id ? c.hoverBg : "transparent",
                color: activeChat === conv.id ? c.text : c.textSoft,
                fontWeight: activeChat === conv.id ? 500 : 400,
              }}
              onMouseEnter={(e) => {
                if (activeChat !== conv.id) e.currentTarget.style.backgroundColor = c.hoverBg + "99";
              }}
              onMouseLeave={(e) => {
                if (activeChat !== conv.id) e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              {conv.title}
            </button>
          ))}
        </nav>

        <div className="px-4 py-4 flex flex-col gap-1" style={{ borderTop: `1px solid ${c.sidebarBorder}` }}>
          <LangToggle lang={lang} onToggle={onToggleLang} c={c} />
          <DarkModeToggle dark={dark} onToggle={onToggleDark} c={c} L={L} />
          <button
            className="text-left text-sm px-3 py-2 rounded-lg transition-colors cursor-pointer"
            style={{ color: c.textSoft }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = c.hoverBg;
              e.currentTarget.style.color = c.text;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.color = c.textSoft;
            }}
          >
            {L.settings}
          </button>
          <button
            className="text-left text-sm text-[#2A9D8F] px-3 py-2 rounded-lg transition-colors cursor-pointer font-medium"
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = c.chipHoverBg)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            {L.upgrade}
          </button>
        </div>
      </aside>
    </>
  );
}

// ── Main component ────────────────────────────────────────────
export default function Chat() {
  const [activeChat, setActiveChat] = useState<number | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [lang, setLang] = useState<"en" | "ru">("en");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const c = t(dark);
  const L = i18n[lang];

  const sendMessage = useCallback(
    async (text: string) => {
      const userMsg: Message = { role: "user", content: text };
      const updatedMessages = [...messages, userMsg];
      setMessages(updatedMessages);
      setIsLoading(true);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: updatedMessages }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(
            errData.error ||
              "Diyor is having trouble connecting right now. Please try again."
          );
        }

        const reader = res.body!.getReader();
        const decoder = new TextDecoder();
        let assistantContent = "";

        setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          assistantContent += decoder.decode(value, { stream: true });
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              role: "assistant",
              content: assistantContent,
            };
            return updated;
          });
        }
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Diyor is having trouble connecting right now. Please try again.";
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: message },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [messages]
  );

  const handleNewChat = () => {
    setActiveChat(null);
    setMessages([]);
    setSidebarOpen(false);
  };

  const showTyping =
    isLoading &&
    (messages.length === 0 || messages[messages.length - 1].role === "user");

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=${FONT_NAME}:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after {
          font-family: '${FONT_NAME}', sans-serif;
        }
        body {
          margin: 0;
          background: ${c.bg};
        }
        ::placeholder {
          color: ${dark ? "#6A6A62" : "#A0A094"};
        }
      `}</style>

      <div
        className="h-screen flex text-base animate-[fadeIn_0.4s_ease-out] transition-colors duration-200"
        style={{ backgroundColor: c.bg, color: c.text }}
      >
        <Sidebar
          activeChat={activeChat}
          onSelectChat={(id) => {
            setActiveChat(id);
            setSidebarOpen(false);
          }}
          onNewChat={handleNewChat}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          dark={dark}
          onToggleDark={() => setDark(!dark)}
          lang={lang}
          onToggleLang={() => setLang(lang === "en" ? "ru" : "en")}
          c={c}
          L={L}
        />

        <main className="flex-1 flex flex-col min-w-0">
          <div
            className="md:hidden flex items-center justify-between px-4 py-3"
            style={{ borderBottom: `1px solid ${c.cardBorder}` }}
          >
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 -ml-2 rounded-lg transition-colors cursor-pointer"
                style={{ color: c.chipText }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = c.hoverBg)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-5 h-5"
                >
                  <path d="M3 12h18M3 6h18M3 18h18" />
                </svg>
              </button>
              <span className="ml-3 text-lg font-semibold" style={{ color: c.text }}>
                diyor
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setLang(lang === "en" ? "ru" : "en")}
                className="px-2 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                style={{
                  color: c.textSoft,
                  border: `1px solid ${c.chipBorder}`,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = c.hoverBg)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
              >
                {lang === "en" ? "Rus" : "Eng"}
              </button>
              <button
                onClick={() => setDark(!dark)}
                className="p-2 -mr-2 rounded-lg transition-colors cursor-pointer"
                style={{ color: c.textSoft }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = c.hoverBg)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
              >
                {dark ? <SunIcon /> : <MoonIcon />}
              </button>
            </div>
          </div>

          {messages.length > 0 ? (
            <ChatMessages messages={messages} isStreaming={showTyping} c={c} />
          ) : (
            <WelcomeState c={c} L={L} onSuggestionClick={sendMessage} />
          )}

          <ChatInput c={c} L={L} onSend={sendMessage} disabled={isLoading} />
        </main>
      </div>
    </>
  );
}
