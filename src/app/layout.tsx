import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";

export const metadata: Metadata = {
  title: "Villa Layel — Djerba | Villa Privée avec Piscine à Chebabia (5 min Midoun)",
  description:
    "Louez la Villa Layel à Chebabia, à 5 minutes du centre de Midoun (Djerba). 3 chambres climatisées, 6 personnes, piscine privée, barbecue et parking 2 voitures. Demande de réservation sans paiement anticipé — règlement sur place à la remise des clés.",
  keywords: [
    "Villa Layel Djerba",
    "location villa Djerba piscine privée",
    "villa Chebabia Midoun",
    "location vacances Djerba 6 personnes",
    "villa 3 chambres Djerba",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const recaptchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

  return (
    <html lang="fr" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans bg-[#FAF7F2] text-[#1A1917] antialiased selection:bg-[#0E4D5C] selection:text-white">
        {gaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="google-analytics" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaId}');`}
            </Script>
          </>
        )}
        {recaptchaSiteKey && (
          <Script
            src={`https://www.google.com/recaptcha/api.js?render=${recaptchaSiteKey}`}
            strategy="afterInteractive"
          />
        )}
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
