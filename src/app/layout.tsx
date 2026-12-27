import type { Metadata, Viewport } from "next";
import { Suspense, type ReactNode } from "react";
import { LocaleDocument } from "@/components/discovery/locale";
import { MobileDock } from "@/components/layout/mobile-dock";
import { CANONICAL_ORIGIN } from "@/features/discovery/sharing";
import localFont from "next/font/local";

import "./globals.css";

const jakarta = localFont({
  src: "./fonts/plus-jakarta-sans.woff2",
  variable: "--font-jakarta",
  display: "swap",
  weight: "300 800",
});
const nepali = localFont({
  src: "./fonts/noto-sans-devanagari.ttf",
  variable: "--font-nepali",
  display: "swap",
  weight: "100 900",
  preload: false,
});
const editorial = localFont({
  src: [
    {
      path: "./fonts/playfair-display.woff2",
      weight: "400 900",
      style: "normal",
    },
    {
      path: "./fonts/playfair-display-italic.woff2",
      weight: "400 900",
      style: "italic",
    },
  ],
  variable: "--font-editorial",
  display: "swap",
});

const metadataBase = new URL(CANONICAL_ORIGIN);

const title = "Ghumne — Discover Nepal. Plan your trip.";
const description =
  "Discover Nepal and plan a trip around your budget, available days, and interests.";
const ogImage = {
  url: "/images/home/langtang-sunset.webp",
  alt: "Sunset over the Himalayan ridges of Langtang National Park, Nepal",
};

export const metadata: Metadata = {
  ...(metadataBase ? { metadataBase } : {}),
  title: {
    default: title,
    template: "%s | Ghumne",
  },
  description,
  openGraph: {
    title,
    description,
    type: "website",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [ogImage.url],
  },
};

export const viewport: Viewport = {
  themeColor: "#173D38",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${editorial.variable} ${nepali.variable}`}
    >
      <body>
        <LocaleDocument />
        {children}
        <Suspense fallback={null}>
          <MobileDock />
        </Suspense>
      </body>
    </html>
  );
}
