"use client";

import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Loader2, Compass, ConciergeBell, User, MessageSquare, X } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export function GeminiConcierge() {
  const { t, locale } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Bonjour et bienvenue à la **Villa Layel** ! Je suis votre concierge dédié à Djerba. Posez-moi vos questions sur la villa (Chebabia, nos 3 chambres, piscine privée, barbecue, paiement sur place) ou demandez une idée de programme sur mesure pour votre séjour.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [floatingOpen, setFloatingOpen] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: "user", text: clean }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/google/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          locale,
          history: nextMessages.slice(-6),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", text: data.reply || "Je reste à votre disposition !" }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Une petite erreur réseau est survenue. Réessayez dans un instant !" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const renderFormattedText = (text: string) => {
    return text.split("\n").map((line, i) => {
      // Bold **text** rendering cleanly
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <p key={i} className={line.trim() === "" ? "h-2" : "leading-relaxed"}>
          {parts.map((part, j) =>
            part.startsWith("**") && part.endsWith("**") ? (
              <strong key={j} className="font-semibold">
                {part.slice(2, -2)}
              </strong>
            ) : (
              <span key={j}>{part}</span>
            )
          )}
        </p>
      );
    });
  };

  return (
    <>
      <section id="concierge" className="py-20 sm:py-28 bg-[#FAF7F2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[2rem] bg-gradient-to-br from-[#0F2A32] via-[#0E4D5C] to-[#133842] text-white p-6 sm:p-10 lg:p-12 shadow-2xl overflow-hidden relative">
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#E8A54B]/20 blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Intro & Prompt Chips */}
              <div className="lg:col-span-5 space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 border border-white/20 text-xs font-semibold text-[#F2C98A]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.concierge.badge}</span>
                </div>
                <h2 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight">{t.concierge.title}</h2>
                <p className="text-sm sm:text-base text-white/80 leading-relaxed">{t.concierge.subtitle}</p>

                <div className="pt-2 space-y-2.5">
                  <p className="text-xs uppercase tracking-widest text-[#F2C98A] font-semibold flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5" />
                    <span>Suggestions instantanées</span>
                  </p>
                  <div className="flex flex-col gap-2">
                    {t.concierge.prompts.map((prompt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => sendMessage(prompt)}
                        className="text-left text-xs sm:text-sm px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 transition-all cursor-pointer text-white/95"
                      >
                        ✨ {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Chat Interface */}
              <div className="lg:col-span-7 bg-[#FAF7F2] text-[#1A1917] rounded-3xl shadow-xl border border-white/20 flex flex-col h-[480px] overflow-hidden">
                {/* Chat Topbar */}
                <div className="px-5 py-3.5 bg-white border-b border-[#EAE1D0] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#0E4D5C] text-[#F2C98A] flex items-center justify-center">
                      <ConciergeBell className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="block text-sm font-bold text-[#1A1917]">Conciergerie Layel</span>
                      <span className="block text-[11px] text-[#7D7467]">
                        Conseils séjour & visites à Djerba
                      </span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    En ligne
                  </span>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {messages.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      {msg.role === "assistant" && (
                        <div className="w-7 h-7 rounded-full bg-[#0E4D5C] text-white flex items-center justify-center shrink-0 mt-0.5">
                          <Sparkles className="w-3.5 h-3.5" />
                        </div>
                      )}
                      <div
                        className={`max-w-[84%] rounded-2xl px-4 py-3 text-xs sm:text-sm space-y-1 ${
                          msg.role === "user"
                            ? "bg-[#0E4D5C] text-white rounded-br-sm"
                            : "bg-white border border-[#EAE1D0] text-[#2A2622] rounded-bl-sm shadow-xs"
                        }`}
                      >
                        {renderFormattedText(msg.text)}
                      </div>
                      {msg.role === "user" && (
                        <div className="w-7 h-7 rounded-full bg-[#C46D46] text-white flex items-center justify-center shrink-0 mt-0.5">
                          <User className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                  ))}
                  {loading && (
                    <div className="flex items-center gap-2 text-xs text-[#7D7467]">
                      <Loader2 className="w-4 h-4 animate-spin text-[#0E4D5C]" />
                      <span>Votre concierge prépare sa réponse...</span>
                    </div>
                  )}
                  <div ref={endRef} />
                </div>

                {/* Input bar */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendMessage(input);
                  }}
                  className="p-3 bg-white border-t border-[#EAE1D0] flex gap-2"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={t.concierge.placeholder}
                    className="flex-1 px-4 py-2.5 rounded-full bg-[#FAF7F2] border border-[#E2D6C0] text-xs sm:text-sm focus:outline-none focus:border-[#0E4D5C]"
                  />
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="px-5 py-2.5 rounded-full bg-[#0E4D5C] hover:bg-[#0B3B47] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{t.concierge.send}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Subtle Floating Concierge Launcher */}
      <div className="fixed bottom-5 right-5 z-40">
        {floatingOpen ? (
          <div className="bg-white rounded-3xl shadow-2xl border border-[#DFD2BA] w-80 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0E4D5C] flex items-center gap-1.5">
                <ConciergeBell className="w-4 h-4 text-[#C46D46]" />
                Conciergerie Layel
              </span>
              <button
                onClick={() => setFloatingOpen(false)}
                className="p-1 text-[#8A7F70] hover:text-[#1A1917] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#5C554B]">
              Besoin d&apos;aide pour organiser votre séjour à la Villa Layel (Chebabia, Djerba) ?
            </p>
            <a
              href="#concierge"
              onClick={() => setFloatingOpen(false)}
              className="block w-full text-center py-2.5 rounded-full bg-[#0E4D5C] text-white text-xs font-semibold hover:bg-[#0B3B47]"
            >
              Poser une question
            </a>
          </div>
        ) : (
          <button
            onClick={() => setFloatingOpen(true)}
            className="flex items-center gap-2 px-4 py-3 rounded-full bg-[#0E4D5C] hover:bg-[#0B3B47] text-white shadow-xl border border-white/20 text-xs font-semibold transition-transform hover:scale-105 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-[#F2C98A]" />
            <span className="hidden sm:inline">Conciergerie</span>
          </button>
        )}
      </div>
    </>
  );
}
