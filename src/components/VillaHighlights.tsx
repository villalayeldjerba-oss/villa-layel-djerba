"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  KeyRound,
  BedDouble,
  Waves,
  Wind,
  Wifi,
  UtensilsCrossed,
  Flame,
  Car,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { VILLA_CONFIG } from "@/lib/villa-config";
import { useLanguage } from "./LanguageProvider";

const AMENITY_ICONS: Record<string, React.ReactNode> = {
  pool: <Waves className="w-5 h-5 text-[#0E4D5C]" />,
  ac: <Wind className="w-5 h-5 text-[#0E4D5C]" />,
  wifi: <Wifi className="w-5 h-5 text-[#0E4D5C]" />,
  kitchen: <UtensilsCrossed className="w-5 h-5 text-[#0E4D5C]" />,
  bbq: <Flame className="w-5 h-5 text-[#C46D46]" />,
  parking: <Car className="w-5 h-5 text-[#0E4D5C]" />,
  linen: <Sparkles className="w-5 h-5 text-[#B8935A]" />,
  checkin: <KeyRound className="w-5 h-5 text-[#C46D46]" />,
};

export function VillaHighlights() {
  const { t } = useLanguage();

  return (
    <section id="villa" className="py-20 sm:py-28 bg-[#FAF7F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          className="max-w-3xl mb-14"
        >
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C46D46] block mb-3">
            {t.highlights.eyebrow}
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1A1917] leading-tight mb-5">
            {t.highlights.title}
          </h2>
          <p className="text-base sm:text-lg text-[#544E45] leading-relaxed">{t.highlights.subtitle}</p>
        </motion.div>

        {/* Zero online payment assurance banner */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-16 rounded-3xl bg-gradient-to-r from-[#0E4D5C] via-[#125A6B] to-[#0E4D5C] p-6 sm:p-8 text-white shadow-xl shadow-[#0E4D5C]/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center shrink-0">
              <KeyRound className="w-6 h-6 text-[#F2C98A]" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#F2C98A] mb-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Confiance & Simplicité</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold mb-1.5">
                {t.highlights.payBannerTitle}
              </h3>
              <p className="text-sm sm:text-base text-white/85 max-w-2xl leading-relaxed">
                {t.highlights.payBannerDesc}
              </p>
            </div>
          </div>
          <a
            href="#calendrier"
            className="shrink-0 px-6 py-3.5 rounded-full bg-[#FAF7F2] hover:bg-white text-[#0E4D5C] font-semibold text-sm shadow-md transition-all hover:-translate-y-0.5"
          >
            Choisir mes dates →
          </a>
        </motion.div>

        {/* 3 Bedrooms Showcase */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-7">
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1A1917]">
              {t.highlights.bedroomsTitle}
            </h3>
            <span className="hidden sm:inline-flex items-center gap-2 text-xs font-semibold px-3.5 py-1.5 rounded-full bg-[#F2EBE0] text-[#0E4D5C]">
              <BedDouble className="w-4 h-4" />
              {VILLA_CONFIG.capacity.bedrooms} chambres • {VILLA_CONFIG.capacity.maxGuests} voyageurs max
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {VILLA_CONFIG.bedrooms.map((room, idx) => (
              <motion.div
                key={room.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="group rounded-3xl bg-white p-7 border border-[#EAE1D0] shadow-sm hover:shadow-xl hover:border-[#C46D46]/40 transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="w-10 h-10 rounded-2xl bg-[#FAF7F2] border border-[#EAE1D0] flex items-center justify-center font-serif text-lg font-bold text-[#0E4D5C] group-hover:bg-[#0E4D5C] group-hover:text-white transition-colors">
                    0{idx + 1}
                  </span>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#F2EBE0] text-[#7D6644]">
                    {room.guests} personnes
                  </span>
                </div>
                <h4 className="font-serif text-2xl font-semibold text-[#1A1917] mb-1.5">{room.name}</h4>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C46D46] mb-3">{room.bed}</p>
                <p className="text-sm text-[#5C554B] leading-relaxed">{room.details}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Amenities Grid */}
        <div>
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1A1917] mb-7">
            {t.highlights.amenitiesTitle}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {VILLA_CONFIG.amenities.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3.5 p-4 rounded-2xl bg-white border border-[#EAE1D0]/90 hover:border-[#0E4D5C]/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] flex items-center justify-center shrink-0">
                  {AMENITY_ICONS[item.id] || <CheckCircle2 className="w-5 h-5 text-[#0E4D5C]" />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#1A1917] leading-snug">{item.label}</p>
                  <p className="text-[11px] text-[#8A7F70] uppercase tracking-wider mt-0.5">{item.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
