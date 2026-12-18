"use client";

import React, { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { VillaHighlights } from "@/components/VillaHighlights";
import { DynamicGallery } from "@/components/DynamicGallery";
import { EnvironmentBanner } from "@/components/EnvironmentBanner";
import { InteractiveMapHub } from "@/components/InteractiveMapHub";
import { BookingCalendar } from "@/components/BookingCalendar";
import { GeminiConcierge } from "@/components/GeminiConcierge";
import { WhatsAppWidget } from "@/components/WhatsAppWidget";
import { Footer } from "@/components/Footer";
import type { GalleryPhoto } from "@/app/api/gallery/route";
import type { EnvironmentData } from "@/lib/google-apis";

export default function HomePage() {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [isUserPhotos, setIsUserPhotos] = useState(false);
  const [env, setEnv] = useState<EnvironmentData | null>(null);

  useEffect(() => {
    fetch("/api/gallery")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.photos)) setPhotos(data.photos);
        setIsUserPhotos(Boolean(data.isUserPhotos));
      })
      .catch(() => {});

    fetch("/api/google/environment")
      .then((r) => r.json())
      .then((data) => {
        if (data && typeof data.temperatureC === "number") setEnv(data);
      })
      .catch(() => {});
  }, []);

  return (
    <main className="min-h-screen flex flex-col">
      <Navbar temperatureC={env?.temperatureC} />
      <HeroSection photos={photos} />
      <VillaHighlights />
      <DynamicGallery photos={photos} isUserPhotos={isUserPhotos} />
      <EnvironmentBanner env={env} />
      <InteractiveMapHub />
      <BookingCalendar />
      <GeminiConcierge />
      <WhatsAppWidget />
      <Footer />
    </main>
  );
}
