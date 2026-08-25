"use client";

import { FormEvent, useMemo, useState } from "react";

type WordResult = {
  word: string;
  pronunciation: string;
  syllables: string;
  meaning: string;
  example: string;
  clues: string[];
};

type ApiWordResult = {
  word: string;
  pronunciation: string | null;
  audio: string | null;
  partOfSpeech: string | null;
  meaning: string;
  example: string;
  synonyms: string[];
  antonyms: string[];
  syllableCount: number | null;
};

type WordSearchResponse = {
  result: ApiWordResult | null;
  matches: Array<{
    word: string;
    definition: string | null;
  }>;
  message?: string;
  error?: string;
};

const words: WordResult[] = [
  {
    word: "umbrella",
    pronunciation: "uhm-BREL-uh",
    syllables: "um · brel · la",
    meaning: "An object held above your head to protect you from rain or sunlight.",
    example: "I carried an umbrella because it was raining.",
    clues: ["rain", "weather", "protect", "starts with u", "above your head"],
  },
  {
    word: "elephant",
    pronunciation: "EL-uh-fuhnt",
    syllables: "el · e · phant",
    meaning: "A very large animal with a trunk, tusks and wide ears.",
    example: "The elephant used its trunk to drink water.",
    clues: ["animal", "trunk", "tusks", "large", "starts with e"],
  },
  {
    word: "telescope",
    pronunciation: "TEL-uh-skohp",
    syllables: "tel · e · scope",
    meaning: "An instrument used to view distant objects, especially in space.",
    example: "We used a telescope to look at the moon.",
    clues: ["space", "stars", "moon", "distant", "starts with t"],
  },
  {
    word: "perseverance",
    pronunciation: "pur-suh-VEER-uhns",
    syllables: "per · se · ver · ance",
    meaning: "Continuing to work toward something even when it is difficult.",
    example: "Her perseverance helped her finish the difficult race.",
    clues: ["continue", "difficult", "never give up", "determination", "starts with p"],
  },
];

type SpeechResultEvent = {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
};

type SpeechRecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onstart: (() => void) | null;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function Home() {
  const [query, setQuery] = useState("");
  const [firstLetter, setFirstLetter] = useState("");
  const [result, setResult] = useState<WordResult>(words[0]);
  const [message, setMessage] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const spelledLetters = useMemo(
    () => result.word.toUpperCase().split(""),
    [result.word],
  );

  async function findWord(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  if (!query.trim() && !firstLetter) {
    setMessage("Describe the word or select its first letter.");
    return;
  }

  try {
    setIsSearching(true);
    setMessage("Searching the English dictionary...");

    const params = new URLSearchParams();

    if (query.trim()) {
      params.set("q", query.trim());
    }

    if (firstLetter) {
      params.set("letter", firstLetter.toLowerCase());
    }

    const response = await fetch(`/api/words?${params.toString()}`);
    const data = (await response.json()) as WordSearchResponse;

    if (!response.ok) {
      throw new Error(data.error || "The word search failed.");
    }

    if (!data.result) {
      setMessage(
        data.message ||
          "No matching word was found. Try describing it differently.",
      );
      return;
    }

    const pronunciation =
      data.result.pronunciation &&
      !/\d/.test(data.result.pronunciation)
        ? data.result.pronunciation
        : "Press “Hear word” to listen";

    setResult({
      word: data.result.word,
      pronunciation,
      syllables: data.result.syllableCount
        ? `${data.result.syllableCount} syllable${
            data.result.syllableCount === 1 ? "" : "s"
          }`
        : "Not available",
      meaning: data.result.meaning,
      example: data.result.example,
      clues: [],
    });

    setMessage(`We found “${data.result.word}”.`);

    window.setTimeout(() => {
      document
        .getElementById("result")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  } catch (error) {
    setMessage(
      error instanceof Error
        ? error.message
        : "Lexryspell could not search for that word.",
    );
  } finally {
    setIsSearching(false);
  }
}

function startListening() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    setMessage(
      "Voice search is not supported by this browser. Try using Chrome or Edge.",
    );
    return;
  }

  window.speechSynthesis.cancel();

  const recognition = new SpeechRecognition();

  recognition.lang = "en-US";
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    setIsListening(true);
    setMessage("Listening... describe the word you are looking for.");
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript.trim();

    setQuery(transcript);
    setMessage(`We heard: “${transcript}”`);
  };

  recognition.onerror = () => {
    setMessage(
      "We could not hear you clearly. Check microphone permission and try again.",
    );
  };

  recognition.onend = () => {
    setIsListening(false);
  };

  try {
    recognition.start();
  } catch {
    setIsListening(false);
    setMessage("The microphone is already listening.");
  }
}

  function speak(text: string, slowly = false) {
  if (!("speechSynthesis" in window)) {
    setMessage("Your browser does not support spoken pronunciation.");
    return;
  }

  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  const availableVoices = window.speechSynthesis.getVoices();

  const preferredNames = [
    "Microsoft Zira",
    "Microsoft Sonia",
    "Microsoft Hazel",
    "Google UK English Female",
    "Google US English",
    "Samantha",
    "Karen",
    "Moira",
    "Tessa",
  ];

  const preferredVoice =
    preferredNames
      .map((name) =>
        availableVoices.find((voice) =>
          voice.name.toLowerCase().includes(name.toLowerCase()),
        ),
      )
      .find(Boolean) ||
    availableVoices.find(
      (voice) =>
        voice.lang.toLowerCase().startsWith("en") &&
        /female|woman|zira|sonia|hazel|samantha|karen|moira|tessa/i.test(
          voice.name,
        ),
    ) ||
    availableVoices.find((voice) =>
      voice.lang.toLowerCase().startsWith("en"),
    );

  if (preferredVoice) {
    speech.voice = preferredVoice;
    speech.lang = preferredVoice.lang;
  } else {
    speech.lang = "en-US";
  }

  speech.rate = slowly ? 0.48 : 0.82;
  speech.pitch = 1.08;
  speech.volume = 1;

  window.speechSynthesis.speak(speech);
}

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f4ed] text-[#17221b]">
      <header className="relative z-20 border-b border-[#17221b]/10 bg-[#f7f4ed]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
          <a href="#" className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#173f35] text-xl font-black text-[#fff4c7] shadow-lg">
              L
            </span>

            <span>
              <strong className="block text-xl font-black tracking-[-0.04em]">
                LEXRYSPELL
              </strong>
              <small className="block text-[10px] font-bold uppercase tracking-[0.22em] text-[#65756c]">
                Find the word
              </small>
            </span>
          </a>

          <nav className="hidden items-center gap-8 text-sm font-bold md:flex">
            <a href="#finder" className="hover:text-[#dd5a3f]">
              Word finder
            </a>
            <a href="#result" className="hover:text-[#dd5a3f]">
              Learn to spell
            </a>
            <a href="#how" className="hover:text-[#dd5a3f]">
              How it works
            </a>
          </nav>

          <a
            href="https://cinryvan.vercel.app"
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-[#173f35]/20 bg-white px-4 py-2 text-xs font-black transition hover:-translate-y-0.5 hover:border-[#173f35]"
          >
            Visit Cinryvan ↗
          </a>
        </div>
      </header>

      <section className="relative">
        <div className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-[#f5bd48]/30 blur-3xl" />
        <div className="absolute -right-40 top-0 h-[460px] w-[460px] rounded-full bg-[#8fc3b5]/30 blur-3xl" />

        <div className="relative mx-auto grid min-h-[720px] max-w-7xl items-center gap-14 px-5 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#173f35]/10 bg-white/80 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-[#355d51] shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#dd5a3f]" />
              Your word is closer than you think
            </div>

            <h1 className="max-w-3xl text-5xl font-black leading-[0.95] tracking-[-0.065em] sm:text-7xl lg:text-[88px]">
              Describe it.
              <br />
              Discover it.
              <br />
              <span className="text-[#dd5a3f]">Spell it.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base font-medium leading-8 text-[#5c6c63] sm:text-lg">
              Cannot remember a word? Describe what it means, tell us its first
              letter, or say it aloud. Lexryspell helps you find it, pronounce
              it and spell it correctly.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              {["Describe a word", "Choose a letter", "Hear it aloud"].map(
                (item, index) => (
                  <span
                    key={item}
                    className="rounded-full bg-[#173f35] px-4 py-2 text-xs font-bold text-white"
                  >
                    0{index + 1} · {item}
                  </span>
                ),
              )}
            </div>
          </div>

          <div
            id="finder"
            className="relative min-w-0 w-full rounded-[36px] border border-white/80 bg-white/75 p-5 shadow-[0_30px_100px_rgba(23,63,53,0.16)] backdrop-blur-xl sm:p-8"
          >
            <div className="absolute -right-4 -top-5 rotate-3 rounded-2xl bg-[#f5bd48] px-5 py-3 text-sm font-black shadow-lg">
              WORD FINDER
            </div>

            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#dd5a3f]">
              What word are you looking for?
            </p>

            <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
              Tell us anything you remember.
            </h2>

            <form onSubmit={findWord} className="mt-7">
              <div className="rounded-[26px] border-2 border-[#173f35]/10 bg-[#f7f4ed] p-3 transition focus-within:border-[#173f35]">
                <textarea
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  rows={4}
                  placeholder="Example: A large animal with a trunk that starts with E..."
                  className="w-full resize-none bg-transparent px-3 py-2 text-base font-semibold outline-none placeholder:text-[#87948c]"
                />

                <div className="flex items-center justify-between gap-3 border-t border-[#173f35]/10 px-2 pt-3">
                  <button
                    type="button"
                    onClick={startListening}
                    disabled={isListening}
                    className={`grid h-11 w-11 place-items-center rounded-full text-lg shadow-sm transition ${
                      isListening
                        ? "animate-listening-ring bg-[#dd5a3f] text-white"
                        : "bg-white hover:scale-105"
                    }`}
                    aria-label={isListening ? "Listening" : "Use microphone"}
                  >
                    {isListening ? "●" : "🎙"}
                  </button>

                  <span className="text-xs font-bold text-[#718078]">
                    {isListening
                      ? "Listening—describe the word now..."
                      : "Type your description or use the microphone"}
                  </span>
                </div>
              </div>

              <div className="mt-5">
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-xs font-black uppercase tracking-[0.16em]">
                    First letter
                  </label>

                  {firstLetter && (
                    <button
                      type="button"
                      onClick={() => setFirstLetter("")}
                      className="text-xs font-bold text-[#dd5a3f]"
                    >
                      Clear letter
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-7 gap-2 sm:grid-cols-9 lg:grid-cols-13">
                  {alphabet.map((letter) => (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => setFirstLetter(letter)}
                      className={`h-10 w-full min-w-0 rounded-xl text-sm font-black transition ${
                        firstLetter === letter
                          ? "bg-[#dd5a3f] text-white shadow-md"
                          : "bg-[#edf0e9] hover:bg-[#dfe7df]"
                      }`}
                    >
                      {letter}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={isSearching}
                className="mt-6 w-full rounded-2xl bg-[#173f35] px-6 py-4 text-sm font-black uppercase tracking-[0.14em] text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-[#205548] disabled:cursor-wait disabled:opacity-60"
              >
                {isSearching ? "Searching dictionary..." : "Find my word →"}
              </button>

              {message && (
                <p className="mt-4 text-center text-sm font-bold text-[#65756c]">
                  {message}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      <section id="result" className="bg-[#173f35] px-5 py-20 text-white lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-[#f5bd48]">
                Your word
              </p>
              <h2 className="mt-3 text-4xl font-black tracking-[-0.05em] sm:text-6xl">
                Learn it completely.
              </h2>
            </div>

            <p className="max-w-md text-sm leading-7 text-white/60">
              See the spelling, hear the pronunciation and learn how the word
              works in a real sentence.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
            <article
              key={result.word}
              className="animate-word-found rounded-[32px] bg-[#fff8df] p-7 text-[#17221b] sm:p-10"
            >
              <div className="flex flex-wrap items-start justify-between gap-5">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-[#dd5a3f]">
                    Word found
                  </p>
                  <h3 className="mt-2 text-5xl font-black capitalize tracking-[-0.06em] sm:text-7xl">
                    {result.word}
                  </h3>
                </div>

                <button
                  onClick={() => speak(result.word)}
                  className="rounded-full bg-[#f5bd48] px-5 py-3 text-sm font-black transition hover:scale-105"
                >
                  🔊 Hear word
                </button>
              </div>

              <div className="mt-8 rounded-2xl border border-[#173f35]/10 bg-white/70 p-5">
                <p className="text-xs font-black uppercase tracking-[0.17em] text-[#65756c]">
                  Spell it
                </p>
                <div
                  key={`spelling-${result.word}`}
                  className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-3 text-xl font-black tracking-[0.12em] text-[#173f35] sm:text-3xl"
                  aria-label={`${result.word} spelled letter by letter`}
                >
                  {spelledLetters.map((letter, index) => (
                    <span key={`${letter}-${index}`} className="flex items-center gap-2">
                      <span
                        className="animate-letter inline-block"
                        style={{ animationDelay: `${index * 80}ms` }}
                      >
                        {letter}
                      </span>

                      {index < spelledLetters.length - 1 && (
                        <span
                          className="animate-letter text-[#dd5a3f]/50"
                          style={{ animationDelay: `${index * 80 + 40}ms` }}
                          aria-hidden="true"
                        >
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() =>
                    speak(result.word.toUpperCase().split("").join(" "), true)
                  }
                  className="mt-4 text-sm font-black text-[#dd5a3f]"
                >
                  Hear it letter by letter →
                </button>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-[#65756c]">
                    Pronunciation
                  </p>
                  <p className="mt-2 text-lg font-black">
                    {result.pronunciation}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-[#65756c]">
                    Syllables
                  </p>
                  <p className="mt-2 text-lg font-black">{result.syllables}</p>
                </div>
              </div>
            </article>

            <div key={`details-${result.word}`} className="grid gap-5">
              <article
                className="animate-fade-up rounded-[28px] bg-white/10 p-7"
                style={{ animationDelay: "120ms" }}
              >
                <p className="text-xs font-black uppercase tracking-[0.17em] text-[#8fc3b5]">
                  Meaning
                </p>
                <p className="mt-4 text-xl font-bold leading-8">
                  {result.meaning}
                </p>
              </article>

              <article
                className="animate-fade-up rounded-[28px] bg-[#dd5a3f] p-7"
                style={{ animationDelay: "240ms" }}
              >
                <p className="text-xs font-black uppercase tracking-[0.17em] text-white/70">
                  Example sentence
                </p>
                <p className="mt-4 text-xl font-bold leading-8">
                  “{result.example}”
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="bg-[#f7f4ed] px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-center text-xs font-black uppercase tracking-[0.22em] text-[#dd5a3f]">
            Simple by design
          </p>

          <h2 className="mx-auto mt-3 max-w-2xl text-center text-4xl font-black tracking-[-0.05em] sm:text-6xl">
            Three steps to the right word.
          </h2>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              {
                number: "01",
                title: "Describe it",
                text: "Tell Lexryspell what the word means or anything you remember about it.",
              },
              {
                number: "02",
                title: "Discover it",
                text: "Use clues such as the first letter to narrow down and find the correct word.",
              },
              {
                number: "03",
                title: "Spell it",
                text: "Hear its pronunciation, see every letter and practise using it in a sentence.",
              },
            ].map((step) => (
              <article
                key={step.number}
                className="rounded-[28px] border border-[#173f35]/10 bg-white p-7 shadow-sm"
              >
                <span className="text-4xl font-black text-[#f5bd48]">
                  {step.number}
                </span>
                <h3 className="mt-6 text-2xl font-black">{step.title}</h3>
                <p className="mt-3 leading-7 text-[#65756c]">{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-[#173f35]/10 bg-[#f7f4ed] px-5 py-8 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-sm font-bold text-[#65756c] sm:flex-row">
          <p>© 2026 Lexryspell. Find the word.</p>
          <a
            href="https://cinryvan.vercel.app"
            target="_blank"
            rel="noreferrer"
            className="text-[#173f35] hover:text-[#dd5a3f]"
          >
            A companion to Cinryvan ↗
          </a>
        </div>
      </footer>
    </main>
  );
}