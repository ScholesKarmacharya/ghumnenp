import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";

import "./globals.css";

const jakarta = localFont({
  src: "./fonts/plus-jakarta-sans.woff2",
  variable: "--font-jakarta",
  display: "swap",
  weight: "300 800",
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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
let metadataBase: URL | undefined;
if (siteUrl) {
  try {
    metadataBase = new URL(siteUrl);
  } catch {
    metadataBase = undefined;
  }
}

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
    <html lang="en" className={`${jakarta.variable} ${editorial.variable}`}>
      <body>{children}</body>
    </html>
  );
}
