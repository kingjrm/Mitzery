import type { Metadata, Viewport } from "next";
import {
  Fraunces,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Shippori_Mincho,
} from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/providers/MotionProvider";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["SOFT", "WONK", "opsz"],
});

const shipporiMincho = Shippori_Mincho({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-shippori-mincho",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Mitzuki (@mitzuki.exe) — The Dango Lantern & Mitztery Confession",
    template: "%s · Mitzuki (@mitzuki.exe)",
  },
  description:
    "Step inside Mitzuki's cozy midnight corner for the Dango community. Explore socials, Discord gatherings, and drop your anonymous spooky story inside the Mitztery Confession mailbox.",
  keywords: [
    "Mitzuki",
    "mitzuki.exe",
    "Dango community",
    "Mitztery Confession",
    "anonymous spooky stories",
    "storytelling",
    "cosplay",
  ],
  authors: [{ name: "Mitzuki", url: "https://www.tiktok.com/@mitzuki.exe" }],
  creator: "Mitzuki",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Mitzuki (@mitzuki.exe)",
    title: "Mitzuki (@mitzuki.exe) — Cozy Midnight Stories & Dango Hub",
    description:
      "Leave an anonymous spooky confession in the midnight mailbox, meet the Dango community, and find every corner where Mitzuki hangs out.",
    images: [
      {
        url: "/images/og-banner.jpg",
        width: 1200,
        height: 675,
        alt: "Mitzuki's moonlit Japanese lantern and sanshoku dango",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mitzuki (@mitzuki.exe) — Mitztery Confession & Dango Hub",
    description:
      "Anonymous spooky confessions, late-night storytelling, and community gatherings for the lovely dangos.",
    images: ["/images/og-banner.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#1A1716",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${shipporiMincho.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="min-h-screen bg-sumi text-washi font-sans antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
