"use client";

import React from "react";
import { Sun, Wind, Waves, Sunset, Sparkles } from "lucide-react";
import type { EnvironmentData } from "@/lib/google-apis";
import { useLanguage } from "./LanguageProvider";

interface EnvironmentBannerProps {
  env: EnvironmentData | null;
}

export function EnvironmentBanner({ env }: EnvironmentBannerProps) {
  const { t } = useLanguage();
  if (!env) return null;

  return (
    <section className="py-14 bg-[#0E4D5C] text-white relative overflow-hidden">
      {/* Subtle decorative glow */}
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#E8A54B]/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#4CC9DC]/15 blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#F2C98A] mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.environment.eyebrow}</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold">{t.environment.title}</h2>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs text-white/90 self-start md:self-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Climat local • Chebabia, Djerba</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Weather + Sunshine */}
          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wider text-white/75">{t.environment.sunshine}</span>
              <Sun className="w-5 h-5 text-[#F2C98A]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-4xl font-bold">{env.temperatureC}°C</span>
              <span className="text-xs text-white/75">ressenti {env.feelsLikeC}°C</span>
            </div>
            <p className="text-xs text-[#F2C98A] mt-2 font-medium">
              {env.solar.annualSunshineHours.toLocaleString("fr-FR")} h de soleil / an • {env.solar.todaySunshineHours}h aujourd&apos;hui
            </p>
          </div>

          {/* Air Quality */}
          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wider text-white/75">{t.environment.airQuality}</span>
              <Wind className="w-5 h-5 text-emerald-300" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-4xl font-bold">{env.aqi.index}</span>
              <span className="text-xs text-emerald-300 font-semibold">/ 100</span>
            </div>
            <p className="text-xs text-white/85 mt-2">{env.aqi.category} • Vent {env.windKmh} km/h</p>
          </div>

          {/* Sea & UV */}
          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wider text-white/75">{t.environment.uvIndex}</span>
              <Waves className="w-5 h-5 text-[#7AD3E6]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-4xl font-bold">{env.seaTempC}°C</span>
              <span className="text-xs text-white/75">Mer Sidi Mahrez</span>
            </div>
            <p className="text-xs text-white/85 mt-2">
              Indice UV {env.solar.uvIndex} • Humidité {env.humidityPct}%
            </p>
          </div>

          {/* Golden Hour */}
          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wider text-white/75">{t.environment.goldenHour}</span>
              <Sunset className="w-5 h-5 text-[#F29F6D]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-4xl font-bold">{env.solar.goldenHour}</span>
              <span className="text-xs text-white/75">Coucher {env.solar.sunset}</span>
            </div>
            <p className="text-xs text-white/85 mt-2">Lumière idéale pour l&apos;apéritif au bord de la piscine</p>
          </div>
        </div>
      </div>
    </section>
  );
}
