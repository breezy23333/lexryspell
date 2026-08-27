import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://lexryspell.vercel.app"),

  applicationName: "Lexryspell",

  title: {
    default: "Lexryspell — Describe It, Discover It, Spell It",
    template: "%s | Lexryspell",
  },

  description:
    "Find the word you cannot remember. Describe its meaning, choose its first letter or say it aloud, then learn its spelling, pronunciation, definition and usage with Lexryspell.",

  keywords: [
    "Lexryspell",
    "word finder",
    "find a word by description",
    "English dictionary",
    "spelling website",
    "how to spell a word",
    "word pronunciation",
    "describe a word",
    "first letter word finder",
    "vocabulary builder",
    "English vocabulary",
    "pronunciation practice",
    "spelling practice",
    "dictionary with audio",
    "learn English words",
  ],

  authors: [{ name: "Luvo Maphela" }],
  creator: "Luvo Maphela",
  publisher: "Lexryspell",
  category: "Education",
  verification: {
  google: "V4XKtKx6YSlNj3fUJoY4uI9bwoPpQIlKka_B-yZhqhE",
  },

  alternates: {
    canonical: "/",
  },

  referrer: "origin-when-cross-origin",

  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "en_ZA",
    url: "/",
    siteName: "Lexryspell",
    title: "Lexryspell — Describe It, Discover It, Spell It",
    description:
      "Describe a word, choose its first letter or say it aloud. Lexryspell helps you discover, pronounce and spell the word correctly.",
  },

  twitter: {
    card: "summary",
    title: "Lexryspell — Describe It, Discover It, Spell It",
    description:
      "Find forgotten words using descriptions, first letters and voice search—then learn how to pronounce and spell them.",
  },

  appleWebApp: {
    capable: true,
    title: "Lexryspell",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#173f35",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#f7f4ed] font-sans text-[#17221b]">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
