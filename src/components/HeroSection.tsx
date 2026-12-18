"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  BedDouble,
  Users,
  Waves,
  Calendar,
  Images,
  KeyRound,
  ChevronDown,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import type { GalleryPhoto } from "@/app/api/gallery/route";

interface HeroSectionProps {
  photos: GalleryPhoto[];
}

export function HeroSection({ photos }: HeroSectionProps) {
  const { t } = useLanguage();
  const [activeSlide, setActiveSlide] = useState(0);

  const heroCandidates = photos.filter((p) => p.isHero);
  const heroSlides = heroCandidates.length > 0 ? heroCandidates : photos.slice(0, 4);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const currentImg = heroSlides[activeSlide]?.src || "/images/villa/01-hero-facade-piscine.jpg";

  return (
    <section id="top" className="relative min-h-[94vh] flex items-end pb-14 pt-32 overflow-hidden bg-[#142024]">
      {/* Animated Crossfade Background */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentImg}
          initial={{ opacity: 0.25 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0.25 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={currentImg}
            alt="Villa Layel — Chebabia, Djerba"
            className="w-full h-full object-cover animate-kenburns"
          />
        </motion.div>
      </AnimatePresence>

      {/* Atmospheric luxury gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#101B1F]/90 via-[#101B1F]/35 to-[#101B1F]/40" />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-medium mb-6"
          >
            <MapPin className="w-3.5 h-3.5 text-[#E8A54B]" />
            <span>{t.hero.badge}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="font-serif text-5xl sm:text-7xl lg:text-8xl font-semibold text-white tracking-tight leading-[1.02] mb-5"
          >
            {t.hero.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-base sm:text-xl text-white/90 leading-relaxed max-w-2xl mb-8 font-light"
          >
            {t.hero.subtitle}
          </motion.p>

          {/* Primary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-wrap items-center gap-4 mb-9"
          >
            <a
              href="#calendrier"
              className="inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-[#C46D46] hover:bg-[#B05C36] text-white font-semibold text-sm sm:text-base shadow-xl shadow-black/25 transition-all hover:-translate-y-0.5"
            >
              <Calendar className="w-4 h-4" />
              <span>{t.hero.ctaBook}</span>
            </a>
            <a
              href="#galerie"
              className="inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/35 text-white font-semibold text-sm sm:text-base transition-all"
            >
              <Images className="w-4 h-4" />
              <span>{t.hero.ctaGallery}</span>
            </a>
          </motion.div>

          {/* On-site payment trust ribbon */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.45 }}
            className="inline-flex items-center gap-2.5 text-xs sm:text-sm text-[#F5DFC0] bg-black/30 backdrop-blur-md px-4 py-2 rounded-xl border border-white/15 mb-10"
          >
            <KeyRound className="w-4 h-4 text-[#E8A54B] shrink-0" />
            <span>{t.hero.zeroPrepay}</span>
          </motion.div>
        </div>

        {/* Bottom Glass Stats Strip + Slide Controls */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-6 border-t border-white/20"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6">
            <div className="flex items-center gap-2.5 text-white">
              <div className="w-9 h-9 rounded-full bg-white/12 flex items-center justify-center">
                <BedDouble className="w-4 h-4 text-[#E8A54B]" />
              </div>
              <span className="text-sm font-medium">{t.hero.statBedrooms}</span>
            </div>
            <div className="flex items-center gap-2.5 text-white">
              <div className="w-9 h-9 rounded-full bg-white/12 flex items-center justify-center">
                <Users className="w-4 h-4 text-[#E8A54B]" />
              </div>
              <span className="text-sm font-medium">{t.hero.statGuests}</span>
            </div>
            <div className="flex items-center gap-2.5 text-white">
              <div className="w-9 h-9 rounded-full bg-white/12 flex items-center justify-center">
                <Waves className="w-4 h-4 text-[#7AD3E6]" />
              </div>
              <span className="text-sm font-medium">{t.hero.statPool}</span>
            </div>
            <div className="flex items-center gap-2.5 text-white">
              <div className="w-9 h-9 rounded-full bg-white/12 flex items-center justify-center">
                <MapPin className="w-4 h-4 text-[#E8A54B]" />
              </div>
              <span className="text-sm font-medium">{t.hero.statLocation}</span>
            </div>
          </div>

          {/* Photo slide indicators */}
          {heroSlides.length > 1 && (
            <div className="flex items-center gap-2 self-start md:self-auto">
              {heroSlides.map((slide, idx) => (
                <button
                  key={slide.id}
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Photo ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === activeSlide ? "w-10 bg-[#E8A54B]" : "w-3 bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Scroll cue */}
      <a
        href="#villa"
        aria-label="Défiler"
        className="hidden lg:flex absolute bottom-5 left-1/2 -translate-x-1/2 text-white/60 hover:text-white transition-colors animate-bounce"
      >
        <ChevronDown className="w-6 h-6" />
      </a>
    </section>
  );
}
