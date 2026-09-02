import type { Metadata } from "next";
import LexryspellHome from "@/components/LexryspellHome";

export const metadata: Metadata = {
  title: "Find a Word by Meaning or Spelling | Lexryspell",
  description:
    "Describe a forgotten word, enter its first letter or type how it sounds. Lexryspell finds the word and shows its spelling, pronunciation, meaning and example.",
  alternates: {
    canonical: "https://lexryspell.vercel.app",
  },
  openGraph: {
    title: "Lexryspell — Find the Word and Spell It Correctly",
    description:
      "Find forgotten words by meaning, correct spelling mistakes and hear words pronounced.",
    url: "https://lexryspell.vercel.app",
    siteName: "Lexryspell",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "Lexryspell",
      url: "https://lexryspell.vercel.app",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      description:
        "A free word finder and spelling assistant that finds words from descriptions, spelling attempts and first letters.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "How can I find a word I cannot remember?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Describe what the word means and optionally select its first letter. Lexryspell will suggest likely matching words.",
          },
        },
        {
          "@type": "Question",
          name: "Can Lexryspell correct a word typed the way it sounds?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Enter your best spelling attempt and Lexryspell will search for the most likely correct spelling.",
          },
        },
        {
          "@type": "Question",
          name: "Can Lexryspell pronounce and spell a word aloud?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Lexryspell can pronounce the complete word and play each letter slowly.",
          },
        },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <LexryspellHome />
    </>
  );
}