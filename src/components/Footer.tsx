"use client";

import React from "react";
import Link from "next/link";
import { MapPin, Mail, ShieldCheck, KeyRound, MessageCircle } from "lucide-react";
import { VILLA_CONFIG } from "@/lib/villa-config";
import { buildWhatsAppUrl } from "./WhatsAppWidget";

export function Footer() {
  const whatsappUrl = buildWhatsAppUrl(
    "Bonjour, je souhaite obtenir des renseignements sur la Villa Layel à Djerba."
  );

  return (
    <footer className="bg-[#142024] text-white/85 pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <div>
              <span className="font-serif text-3xl font-semibold text-white">Villa Layel</span>
              <span className="block text-[11px] uppercase tracking-[0.25em] text-[#E8A54B] mt-1">
                Chebabia • Midoun • Djerba
              </span>
            </div>
            <p className="text-sm text-white/70 leading-relaxed max-w-md">
              Villa privée de 3 chambres (jusqu&apos;à 6 personnes) avec piscine privée, barbecue et parking 2 voitures à Chebabia, à seulement 5 minutes du centre de Midoun.
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-[#F2C98A] bg-white/8 px-3.5 py-2 rounded-xl border border-white/10">
              <KeyRound className="w-4 h-4 shrink-0" />
              <span>Règlement 100 % sur place lors de la remise des clés</span>
            </div>
          </div>

          <div className="md:col-span-4 space-y-3 text-sm">
            <h4 className="font-serif text-lg font-semibold text-white">Contact & Localisation</h4>
            <p className="flex items-center gap-2.5 text-white/75">
              <MapPin className="w-4 h-4 text-[#E8A54B] shrink-0" />
              <span>{VILLA_CONFIG.location.fullLabel}</span>
            </p>
            <a
              href={`mailto:${VILLA_CONFIG.contact.email}`}
              className="flex items-center gap-2.5 text-white/85 hover:text-[#F2C98A] transition-colors"
            >
              <Mail className="w-4 h-4 text-[#E8A54B] shrink-0" />
              <span>{VILLA_CONFIG.contact.email}</span>
            </a>
            <div className="pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#25D366] hover:bg-[#1FB859] text-white text-xs font-semibold transition-colors shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Écrire directement sur WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3 text-sm">
            <h4 className="font-serif text-lg font-semibold text-white">Accès rapide</h4>
            <ul className="space-y-2 text-white/75">
              <li>
                <a href="#galerie" className="hover:text-[#F2C98A] transition-colors">
                  Galerie photos
                </a>
              </li>
              <li>
                <a href="#explorer" className="hover:text-[#F2C98A] transition-colors">
                  Carte & Plages
                </a>
              </li>
              <li>
                <a href="#calendrier" className="hover:text-[#F2C98A] transition-colors">
                  Calendrier & Réservation
                </a>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-[#F2C98A] hover:underline font-medium pt-1"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Espace Propriétaire</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>© {new Date().getFullYear()} Villa Layel — Djerba. Tous droits réservés.</p>
          <p>Chebabia, Midoun • Île de Djerba, Tunisie</p>
        </div>
      </div>
    </footer>
  );
}
