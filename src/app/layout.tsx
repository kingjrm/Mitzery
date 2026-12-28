import type { Metadata, Viewport } from "next";
import {
  Anton,
  Cherry_Bomb_One,
  Noto_Serif_JP,
  Space_Grotesk,
  Space_Mono,
} from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/providers/MotionProvider";

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const cherryBomb = Cherry_Bomb_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-cherry-bomb",
  display: "swap",
});

const notoSerifJp = Noto_Serif_JP({
  subsets: ["latin"],
  weight: ["700", "900"],
  variable: "--font-noto-jp",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://mitzuki-hub.onrender.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "MITZUKI // EXE — Dango Archive & Mitztery Confession",
    template: "%s · MITZUKI // EXE",
  },
  description:
    "Enter Mitzuki's Electro-shrine hub for the Dango community. Explore socials, Discord gatherings, and seal your anonymous story inside the Mitztery Confession archive.",
  keywords: [
    "Mitzuki",
    "mitzuki.exe",
    "Raiden Shogun",
    "Dango community",
    "Mitztery Confession",
    "anonymous spooky stories",
    "cosplay",
  ],
  authors: [{ name: "Mitzuki", url: "https://www.tiktok.com/@mitzuki.exe" }],
  creator: "Mitzuki",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "MITZUKI // EXE",
    title: "MITZUKI // EXE — Electro Shrine & Mitztery Confession",
    description:
      "Seal an anonymous spooky confession inside the midnight Electro mailbox, join the Dango community, and explore every corner of @mitzuki.exe.",
    images: [
      {
        url: "/images/shogun-mailbox.jpg",
        width: 900,
        height: 1200,
        alt: "Mitzuki Electro torii gate and shrine confession mailbox",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MITZUKI // EXE — Mitztery Confession & Dango Archive",
    description:
      "Anonymous confessions, spooky threads, and Raiden-inspired Electro aesthetics for the lovely dangos.",
    images: ["/images/shogun-mailbox.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#0D0A14",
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
      className={`${anton.variable} ${cherryBomb.variable} ${notoSerifJp.variable} ${spaceMono.variable} ${spaceGrotesk.variable}`}
    >
      <body className="min-h-screen bg-obsidian text-paper font-sans antialiased">
        <div
          aria-hidden="true"
          className="dot-grain-overlay fixed inset-0 z-[90] opacity-75"
        />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
