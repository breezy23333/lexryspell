import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Word Finder by Description — Find a Forgotten Word",
  description:
    "Cannot remember a word? Describe its meaning, purpose or appearance and use Lexryspell to find the word you are trying to remember.",
  alternates: {
    canonical: "https://lexryspell.vercel.app/word-finder-by-description",
  },
  openGraph: {
    title: "Word Finder by Description | Lexryspell",
    description:
      "Describe a forgotten word and find the most likely matching English words.",
    url: "https://lexryspell.vercel.app/word-finder-by-description",
    siteName: "Lexryspell",
    type: "article",
  },
};

const examples = [
  {
    description: "A large animal with a trunk and wide ears",
    answer: "Elephant",
  },
  {
    description: "Something held above your head when it rains",
    answer: "Umbrella",
  },
  {
    description: "An instrument used to look at stars and planets",
    answer: "Telescope",
  },
  {
    description: "Continuing even when something is difficult",
    answer: "Perseverance",
  },
  {
    description: "A strong feeling that something bad may happen",
    answer: "Anxiety",
  },
  {
    description: "A person who studies stars, planets and space",
    answer: "Astronomer",
  },
];

const faqs = [
  {
    question: "How do I find a word when I only know its meaning?",
    answer:
      "Describe the meaning in plain English. Include what the word represents, what it does, where it is used and any first letter you remember.",
  },
  {
    question: "Do I need to write a complete definition?",
    answer:
      "No. A short description can work. Adding distinctive details usually produces better possible matches.",
  },
  {
    question: "Can I search using the first letter?",
    answer:
      "Yes. Lexryspell allows you to select the first letter while describing the word.",
  },
  {
    question: "Can I describe the word using my microphone?",
    answer:
      "Yes. On a supported browser, select the microphone and say everything you remember about the word.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      headline: "Word Finder by Description",
      description:
        "A practical guide to finding a forgotten word by describing its meaning.",
      url: "https://lexryspell.vercel.app/word-finder-by-description",
      author: {
        "@type": "Organization",
        name: "Lexryspell",
      },
      publisher: {
        "@type": "Organization",
        name: "Lexryspell",
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ],
};

export default function WordFinderByDescriptionPage() {
  return (
    <main className="min-h-screen bg-[#f7f4ed] text-[#17221b]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <header className="border-b border-[#173f35]/10 bg-[#f7f4ed]/95">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#173f35] text-xl font-black text-[#fff4c7]">
              L
            </span>

            <span>
              <strong className="block text-xl font-black tracking-[-0.04em]">
                LEXRYSPELL
              </strong>
              <small className="block text-[10px] font-bold uppercase tracking-[0.22em] text-[#65756c]">
                Find it. Spell it.
              </small>
            </span>
          </Link>

          <Link
            href="/#finder"
            className="rounded-full bg-[#173f35] px-5 py-3 text-xs font-black uppercase tracking-[0.12em] text-white transition hover:bg-[#205548]"
          >
            Open word finder
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden px-5 py-20 lg:px-8 lg:py-28">
        <div className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-[#f5bd48]/25 blur-3xl" />
        <div className="absolute -right-32 top-0 h-96 w-96 rounded-full bg-[#8fc3b5]/25 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-[#dd5a3f]">
            Free word-finding tool
          </p>

          <h1 className="mx-auto mt-5 max-w-4xl text-5xl font-black leading-[0.94] tracking-[-0.065em] sm:text-7xl">
            Find a word by
            <span className="block text-[#dd5a3f]">describing it.</span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base font-medium leading-8 text-[#5c6c63] sm:text-lg">
            Forgotten a word but remember what it means? Describe the object,
            feeling, action or idea and Lexryspell will help you find the most
            likely English word.
          </p>

          <Link
            href="/#finder"
            className="mt-9 inline-flex rounded-full bg-[#173f35] px-7 py-4 text-sm font-black uppercase tracking-[0.13em] text-white shadow-xl transition hover:-translate-y-1 hover:bg-[#205548]"
          >
            Describe your word →
          </Link>
        </div>
      </section>

      <section className="bg-[#173f35] px-5 py-20 text-white lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#f5bd48]">
                How to search
              </p>

              <h2 className="mt-4 text-4xl font-black leading-tight tracking-[-0.05em] sm:text-5xl">
                Tell Lexryspell everything you remember.
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  number: "01",
                  title: "Explain the meaning",
                  text: "Write what the word means using ordinary language.",
                },
                {
                  number: "02",
                  title: "Add useful details",
                  text: "Mention its appearance, purpose, location or category.",
                },
                {
                  number: "03",
                  title: "Choose the first letter",
                  text: "Select a letter if you remember how the word begins.",
                },
                {
                  number: "04",
                  title: "Check the suggestions",
                  text: "Open a possible match to see its spelling and meaning.",
                },
              ].map((step) => (
                <article
                  key={step.number}
                  className="rounded-[28px] border border-white/10 bg-white/5 p-6"
                >
                  <span className="text-xs font-black text-[#f5bd48]">
                    {step.number}
                  </span>
                  <h3 className="mt-5 text-xl font-black">{step.title}</h3>
                  <p className="mt-3 text-sm font-medium leading-7 text-white/60">
                    {step.text}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-20 lg:px-8 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#dd5a3f]">
              Description examples
            </p>

            <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] sm:text-6xl">
              You do not need to know the word.
            </h2>

            <p className="mt-5 text-base font-medium leading-8 text-[#65756c]">
              Describe the parts you remember. A distinctive detail can be more
              useful than a formal dictionary definition.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {examples.map((example) => (
              <article
                key={example.answer}
                className="grid gap-5 rounded-[28px] border border-[#173f35]/10 bg-white p-6 shadow-sm sm:grid-cols-[1fr_auto] sm:items-center"
              >
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.17em] text-[#65756c]">
                    Description
                  </p>
                  <p className="mt-2 font-bold leading-7">
                    “{example.description}”
                  </p>
                </div>

                <div className="rounded-2xl bg-[#f5bd48] px-5 py-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#7b5410]">
                    Possible word
                  </p>
                  <p className="mt-1 text-lg font-black">{example.answer}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#fff8df] px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#dd5a3f]">
            Better search tips
          </p>

          <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] sm:text-5xl">
            How to describe a forgotten word
          </h2>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Name its category",
                text: "Say whether it is an animal, object, emotion, profession, action or scientific term.",
              },
              {
                title: "Explain what it does",
                text: "Describe how people use it or what normally happens when it appears.",
              },
              {
                title: "Include what you remember",
                text: "Add the first letter, similar words, location, colour, shape or sound.",
              },
            ].map((tip) => (
              <article
                key={tip.title}
                className="rounded-[28px] bg-white p-7 shadow-sm"
              >
                <h3 className="text-xl font-black">{tip.title}</h3>
                <p className="mt-4 text-sm font-medium leading-7 text-[#65756c]">
                  {tip.text}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-20 lg:px-8 lg:py-28">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#dd5a3f]">
            Questions and answers
          </p>

          <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] sm:text-5xl">
            Word finder FAQ
          </h2>

          <div className="mt-10 divide-y divide-[#173f35]/10 border-y border-[#173f35]/10">
            {faqs.map((faq) => (
              <article key={faq.question} className="py-7">
                <h3 className="text-xl font-black">{faq.question}</h3>
                <p className="mt-3 max-w-3xl font-medium leading-8 text-[#65756c]">
                  {faq.answer}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-20 lg:px-8 lg:pb-28">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-[36px] bg-[#dd5a3f] px-6 py-14 text-center text-white sm:px-12">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#fff4c7]">
            Start your search
          </p>

          <h2 className="mx-auto mt-4 max-w-3xl text-4xl font-black tracking-[-0.05em] sm:text-5xl">
            Describe the word you cannot remember.
          </h2>

          <p className="mx-auto mt-5 max-w-xl font-medium leading-8 text-white/75">
            Enter whatever you know and let Lexryspell search for possible
            matches.
          </p>

          <Link
            href="/#finder"
            className="mt-8 inline-flex rounded-full bg-[#fff8df] px-7 py-4 text-sm font-black uppercase tracking-[0.12em] text-[#173f35] transition hover:-translate-y-1"
          >
            Find my word →
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#173f35]/10 px-5 py-8 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-sm font-bold text-[#65756c] sm:flex-row">
          <p>© 2026 Lexryspell. Find it. Spell it. Learn it.</p>

          <Link href="/" className="text-[#173f35] hover:text-[#dd5a3f]">
            Return to Lexryspell
          </Link>
        </div>
      </footer>
    </main>
  );
}