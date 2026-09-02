import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Commonly Misspelled Words and Correct Spellings",
  description:
    "Learn the correct spelling of commonly misspelled English words including definitely, separate, necessary, restaurant and more.",
  alternates: {
    canonical: "https://lexryspell.vercel.app/commonly-misspelled-words",
  },
  openGraph: {
    title: "Commonly Misspelled Words | Lexryspell",
    description:
      "See common spelling mistakes, their correct spellings and simple ways to remember them.",
    url: "https://lexryspell.vercel.app/commonly-misspelled-words",
    siteName: "Lexryspell",
    type: "article",
  },
};

const misspelledWords = [
  {
    wrong: "definately",
    correct: "definitely",
    tip: "The middle comes from finite: de-finite-ly.",
  },
  {
    wrong: "seperate",
    correct: "separate",
    tip: "Remember: there is a rat in sep-a-rat-e.",
  },
  {
    wrong: "neccessary",
    correct: "necessary",
    tip: "Necessary has one C and two S letters.",
  },
  {
    wrong: "resturant",
    correct: "restaurant",
    tip: "Remember the hidden AU: rest-au-rant.",
  },
  {
    wrong: "tommorow",
    correct: "tomorrow",
    tip: "Tomorrow has one M and two R letters.",
  },
  {
    wrong: "occured",
    correct: "occurred",
    tip: "Occurred doubles both the C and the R.",
  },
  {
    wrong: "recieve",
    correct: "receive",
    tip: "After C, the E comes before the I.",
  },
  {
    wrong: "begining",
    correct: "beginning",
    tip: "Double the final N before adding -ing.",
  },
  {
    wrong: "embarass",
    correct: "embarrass",
    tip: "Embarrass has two R letters and two S letters.",
  },
  {
    wrong: "priviledge",
    correct: "privilege",
    tip: "Privilege ends with -lege, not -ledge.",
  },
  {
    wrong: "maintainance",
    correct: "maintenance",
    tip: "The ending is -tenance: main-tenance.",
  },
  {
    wrong: "accomodation",
    correct: "accommodation",
    tip: "Accommodation has two C letters and two M letters.",
  },
];

