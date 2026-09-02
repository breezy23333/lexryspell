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

type SearchMode = "meaning" | "spelling";

export default function Home() {
  const [query, setQuery] = useState("");
  const [searchMode, setSearchMode] = useState<SearchMode>("meaning");
  const [firstLetter, setFirstLetter] = useState("");
  const [result, setResult] = useState<WordResult>(words[0]);
  const [message, setMessage] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [suggestions, setSuggestions] = useState<
    Array<{
      word: string;
      definition: string | null;
    }>
  >([]);

  const spelledLetters = useMemo(
    () => result.word.toUpperCase().split(""),
    [result.word],
  );

async function findWord(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  if (searchMode === "spelling" && !query.trim()) {
    setMessage("Type the word the way you think it is spelled or sounds.");
    return;
  }

  if (searchMode === "meaning" && !query.trim() && !firstLetter) {
    setMessage("Describe the word or select its first letter.");
    return;
  }

  try {
    setIsSearching(true);
    setMessage(
      searchMode === "spelling"
        ? "Checking the spelling..."
        : "Searching the English dictionary...",
    );

    const params = new URLSearchParams({ mode: searchMode });

    if (query.trim()) {
      params.set("q", query.trim());
    }

    if (searchMode === "meaning" && firstLetter) {
      params.set("letter", firstLetter.toLowerCase());
    }

    const response = await fetch(`/api/words?${params.toString()}`);
    const data = (await response.json()) as WordSearchResponse;

    if (!response.ok) {
      throw new Error(data.error || "The word search failed.");
    }

    if (!data.result) {
      setSuggestions([]);
      setMessage(
        data.message ||
          (searchMode === "spelling"
            ? "No spelling match was found. Try typing how the word sounds."
            : "No matching word was found. Try describing it differently."),
      );
      return;
    }

    updateDisplayedWord(data.result, data.matches);
  } catch (error) {
    setSuggestions([]);
    setMessage(
      error instanceof Error
        ? error.message
        : "Lexryspell could not search for that word.",
    );
  } finally {
    setIsSearching(false);
  }
}  

function updateDisplayedWord(
  apiResult: ApiWordResult,
  matches: WordSearchResponse["matches"] = [],
) {
  const pronunciation =
    apiResult.pronunciation && !/\d/.test(apiResult.pronunciation)
      ? apiResult.pronunciation
      : "Press “Hear word” to listen";

  setResult({
    word: apiResult.word,
    pronunciation,
    syllables: apiResult.syllableCount
      ? `${apiResult.syllableCount} syllable${
          apiResult.syllableCount === 1 ? "" : "s"
        }`
      : "Not available",
    meaning: apiResult.meaning,
    example: apiResult.example,
    clues: [],
  });

  setSuggestions(
    matches
      .filter(
        (match) =>
          match.word.toLowerCase() !== apiResult.word.toLowerCase(),
      )
      .slice(0, 7),
  );

  setMessage(`We found “${apiResult.word}”.`);

  window.setTimeout(() => {
    document
      .getElementById("result")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 100);
}

async function chooseSuggestion(word: string) {
  try {
    setIsSearching(true);
    setMessage(`Opening “${word}”...`);

    const response = await fetch(
      `/api/words?exact=${encodeURIComponent(word)}`,
    );

    const data = (await response.json()) as WordSearchResponse;

    if (!response.ok || !data.result) {
      throw new Error(data.error || `Could not open “${word}”.`);
    }

    setQuery(word);
    setFirstLetter(word.charAt(0).toUpperCase());

    updateDisplayedWord(data.result, suggestions);
  } catch (error) {
    setMessage(
      error instanceof Error
        ? error.message
        : "Lexryspell could not open that suggestion.",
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
    setMessage(
      searchMode === "spelling"
        ? "Listening... say the word you cannot spell."
        : "Listening... describe the word you are looking for.",
    );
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
                Find it. Spell it.
              </small>
            </span>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-bold md:flex">
            <a href="#finder" className="hover:text-[#dd5a3f]">
              Word finder
            </a>

            <a
              href="/word-finder-by-description"
              className="hover:text-[#dd5a3f]"
            >
              Find by description
            </a>

            <a href="#result" className="hover:text-[#dd5a3f]">
              Spelling help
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

        <div className="relative mx-auto grid min-h-[760px] max-w-[1440px] items-center gap-10 px-5 py-16 lg:grid-cols-[0.72fr_1.28fr] lg:px-8">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#173f35]/10 bg-white/80 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-[#355d51] shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#dd5a3f]" />
              Find a forgotten word or fix its spelling
            </div>

            <h1 className="max-w-2xl text-5xl font-black leading-[0.94] tracking-[-0.065em] sm:text-6xl lg:text-[68px] xl:text-[76px]">
              Find the word.
              <br />
              Fix the spelling.
              <br />
              <span className="text-[#dd5a3f]">Learn it.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base font-medium leading-8 text-[#5c6c63] sm:text-lg">
              Cannot remember a word—or know the word but cannot spell it?
              Describe what it means or type it the way it sounds. Lexryspell
              finds the right word, shows the correct spelling and teaches you
              how to use it.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              {["Describe the meaning", "Type how it sounds", "Learn every letter"].map(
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
              WORD FINDER + SPELLING
            </div>

            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#dd5a3f]">
              Choose how Lexryspell can help
            </p>

            <h2 className="mt-3 text-3xl font-black tracking-[-0.04em]">
              {searchMode === "meaning"
                ? "What word are you trying to remember?"
                : "What word are you trying to spell?"}
            </h2>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setSearchMode("meaning");
                  setQuery("");
                  setMessage("");
                }}
                className={`rounded-[22px] border-2 p-4 text-left transition ${
                  searchMode === "meaning"
                    ? "border-[#173f35] bg-[#173f35] text-white shadow-lg"
                    : "border-[#173f35]/10 bg-white/70 hover:border-[#173f35]/35"
                }`}
                aria-pressed={searchMode === "meaning"}
              >
                <span className={`text-[10px] font-black uppercase tracking-[0.18em] ${
                  searchMode === "meaning" ? "text-[#f5bd48]" : "text-[#dd5a3f]"
                }`}>
                  I forgot the word
                </span>
                <strong className="mt-2 block text-base font-black">
                  Find by meaning
                </strong>
                <span className={`mt-1 block text-xs font-semibold leading-5 ${
                  searchMode === "meaning" ? "text-white/60" : "text-[#65756c]"
                }`}>
                  Describe what it means or what you remember.
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSearchMode("spelling");
                  setFirstLetter("");
                  setQuery("");
                  setMessage("");
                }}
                className={`rounded-[22px] border-2 p-4 text-left transition ${
                  searchMode === "spelling"
                    ? "border-[#dd5a3f] bg-[#dd5a3f] text-white shadow-lg"
                    : "border-[#173f35]/10 bg-white/70 hover:border-[#dd5a3f]/40"
                }`}
                aria-pressed={searchMode === "spelling"}
              >
                <span className={`text-[10px] font-black uppercase tracking-[0.18em] ${
                  searchMode === "spelling" ? "text-[#fff4c7]" : "text-[#dd5a3f]"
                }`}>
                  I cannot spell it
                </span>
                <strong className="mt-2 block text-base font-black">
                  Correct my spelling
                </strong>
                <span className={`mt-1 block text-xs font-semibold leading-5 ${
                  searchMode === "spelling" ? "text-white/70" : "text-[#65756c]"
                }`}>
                  Type the word the way you think it sounds.
                </span>
              </button>
            </div>

            <form onSubmit={findWord} className="mt-5">
              <div className="rounded-[26px] border-2 border-[#173f35]/10 bg-[#f7f4ed] p-3 transition focus-within:border-[#173f35]">
                <label className="block px-3 pb-1 text-[10px] font-black uppercase tracking-[0.16em] text-[#65756c]">
                  {searchMode === "meaning"
                    ? "Describe the word"
                    : "Type your spelling attempt"}
                </label>
                <textarea
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  rows={5}
                  placeholder={
                    searchMode === "meaning"
                      ? "Example: A large animal with a trunk that starts with E..."
                      : "Example: definately, resturant, tommorow..."
                  }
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
                      ? searchMode === "meaning"
                        ? "Listening—describe the word now..."
                        : "Listening—say the word now..."
                      : searchMode === "meaning"
                        ? "Type a description or use the microphone"
                        : "Type it how it sounds or use the microphone"}
                  </span>
                </div>
              </div>

              {searchMode === "meaning" ? (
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
              ) : (
                <div className="mt-5 rounded-2xl border border-[#dd5a3f]/20 bg-[#fff4e8] p-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#dd5a3f]">
                    It does not need to be correct
                  </p>
                  <p className="mt-2 text-sm font-semibold leading-6 text-[#65756c]">
                    Enter your best attempt. Lexryspell will compare spelling,
                    sound and common word suggestions to find the likely word.
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={isSearching}
                className="mt-6 w-full rounded-2xl bg-[#173f35] px-6 py-4 text-sm font-black uppercase tracking-[0.14em] text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-[#205548] disabled:cursor-wait disabled:opacity-60"
              >
                {isSearching
                  ? searchMode === "spelling"
                    ? "Checking spelling..."
                    : "Searching dictionary..."
                  : searchMode === "spelling"
                    ? "Correct my spelling →"
                    : "Find my word →"}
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

     <section
        id="result"
        className="relative overflow-hidden bg-[#123b32] px-5 py-20 text-white lg:px-8 lg:py-28"
      >
        <div className="pointer-events-none absolute -left-32 top-32 h-80 w-80 rounded-full bg-[#f5bd48]/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-[#8fc3b5]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-12 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#f5bd48]" />
                <p className="text-xs font-black uppercase tracking-[0.22em] text-[#f5bd48]">
                  Lexryspell result
                </p>
              </div>

              <h2 className="mt-5 max-w-3xl text-4xl font-black leading-[0.95] tracking-[-0.06em] sm:text-6xl lg:text-7xl">
                Meet your
                <span className="text-[#8fc3b5]"> word.</span>
              </h2>
            </div>

            <p className="max-w-md border-l border-white/15 pl-5 text-sm font-medium leading-7 text-white/55">
              Learn what it means, how it sounds, how every letter fits together and
              how to use it correctly.
            </p>
          </div>

          <div
            key={`result-${result.word}`}
            className="grid gap-5 lg:grid-cols-[0.72fr_1.28fr]"
          >
            {/* Main word identity */}

            <article className="animate-word-found relative flex min-h-[440px] flex-col justify-between overflow-hidden rounded-[36px] bg-[#e85b3f] p-7 sm:p-10">
              <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full border-[35px] border-white/10" />
              <div className="absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-[#f5bd48]/20 blur-2xl" />

              <div className="relative">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs font-black uppercase tracking-[0.22em] text-white/70">
                    Word found
                  </p>

                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em]">
                    English
                  </span>
                </div>

                <h3 className="mt-8 break-words text-5xl font-black capitalize leading-[0.9] tracking-[-0.07em] sm:text-7xl lg:text-[78px]">
                  {result.word}
                </h3>
              </div>

              <div className="relative mt-12">
                <button
                  type="button"
                  onClick={() => speak(result.word)}
                  className="group flex w-full items-center justify-between rounded-2xl bg-[#fff8df] px-5 py-4 text-left text-[#17221b] shadow-xl hover:-translate-y-1"
                >
                  <span>
                    <span className="block text-[10px] font-black uppercase tracking-[0.18em] text-[#65756c]">
                      Pronounce
                    </span>
                    <span className="mt-1 block text-base font-black">
                      Hear the complete word
                    </span>
                  </span>

                  <span className="grid h-12 w-12 place-items-center rounded-full bg-[#f5bd48] text-xl transition group-hover:scale-110">
                    🔊
                  </span>
                </button>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/15 bg-black/10 p-4">
                    <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/55">
                      Pronunciation
                    </p>
                    <p className="mt-2 break-words text-sm font-black sm:text-base">
                      {result.pronunciation}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/15 bg-black/10 p-4">
                    <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/55">
                      Syllables
                    </p>
                    <p className="mt-2 text-sm font-black sm:text-base">
                      {result.syllables}
                    </p>
                  </div>
                </div>
              </div>
            </article>

            {/* Learning panel */}

            <div className="grid gap-5">
              <article className="animate-fade-up rounded-[36px] bg-[#fff8df] p-6 text-[#17221b] sm:p-9">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.2em] text-[#dd5a3f]">
                      Build the word
                    </p>

                    <h3 className="mt-2 text-2xl font-black tracking-[-0.04em] sm:text-3xl">
                      Letter by letter
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      speak(result.word.toUpperCase().split("").join(" "), true)
                    }
                    className="self-start rounded-full border border-[#173f35]/15 bg-white px-5 py-3 text-xs font-black text-[#173f35] shadow-sm hover:-translate-y-1 hover:border-[#dd5a3f]"
                  >
                    🔊 Play slowly
                  </button>
                </div>

                <div
                  key={`letters-${result.word}`}
                  className="mt-7 flex flex-wrap gap-2 sm:gap-3"
                  aria-label={`${result.word} spelled letter by letter`}
                >
                  {spelledLetters.map((letter, index) => (
                    <span
                      key={`${letter}-${index}`}
                      className="animate-letter grid h-12 min-w-12 place-items-center rounded-2xl border border-[#173f35]/10 bg-white px-3 text-xl font-black text-[#173f35] shadow-sm sm:h-16 sm:min-w-16 sm:text-2xl"
                      style={{ animationDelay: `${index * 75}ms` }}
                    >
                      {letter}
                    </span>
                  ))}
                </div>

                <div className="mt-7 h-px bg-[#173f35]/10" />

                <p className="mt-5 text-sm font-semibold leading-7 text-[#65756c]">
                  The word contains{" "}
                  <strong className="text-[#173f35]">
                    {spelledLetters.length} letters
                  </strong>
                  . Select “Play slowly” to hear each letter separately.
                </p>
              </article>

              <div className="grid gap-5 md:grid-cols-2">
                <article
                  className="animate-fade-up min-h-[240px] rounded-[32px] border border-white/10 bg-white/10 p-7 backdrop-blur-sm sm:p-8"
                  style={{ animationDelay: "120ms" }}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-[#8fc3b5]">
                      Meaning
                    </p>

                    <span className="grid h-10 w-10 place-items-center rounded-full bg-[#8fc3b5]/15 text-lg">
                      ≡
                    </span>
                  </div>

                  <p className="mt-8 text-lg font-bold leading-8 text-white sm:text-xl">
                    {result.meaning}
                  </p>
                </article>

                <article
                  className="animate-fade-up min-h-[240px] rounded-[32px] bg-[#f5bd48] p-7 text-[#17221b] sm:p-8"
                  style={{ animationDelay: "220ms" }}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-[#7b5410]">
                      In a sentence
                    </p>

                    <span className="grid h-10 w-10 place-items-center rounded-full bg-white/40 text-2xl font-black">
                      “
                    </span>
                  </div>

                  <p className="mt-8 text-lg font-black leading-8 sm:text-xl">
                    “{result.example}”
                  </p>
                </article>
              </div>
            </div>
          </div>

          {/* Alternative results */}

          {suggestions.length > 0 && (
            <div className="mt-7 overflow-hidden rounded-[32px] border border-white/10 bg-[#0d3028]">
              <div className="grid gap-5 border-b border-white/10 p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-end">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-[#f5bd48]">
                    Other possibilities
                  </p>

                  <h3 className="mt-2 text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                    Not the word you meant?
                  </h3>
                </div>

                <p className="max-w-sm text-sm leading-6 text-white/45">
                  Select another match to instantly open its definition and spelling.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={suggestion.word}
                    type="button"
                    onClick={() => chooseSuggestion(suggestion.word)}
                    disabled={isSearching}
                    className="group flex min-h-28 items-center justify-between gap-4 border-b border-white/10 p-6 text-left transition hover:bg-[#f5bd48] hover:text-[#173f35] sm:border-r"
                    style={{ animationDelay: `${index * 60}ms` }}
                  >
                    <span>
                      <span className="block text-lg font-black capitalize">
                        {suggestion.word}
                      </span>

                      <span className="mt-1 line-clamp-2 block text-xs font-medium leading-5 opacity-50">
                        {suggestion.definition || "Open this word"}
                      </span>
                    </span>

                    <span className="text-xl transition group-hover:translate-x-1">
                      →
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section
        id="how"
        className="relative overflow-hidden bg-[#f7f4ed] px-5 py-20 text-[#17221b] lg:px-8 lg:py-28"
      >
        <div className="absolute left-1/2 top-0 h-px w-[90%] -translate-x-1/2 bg-[#173f35]/10" />

        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-[#dd5a3f]">
                How Lexryspell works
              </p>

              <h2 className="mt-4 text-4xl font-black leading-[0.98] tracking-[-0.06em] sm:text-6xl">
                Two ways to reach
                <span className="block text-[#dd5a3f]">the right word.</span>
              </h2>
            </div>

            <p className="max-w-xl text-base font-medium leading-8 text-[#65756c] lg:justify-self-end">
              You do not need the complete word or the correct spelling. Start
              with its meaning, its first letter or your best spelling attempt.
            </p>
          </div>

          <div className="relative mt-14 grid gap-5 md:grid-cols-3">
            <div className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden h-px bg-[#173f35]/15 md:block" />

            {[
              {
                number: "01",
                symbol: "✎",
                title: "Choose your path",
                text: "Find a forgotten word by meaning, or choose spelling help when you know how it sounds.",
                background: "bg-[#173f35]",
                textColor: "text-white",
                numberColor: "text-[#f5bd48]",
              },
              {
                number: "02",
                symbol: "⌕",
                title: "Give us what you know",
                text: "Describe the meaning, select a first letter or type the word the way you think it is spelled.",
                background: "bg-[#f5bd48]",
                textColor: "text-[#17221b]",
                numberColor: "text-[#9a6510]",
              },
              {
                number: "03",
                symbol: "Aa",
                title: "Spell it correctly",
                text: "See every letter, hear the pronunciation, understand the meaning and use the word correctly.",
                background: "bg-[#dd5a3f]",
                textColor: "text-white",
                numberColor: "text-white/60",
              },
            ].map((step, index) => (
              <article
                key={step.number}
                className={`relative overflow-hidden rounded-[32px] p-7 shadow-[0_20px_60px_rgba(23,63,53,0.1)] sm:p-8 ${step.background} ${step.textColor} ${
                  index === 1 ? "md:translate-y-10" : ""
                }`}
              >
                <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full border-[28px] border-white/10" />

                <div className="relative flex items-center justify-between">
                  <span className={`text-sm font-black ${step.numberColor}`}>
                    {step.number}
                  </span>

                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15 text-xl font-black backdrop-blur-sm">
                    {step.symbol}
                  </span>
                </div>

                <div className="relative mt-20">
                  <h3 className="text-2xl font-black tracking-[-0.04em] sm:text-3xl">
                    {step.title}
                  </h3>

                  <p className="mt-4 text-sm font-semibold leading-7 opacity-70">
                    {step.text}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-16 flex justify-center md:mt-24">
            <a
              href="#finder"
              className="inline-flex items-center gap-4 rounded-full bg-[#173f35] px-6 py-3 text-sm font-black text-white shadow-xl hover:-translate-y-1 hover:bg-[#205548]"
            >
              Find another word
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#f5bd48] text-[#173f35]">
                ↑
              </span>
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#173f35]/10 bg-[#f7f4ed] px-5 py-8 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 text-sm font-bold text-[#65756c] lg:flex-row lg:items-center">
          <p>© 2026 Lex ohryspell. Find it. Spell it. Learn it.</p>

          <nav className="flex flex-wrap gap-x-5 gap-y-3">
            <a
              href="/word-finder-by-description"
              className="hover:text-[#dd5a3f]"
            >
              Find by description
            </a>

            <a
              href="/commonly-misspelled-words"
              className="hover:text-[#dd5a3f]"
            >
              Common spelling mistakes
            </a>

            <a
              href="https://cinryvan.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="text-[#173f35] hover:text-[#dd5a3f]"
            >
              A companion to Cinryvan ↗
            </a>
          </nav>
        </div>
      </footer>
    </main>
  );
}
