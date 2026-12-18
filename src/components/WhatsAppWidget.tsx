"use client";

import React, { useState } from "react";
import { MessageCircle, X, Send, CheckCheck } from "lucide-react";
import { VILLA_CONFIG } from "@/lib/villa-config";

const QUICK_MESSAGES = [
  "Bonjour, je souhaite connaître vos disponibilités pour la Villa Layel.",
  "Bonjour, quel serait le tarif pour un séjour de 7 nuits à Chebabia ?",
  "Bonjour, j'ai une question sur la Villa Layel à Djerba.",
];

export function buildWhatsAppUrl(text: string): string {
  const customLink = VILLA_CONFIG.contact.whatsappLink?.trim();
  if (customLink) {
    const sep = customLink.includes("?") ? "&" : "?";
    return `${customLink}${sep}text=${encodeURIComponent(text)}`;
  }
  const num = (VILLA_CONFIG.contact.whatsapp || "").replace(/[^\d]/g, "");
  if (num) {
    return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
  }
  return `mailto:${VILLA_CONFIG.contact.email}?subject=${encodeURIComponent("Demande Villa Layel — Djerba")}&body=${encodeURIComponent(text)}`;
}

export function WhatsAppWidget() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");

  const handleOpenChat = (msg: string) => {
    const finalMsg = msg.trim() || QUICK_MESSAGES[0];
    window.open(buildWhatsAppUrl(finalMsg), "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fixed bottom-5 left-5 z-40">
      {open ? (
        <div className="w-80 sm:w-88 bg-white rounded-3xl shadow-2xl border border-[#DFD2BA] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* WhatsApp Header */}
          <div className="bg-[#075E54] text-white px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#25D366] flex items-center justify-center text-white shadow-inner">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-sm leading-tight">Villa Layel — WhatsApp</p>
                <p className="text-[11px] text-white/80 flex items-center gap-1 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-[#25D366]" />
                  Réponse rapide • Chebabia, Djerba
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              aria-label="Fermer WhatsApp"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Chat Bubble Body */}
          <div className="bg-[#ECE5DD] p-4 space-y-3">
            <div className="bg-white rounded-2xl rounded-tl-sm p-3.5 text-xs text-[#1A1917] shadow-xs space-y-1">
              <p className="leading-relaxed">
                Bonjour ! 👋 Une question sur la <strong>Villa Layel</strong> (disponibilités, arrivée à Djerba,
                équipement) ? Écrivez-nous directement sur WhatsApp.
              </p>
              <span className="flex items-center justify-end gap-1 text-[10px] text-[#7D7467]">
                Maintenant <CheckCheck className="w-3 h-3 text-[#34B7F1]" />
              </span>
            </div>

            <div className="space-y-1.5">
              {QUICK_MESSAGES.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleOpenChat(q)}
                  className="w-full text-left text-[11px] px-3 py-2 rounded-xl bg-white/95 hover:bg-white border border-[#D8D0C5] text-[#075E54] font-medium transition-colors cursor-pointer"
                >
                  💬 {q}
                </button>
              ))}
            </div>
          </div>

          {/* Custom message input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleOpenChat(draft);
            }}
            className="p-3 bg-white border-t border-[#EAE1D0] flex gap-2"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Écrire votre message..."
              className="flex-1 px-3.5 py-2 rounded-full bg-[#FAF7F2] border border-[#DED2BC] text-xs focus:outline-none focus:border-[#075E54]"
            />
            <button
              type="submit"
              className="w-9 h-9 rounded-full bg-[#25D366] hover:bg-[#1FB859] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              aria-label="Envoyer sur WhatsApp"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#25D366] hover:bg-[#1FB859] text-white shadow-xl border border-white/25 text-xs font-semibold transition-transform hover:scale-105 cursor-pointer"
          aria-label="Discuter sur WhatsApp"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="hidden sm:inline">WhatsApp</span>
        </button>
      )}
    </div>
  );
}
