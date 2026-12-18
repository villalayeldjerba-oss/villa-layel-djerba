"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Sun, Menu, X, Globe, ShieldCheck, Calendar } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { Locale, LOCALE_META } from "@/lib/i18n";

interface NavbarProps {
  temperatureC?: number;
}

export function Navbar({ temperatureC }: NavbarProps) {
  const { locale, setLocale, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [
    { href: "#villa", label: t.nav.villa },
    { href: "#galerie", label: t.nav.gallery },
    { href: "#explorer", label: t.nav.explore },
    { href: "#calendrier", label: t.nav.calendar },
    { href: "#concierge", label: t.nav.concierge },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[#FAF7F2]/92 backdrop-blur-xl shadow-sm border-b border-[#E7DEC8]/70 py-3"
          : "bg-gradient-to-b from-black/55 via-black/25 to-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand */}
        <a href="#top" className="flex items-center gap-3 group">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center border transition-colors ${
              scrolled
                ? "bg-[#0E4D5C] text-[#FAF7F2] border-[#0E4D5C]"
                : "bg-white/15 backdrop-blur-md text-white border-white/35"
            }`}
          >
            <span className="font-serif text-xl font-semibold tracking-tight">L</span>
          </div>
          <div className="leading-tight">
            <span
              className={`block font-serif text-2xl font-semibold tracking-wide transition-colors ${
                scrolled ? "text-[#1A1917]" : "text-white"
              }`}
            >
              Villa Layel
            </span>
            <span
              className={`block text-[10px] uppercase tracking-[0.22em] font-medium ${
                scrolled ? "text-[#B8935A]" : "text-white/80"
              }`}
            >
              Chebabia • Djerba
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`text-sm font-medium transition-colors hover:text-[#C46D46] ${
                scrolled ? "text-[#1A1917]/85" : "text-white/95"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="hidden md:flex items-center gap-3">
          {typeof temperatureC === "number" && (
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${
                scrolled
                  ? "bg-[#F2EBE0] text-[#0E4D5C] border-[#E5D9C3]"
                  : "bg-white/15 backdrop-blur-md text-white border-white/25"
              }`}
              title="Météo en direct à Djerba"
            >
              <Sun className="w-3.5 h-3.5 text-[#E8A54B]" />
              <span>Djerba {temperatureC}°C</span>
            </div>
          )}

          {/* Language selector */}
          <div className="relative">
            <button
              onClick={() => setLangOpen((o) => !o)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                scrolled
                  ? "border-[#E5D9C3] text-[#1A1917] hover:bg-[#F2EBE0]"
                  : "border-white/30 text-white hover:bg-white/15"
              }`}
              aria-label="Choisir la langue"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{LOCALE_META[locale].label}</span>
            </button>

            {langOpen && (
              <div className="absolute right-0 mt-2 w-36 bg-white rounded-2xl shadow-xl border border-[#E7DEC8] py-1.5 overflow-hidden z-50">
                {(Object.keys(LOCALE_META) as Locale[]).map((code) => (
                  <button
                    key={code}
                    onClick={() => {
                      setLocale(code);
                      setLangOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between hover:bg-[#FAF7F2] transition-colors cursor-pointer ${
                      locale === code ? "font-bold text-[#0E4D5C] bg-[#FAF7F2]" : "text-[#1A1917]"
                    }`}
                  >
                    <span>
                      {LOCALE_META[code].flag} {LOCALE_META[code].label}
                    </span>
                    {locale === code && <span className="w-1.5 h-1.5 rounded-full bg-[#0E4D5C]" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/admin"
            className={`p-2 rounded-full border transition-colors ${
              scrolled
                ? "border-[#E5D9C3] text-[#1A1917]/70 hover:text-[#0E4D5C] hover:bg-[#F2EBE0]"
                : "border-white/30 text-white/85 hover:bg-white/15"
            }`}
            title={t.nav.ownerSpace}
          >
            <ShieldCheck className="w-4 h-4" />
          </Link>

          <a
            href="#calendrier"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold tracking-wide bg-[#0E4D5C] hover:bg-[#0B3B47] text-white shadow-md hover:shadow-lg transition-all"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>{t.nav.bookNow}</span>
          </a>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen((o) => !o)}
          className={`lg:hidden p-2 rounded-full ${scrolled ? "text-[#1A1917]" : "text-white"}`}
          aria-label="Menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#FAF7F2] border-t border-[#E7DEC8] px-6 py-5 space-y-4 shadow-xl">
          <div className="flex flex-col space-y-3">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="text-base font-medium text-[#1A1917] hover:text-[#0E4D5C]"
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-3 border-t border-[#E7DEC8]">
            {(Object.keys(LOCALE_META) as Locale[]).map((code) => (
              <button
                key={code}
                onClick={() => setLocale(code)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                  locale === code
                    ? "bg-[#0E4D5C] text-white border-[#0E4D5C]"
                    : "bg-white text-[#1A1917] border-[#E7DEC8]"
                }`}
              >
                {LOCALE_META[code].flag} {LOCALE_META[code].label}
              </button>
            ))}
          </div>
          <div className="flex gap-3 pt-2">
            <a
              href="#calendrier"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center py-3 rounded-full bg-[#0E4D5C] text-white text-sm font-semibold"
            >
              {t.nav.bookNow}
            </a>
            <Link
              href="/admin"
              className="px-4 py-3 rounded-full border border-[#0E4D5C] text-[#0E4D5C] text-sm font-semibold"
            >
              Admin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
