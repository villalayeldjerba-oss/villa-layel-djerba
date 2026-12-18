"use client";

import React, { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, Cpu, CheckCircle2, Sparkles } from "lucide-react";

interface ApiStatusItem {
  id: string;
  name: string;
  purpose: string;
  status: "live" | "demo";
  envVar: string;
}

export function GoogleApisShowcase() {
  const [expanded, setExpanded] = useState(false);
  const [apis, setApis] = useState<ApiStatusItem[]>([]);
  const [liveCount, setLiveCount] = useState(0);

  useEffect(() => {
    fetch("/api/google/status")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.apis)) setApis(data.apis);
        if (typeof data.liveCount === "number") setLiveCount(data.liveCount);
      })
      .catch(() => {});
  }, []);

  if (apis.length === 0) return null;

  return (
    <section className="py-10 bg-[#EFE6D8] border-y border-[#E2D6C0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0E4D5C] text-[#F2C98A] flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#1A1917] flex items-center gap-2">
                <span>Propulsé par {apis.length} API Google intégrées</span>
                <span className="text-[11px] font-sans font-semibold px-2.5 py-0.5 rounded-full bg-white text-[#0E4D5C] border border-[#DDD0B8]">
                  {liveCount > 0 ? `${liveCount}/${apis.length} Live` : "Mode Démo Prêt-à-brancher"}
                </span>
              </h3>
              <p className="text-xs text-[#5C554B]">
                Maps JS • Places (New) • Routes • Street View • Air Quality • Solar & Weather • Gemini AI • Google Calendar • Firebase • Cloud Translation • reCAPTCHA v3 • GA4
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E4D5C] shrink-0">
            <span>{expanded ? "Masquer les détails" : "Voir le détail des API"}</span>
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {expanded && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {apis.map((api) => (
              <div
                key={api.id}
                className="p-4 rounded-2xl bg-white border border-[#E2D6C0] flex items-start justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#1A1917]">{api.name}</p>
                  <p className="text-xs text-[#645C52] mt-0.5">{api.purpose}</p>
                </div>
                <span
                  className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    api.status === "live"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {api.status === "live" ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" /> Live
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3" /> Démo
                    </>
                  )}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
