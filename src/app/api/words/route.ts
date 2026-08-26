import { NextRequest, NextResponse } from "next/server";

type DatamuseWord = {
  word: string;
  score?: number;
  defs?: string[];
  tags?: string[];
  numSyllables?: number;
};

type DictionaryDefinition = {
  definition?: string;
  example?: string;
};

type DictionaryMeaning = {
  partOfSpeech?: string;
  definitions?: DictionaryDefinition[];
  synonyms?: string[];
  antonyms?: string[];
};

type DictionaryPhonetic = {
  text?: string;
  audio?: string;
};

type DictionaryEntry = {
  word?: string;
  phonetic?: string;
  phonetics?: DictionaryPhonetic[];
  meanings?: DictionaryMeaning[];
};

function cleanDefinition(definition?: string) {
  if (!definition) return null;

  const separator = definition.indexOf("\t");

  return separator >= 0
    ? definition.slice(separator + 1).trim()
    : definition.trim();
}

function getPronunciation(tags?: string[]) {
  const pronunciation = tags?.find((tag) => tag.startsWith("pron:"));
  return pronunciation?.replace("pron:", "") || null;
}

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.get("q")?.trim() || "";
    const mode =
      request.nextUrl.searchParams.get("mode") === "spelling"
        ? "spelling"
        : "meaning";

    const exact =
      request.nextUrl.searchParams
        .get("exact")
        ?.trim()
        .toLowerCase() || "";

    const letter =
      request.nextUrl.searchParams
        .get("letter")
        ?.trim()
        .toLowerCase()
        .slice(0, 1) || "";

    if (!query && !letter && !exact) {
      return NextResponse.json(
        {
          error:
            mode === "spelling"
              ? "Type the word the way you think it is spelled."
              : "Describe the word or choose its first letter.",
        },
        { status: 400 },
      );
    }

    if (letter && !/^[a-z]$/.test(letter)) {
      return NextResponse.json(
        { error: "The first letter must be between A and Z." },
        { status: 400 },
      );
    }

    let candidates: Array<{
      word: string;
      score: number;
      definition: string | null;
      pronunciation: string | null;
      partOfSpeech: string | null;
      syllableCount: number | null;
    }> = [];

    if (mode === "spelling" && query && !exact) {
      const suggestionParams = new URLSearchParams({
        s: query,
        max: "12",
      });

      const suggestionResponse = await fetch(
        `https://api.datamuse.com/sug?${suggestionParams.toString()}`,
        {
          next: { revalidate: 86400 },
        },
      );

      if (!suggestionResponse.ok) {
        throw new Error(
          `Datamuse suggestions returned ${suggestionResponse.status}`,
        );
      }

      const suggestions =
        (await suggestionResponse.json()) as DatamuseWord[];

      candidates = suggestions
        .filter((item) => item.word && /^[a-zA-Z '-]+$/.test(item.word))
        .slice(0, 8)
        .map((item) => ({
          word: item.word,
          score: item.score || 0,
          definition: null,
          pronunciation: null,
          partOfSpeech: null,
          syllableCount: null,
        }));
    } else {
      const params = new URLSearchParams({
        max: "12",
        md: "dpsr",
        ipa: "1",
      });

      if (exact) {
        params.set("sp", exact);
      } else {
        if (query) {
          params.set("ml", query);
        }

        if (letter) {
          params.set("sp", `${letter}*`);
        }
      }

      const datamuseResponse = await fetch(
        `https://api.datamuse.com/words?${params.toString()}`,
        {
          next: { revalidate: 86400 },
        },
      );

      if (!datamuseResponse.ok) {
        throw new Error(`Datamuse returned ${datamuseResponse.status}`);
      }

      const datamuseWords =
        (await datamuseResponse.json()) as DatamuseWord[];

      candidates = datamuseWords
        .filter((item) => item.word && /^[a-zA-Z '-]+$/.test(item.word))
        .slice(0, 8)
        .map((item) => ({
          word: item.word,
          score: item.score || 0,
          definition: cleanDefinition(item.defs?.[0]),
          pronunciation: getPronunciation(item.tags),
          partOfSpeech:
            item.tags?.find((tag) =>
              ["n", "v", "adj", "adv", "u"].includes(tag),
            ) || null,
          syllableCount: item.numSyllables || null,
        }));
    }

    if (!candidates.length) {
      return NextResponse.json({
        query,
        letter,
        mode,
        result: null,
        matches: [],
        message:
          mode === "spelling"
            ? "No spelling match was found. Try typing the word how it sounds."
            : "No matching words were found. Try a different description.",
      });
    }

    const bestWord = candidates[0].word;

    if (mode === "spelling" && query && !exact) {
      try {
        const metadataParams = new URLSearchParams({
          sp: bestWord,
          max: "1",
          md: "dpsr",
          ipa: "1",
        });

        const metadataResponse = await fetch(
          `https://api.datamuse.com/words?${metadataParams.toString()}`,
          {
            next: { revalidate: 86400 },
          },
        );

        if (metadataResponse.ok) {
          const metadata =
            (await metadataResponse.json()) as DatamuseWord[];

          const bestMetadata = metadata[0];

          if (bestMetadata) {
            candidates[0] = {
              ...candidates[0],
              definition: cleanDefinition(bestMetadata.defs?.[0]),
              pronunciation: getPronunciation(bestMetadata.tags),
              partOfSpeech:
                bestMetadata.tags?.find((tag) =>
                  ["n", "v", "adj", "adv", "u"].includes(tag),
                ) || null,
              syllableCount: bestMetadata.numSyllables || null,
            };
          }
        }
      } catch {
        // Dictionary lookup below can still complete the result.
      }
    }

    let dictionaryEntry: DictionaryEntry | null = null;

    try {
      const dictionaryResponse = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(
          bestWord,
        )}`,
        {
          next: { revalidate: 86400 },
        },
      );

      if (dictionaryResponse.ok) {
        const dictionaryData =
          (await dictionaryResponse.json()) as DictionaryEntry[];

        dictionaryEntry = dictionaryData[0] || null;
      }
    } catch {
      dictionaryEntry = null;
    }

    const firstMeaning = dictionaryEntry?.meanings?.[0];
    const firstDefinition = firstMeaning?.definitions?.[0];

    const audio =
      dictionaryEntry?.phonetics?.find((phonetic) => phonetic.audio)?.audio ||
      null;

    const result = {
      word: dictionaryEntry?.word || bestWord,
      pronunciation:
        dictionaryEntry?.phonetic ||
        dictionaryEntry?.phonetics?.find((phonetic) => phonetic.text)?.text ||
        candidates[0].pronunciation,
      audio,
      partOfSpeech:
        firstMeaning?.partOfSpeech || candidates[0].partOfSpeech,
      meaning:
        firstDefinition?.definition ||
        candidates[0].definition ||
        "A definition is not currently available.",
      example:
        firstDefinition?.example ||
        `Try using “${bestWord}” in your own sentence.`,
      synonyms: firstMeaning?.synonyms?.slice(0, 6) || [],
      antonyms: firstMeaning?.antonyms?.slice(0, 6) || [],
      syllableCount: candidates[0].syllableCount,
    };

    return NextResponse.json({
      query,
      letter,
      mode,
      result,
      matches: candidates,
    });
  } catch (error) {
    console.error("Lexryspell word search failed:", error);

    return NextResponse.json(
      {
        error: "Lexryspell could not search for words at the moment.",
      },
      { status: 500 },
    );
  }
}