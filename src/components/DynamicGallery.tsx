"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Expand, Camera, FolderUp } from "lucide-react";
import type { GalleryPhoto } from "@/app/api/gallery/route";
import { useLanguage } from "./LanguageProvider";

interface DynamicGalleryProps {
  photos: GalleryPhoto[];
  isUserPhotos: boolean;
}

type CategoryFilter = "all" | "pool" | "interior" | "bedrooms" | "terrace";

export function DynamicGallery({ photos, isUserPhotos }: DynamicGalleryProps) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filtered = filter === "all" ? photos : photos.filter((p) => p.category === filter);

  const handleNext = useCallback(() => {
    setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % filtered.length));
  }, [filtered.length]);

  const handlePrev = useCallback(() => {
    setLightboxIdx((prev) => (prev === null ? null : (prev - 1 + filtered.length) % filtered.length));
  }, [filtered.length]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, handleNext, handlePrev]);

  const categories: { id: CategoryFilter; label: string }[] = [
    { id: "all", label: t.gallery.all },
    { id: "pool", label: t.gallery.pool },
    { id: "interior", label: t.gallery.interior },
    { id: "bedrooms", label: t.gallery.bedrooms },
    { id: "terrace", label: t.gallery.terrace },
  ];

  return (
    <section id="galerie" className="py-20 sm:py-28 bg-[#F4EDE2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header + Filter Pills */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C46D46] block mb-3">
              {t.gallery.eyebrow}
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1A1917] leading-tight mb-3">
              {t.gallery.title}
            </h2>
            <p className="text-base text-[#5C554B]">{t.gallery.subtitle}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setFilter(cat.id);
                  setLightboxIdx(null);
                }}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  filter === cat.id
                    ? "bg-[#0E4D5C] text-white shadow-md"
                    : "bg-white/85 text-[#4A443C] hover:bg-white border border-[#E2D6C0]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Helpful owner notice when preview photos are displayed */}
        {!isUserPhotos && (
          <div className="mb-8 flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/80 border border-[#DFD2BA] text-xs sm:text-sm text-[#5C554B]">
            <FolderUp className="w-4 h-4 text-[#C46D46] shrink-0" />
            <span>{t.gallery.previewBanner}</span>
          </div>
        )}

        {/* Editorial Bento / Masonry Grid */}
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5">
          {filtered.map((photo, index) => {
            const isPairedWide =
              filtered.length === 16 && (index === 3 || index === 4 || index === 14 || index === 15);
            const spanClass =
              filtered.length >= 4 && index === 0
                ? "sm:col-span-2 lg:col-span-8 lg:row-span-2 min-h-[380px] lg:min-h-[620px]"
                : filtered.length >= 4 && (index === 1 || index === 2)
                ? "lg:col-span-4 min-h-[300px]"
                : isPairedWide
                ? "lg:col-span-6 min-h-[380px]"
                : "lg:col-span-4 min-h-[340px]";

            return (
              <motion.div
                layout
                key={photo.id}
                initial={{ opacity: 0.92, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.35 }}
                onClick={() => setLightboxIdx(index)}
                className={`group relative overflow-hidden rounded-3xl cursor-pointer bg-[#E8DFCE] shadow-sm hover:shadow-2xl transition-all duration-500 ${spanClass}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.src}
                  alt={photo.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

                <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all translate-y-1 group-hover:translate-y-0">
                  <Expand className="w-4 h-4" />
                </div>

                <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 text-white">
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold leading-snug">{photo.title}</h3>
                  <p className="text-xs sm:text-sm text-white/80 mt-1 line-clamp-2">{photo.caption}</p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {filtered.length === 0 && (
          <div className="py-16 text-center text-[#756C5E]">
            <Camera className="w-8 h-8 mx-auto mb-2 opacity-60" />
            <p>Aucune photo dans cette catégorie pour le moment.</p>
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {lightboxIdx !== null && filtered[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
            onClick={() => setLightboxIdx(null)}
          >
            <button
              onClick={() => setLightboxIdx(null)}
              className="absolute top-6 right-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-6 h-6" />
            </button>

            {filtered.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrev();
                  }}
                  className="absolute left-4 sm:left-8 w-12 h-12 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Photo précédente"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext();
                  }}
                  className="absolute right-4 sm:right-8 w-12 h-12 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Photo suivante"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <div
              className="max-w-5xl w-full flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={filtered[lightboxIdx].src}
                alt={filtered[lightboxIdx].title}
                className="max-h-[78vh] w-auto rounded-2xl shadow-2xl object-contain"
              />
              <div className="mt-5 text-center text-white">
                <h3 className="font-serif text-2xl font-semibold">{filtered[lightboxIdx].title}</h3>
                <p className="text-sm text-white/75 mt-1">{filtered[lightboxIdx].caption}</p>
                <p className="text-xs text-white/50 mt-2">
                  {lightboxIdx + 1} / {filtered.length}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