const faqs = [
  {
    question: "Why are some English words difficult to spell?",
    answer:
      "English contains words from several languages, silent letters and sounds that can be represented by different letter combinations.",
  },
  {
    question: "How can I remember a difficult spelling?",
    answer:
      "Break the word into smaller parts, pronounce each section slowly and use a memorable spelling rule or phrase.",
  },
  {
    question: "Can I type a word the way it sounds?",
    answer:
      "Yes. Lexryspell can compare your spelling attempt with likely English words and suggest the correct spelling.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      headline: "Commonly Misspelled English Words",
      description:
        "Common English spelling mistakes with corrections and memory tips.",
      url: "https://lexryspell.vercel.app/commonly-misspelled-words",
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

export default function CommonlyMisspelledWordsPage() {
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
            Correct my spelling
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden px-5 py-20 lg:px-8 lg:py-28">
        <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-[#f5bd48]/25 blur-3xl" />
        <div className="absolute -right-32 top-10 h-96 w-96 rounded-full bg-[#8fc3b5]/25 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-[#dd5a3f]">
            English spelling guide
          </p>

          <h1 className="mx-auto mt-5 max-w-4xl text-5xl font-black leading-[0.94] tracking-[-0.065em] sm:text-7xl">
            Commonly misspelled
            <span className="block text-[#dd5a3f]">English words.</span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base font-medium leading-8 text-[#5c6c63] sm:text-lg">
            Review frequent spelling mistakes, learn the correct versions and
            use simple memory tips to avoid making the same mistakes again.
          </p>

          <Link
            href="/#finder"
            className="mt-9 inline-flex rounded-full bg-[#173f35] px-7 py-4 text-sm font-black uppercase tracking-[0.13em] text-white shadow-xl transition hover:-translate-y-1 hover:bg-[#205548]"
          >
            Check a spelling →
          </Link>
        </div>
      </section>

      <section className="bg-[#173f35] px-5 py-20 text-white lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#f5bd48]">
              Mistake and correction
            </p>

            <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] sm:text-6xl">
              Which spelling is correct?
            </h2>

            <p className="mt-5 font-medium leading-8 text-white/60">
              The incorrect version often looks believable because it matches
              how the word sounds. Compare each attempt with its correct form.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {misspelledWords.map((item, index) => (
              <article
                key={item.correct}
                className="overflow-hidden rounded-[28px] border border-white/10 bg-white/5"
              >
                <div className="grid grid-cols-2">
                  <div className="border-r border-white/10 p-5">
                    <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/40">
                      Incorrect
                    </p>
                    <p className="mt-2 break-words text-xl font-black text-[#f19a87] line-through">
                      {item.wrong}
                    </p>
                  </div>

                  <div className="bg-[#f5bd48] p-5 text-[#17221b]">
                    <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#7b5410]">
                      Correct
                    </p>
                    <p className="mt-2 break-words text-xl font-black">
                      {item.correct}
                    </p>
                  </div>
                </div>

                <div className="p-5">
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#8fc3b5]">
                    Memory tip {String(index + 1).padStart(2, "0")}
                  </p>
                  <p className="mt-2 text-sm font-medium leading-7 text-white/65">
                    {item.tip}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-20 lg:px-8 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#dd5a3f]">
                Spelling strategy
              </p>

              <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] sm:text-5xl">
                How to learn a difficult spelling
              </h2>

              <p className="mt-6 font-medium leading-8 text-[#65756c]">
                Reading the correction once may not be enough. Use several
                senses by looking at the letters, saying the word and writing
                it from memory.
              </p>
            </div>

            <div className="grid gap-4">
              {[
                {
                  number: "01",
                  title: "Break the word into parts",
                  text: "Separate a long word into smaller sections that are easier to remember.",
                },
                {
                  number: "02",
                  title: "Notice the difficult letters",
                  text: "Focus on doubled letters, silent letters and unusual vowel combinations.",
                },
                {
                  number: "03",
                  title: "Spell it aloud slowly",
                  text: "Say each letter separately instead of relying only on the word's sound.",
                },
                {
                  number: "04",
                  title: "Use it in a sentence",
                  text: "Writing the word in context helps connect its spelling with its meaning.",
                },
              ].map((step) => (
                <article
                  key={step.number}
                  className="grid gap-4 rounded-[26px] border border-[#173f35]/10 bg-white p-6 sm:grid-cols-[auto_1fr]"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#f5bd48] text-sm font-black">
                    {step.number}
                  </span>

                  <div>
                    <h3 className="text-xl font-black">{step.title}</h3>
                    <p className="mt-2 text-sm font-medium leading-7 text-[#65756c]">
                      {step.text}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#fff8df] px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#dd5a3f]">
            Questions and answers
          </p>

          <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] sm:text-5xl">
            Common spelling questions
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

      <section className="px-5 py-20 lg:px-8 lg:py-28">
        <div className="mx-auto max-w-5xl rounded-[36px] bg-[#dd5a3f] px-6 py-16 text-center text-white sm:px-10">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#fff4c7]">
            Unsure about another word?
          </p>

          <h2 className="mx-auto mt mt-4 max-w-3xl text-4xl font-black tracking-[-0.05em] sm:text-5xl">
            Type it the way you think it sounds.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl font-medium leading-8 text-white/70">
            Lexryspell can compare your attempt with likely English words and
            help you find the correct spelling.
          </p>

          <Link
            href="/#finder"
            className="mt-9 inline-flex rounded-full bg-[#fff8df] px-7 py-4 text-sm font-black uppercase tracking-[0.13em] text-[#17221b] shadow-xl transition hover:-translate-y-1"
          >
            Correct my spelling →
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#173f35]/10 px-5 py-8 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-sm font-bold text-[#65756c] sm:flex-row">
          <p>© 2026 Lexryspell. Find it. Spell it. Learn it.</p>

          <div className="flex flex-wrap gap-5">
            <Link
              href="/word-finder-by-description"
              className="hover:text-[#dd5a3f]"
            >
              Find by description
            </Link>

            <Link href="/" className="text-[#173f35] hover:text-[#dd5a3f]">
              Open Lexryspell
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}