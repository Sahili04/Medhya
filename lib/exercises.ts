// Builds exercises from content and grades them. Runs on the server so answers
// are not sent to the browser before the student responds.
import { compare } from "./compare.ts";

export type ItemKind = "shloka" | "herb" | "classification";
export type Question = { prompt: string; options: string[]; correct_index: number; explanation?: string | null };
export type ShlokaData = {
  kind: "shloka"; imported?: boolean; title: string; reference: string; devanagari: string; transliteration: string | null;
  words: { word: string; meaning_en: string }[]; questions: Question[];
};
export type HerbData = {
  kind: "herb"; herb: Herb; others: Herb[]; questions: Question[];
};
export type Herb = { sanskrit_name: string; botanical_name: string; common_name: string | null; image_url: string | null; props: Record<string, string> };
export type ClassData = {
  kind: "classification"; title: string; total_count: string | null; types: { name: string; description: string }[]; questions: Question[];
};
export type ItemData = ShlokaData | HerbData | ClassData;

export type Round =
  | { kind: "slots"; prompt: string; lines: (string | null)[][]; bank: string[] }
  | { kind: "choice"; prompt: string; options: string[]; image?: string }
  | { kind: "match"; prompt: string; left: string[]; right: string[] }
  | { kind: "type"; prompt: string }
  | { kind: "card"; front: string; back: string[] };
export type Response = string[] | number[] | number | string;
type Keyed = { round: Round; grade: (r: Response) => { score: number; answer: string } };

export const EXERCISE_NAMES: Record<string, string> = {
  lines: "Line by line", match: "Match the words", meaning: "Meaning quiz", arrange: "Arrange the verse",
  reconstruct: "Rebuild from phrases", fill: "Fill in the blanks", complete: "Complete the verse",
  recall: "Write from memory", flashcard: "Flashcards", quiz: "Quiz",
};

export function exerciseTypes(d: ItemData): string[] {
  if (d.kind === "shloka") {
    const t = ["lines"];
    if (d.words.length >= 3) t.push("match");
    if (d.questions.length || (!d.imported && d.words.length >= 4)) t.push("meaning");
    t.push("arrange", "reconstruct", "fill");
    if (verseLines(d.devanagari).length > 1) t.push("complete");
    t.push("recall");
    return t;
  }
  if (d.kind === "herb") return ["flashcard", "quiz", ...(d.others.length >= 2 ? ["match"] : []), "recall"];
  return d.types.length >= 2 ? ["flashcard", "match", "quiz", "recall"] : ["quiz"];
}

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle<T>(list: T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a.length > 1 && a.every((v, i) => v === list[i])) a.push(a.shift()!);
  return a;
}

export const verseLines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);
export const verseWords = (line: string) => line.replace(/[।॥|]/g, " ").split(/\s+/).filter(Boolean);

const percent = (hits: number, total: number) => (total ? Math.round((100 * hits) / total) : 0);

function slots(prompt: string, lines: string[][], hide: (line: number, i: number) => boolean, rand: () => number): Keyed {
  const answers: string[] = [];
  const template = lines.map((words, l) => words.map((w, i) => (hide(l, i) ? (answers.push(w), null) : w)));
  return {
    round: { kind: "slots", prompt, lines: template, bank: shuffle(answers, rand) },
    grade: (r) => ({
      score: percent(answers.filter((a, i) => (r as string[])[i] === a).length, answers.length),
      answer: lines.map((l) => l.join(" ")).join("\n"),
    }),
  };
}

function choice(prompt: string, correct: string, wrong: string[], rand: () => number, note?: string | null, image?: string): Keyed {
  const options = shuffle([correct, ...shuffle([...new Set(wrong)].filter((w) => w !== correct), rand).slice(0, 3)], rand);
  return {
    round: { kind: "choice", prompt, options, image },
    grade: (r) => ({ score: options[r as number] === correct ? 100 : 0, answer: note ? `${correct}. ${note}` : correct }),
  };
}

function match(prompt: string, pairs: [string, string][], rand: () => number): Keyed {
  const right = shuffle(pairs.map((p) => p[1]), rand);
  return {
    round: { kind: "match", prompt, left: pairs.map((p) => p[0]), right },
    grade: (r) => ({
      score: percent(pairs.filter((p, i) => right[(r as number[])[i]] === p[1]).length, pairs.length),
      answer: pairs.map((p) => `${p[0]} = ${p[1]}`).join("\n"),
    }),
  };
}

const typed = (prompt: string, accepted: string[]): Keyed => ({
  round: { kind: "type", prompt },
  grade: (r) => ({ score: Math.max(...accepted.map((a) => compare(a, String(r)).score)), answer: accepted[0] }),
});

const card = (front: string, back: string[]): Keyed => ({
  round: { kind: "card", front, back },
  // Self-rated, so it earns recognition only.
  grade: (r) => ({ score: r === 1 ? 100 : 40, answer: back.join(". ") }),
});

const authored = (q: Question[], rand: () => number) =>
  q.map((x) => choice(x.prompt, x.options[x.correct_index], x.options, rand, x.explanation));

export function buildExercise(data: ItemData, type: string, seed: number): Keyed[] {
  if (!exerciseTypes(data).includes(type)) throw new Error("That exercise is not available for this item");
  const rand = rng(seed);

  if (data.kind === "shloka") {
    const lines = verseLines(data.devanagari).map(verseWords);
    const total = lines.flat().length;
    switch (type) {
      case "lines":
        return lines.map((words, i) => slots(`Line ${i + 1}: read it above, then put it back together.`, [words], () => true, rand));
      case "arrange":
        return [slots("Put the whole verse in order.", lines, () => true, rand)];
      case "reconstruct": {
        const phrases = lines.flatMap((w) => [w.slice(0, Math.ceil(w.length / 2)).join(" "), w.slice(Math.ceil(w.length / 2)).join(" ")]).filter(Boolean);
        return [slots("Rebuild the verse from its phrases.", phrases.map((p) => [p]), () => true, rand)];
      }
      case "fill": {
        const flat = shuffle(Array.from({ length: total }, (_, i) => i), rand).slice(0, Math.max(2, Math.round(total * 0.35)));
        const hidden = new Set(flat);
        const offsets = lines.map((_, l) => lines.slice(0, l).flat().length);
        return [slots("Fill the blanks.", lines, (l, i) => hidden.has(offsets[l] + i), rand)];
      }
      case "complete":
        return [slots("Complete the verse.", lines, (l) => l > 0, rand)];
      case "match": {
        const pairs = shuffle(data.words.filter((w) => w.meaning_en !== "not in dictionary"), rand).filter((w, i, a) => a.findIndex((x) => x.meaning_en === w.meaning_en) === i).slice(0, 5);
        return [match("Match each word to its meaning.", pairs.map((w) => [w.word, w.meaning_en]), rand)];
      }
      case "meaning":
        return data.questions.length
          ? authored(data.questions, rand)
          : shuffle(data.words, rand).slice(0, 4).map((w) =>
              choice(`What does ${w.word} mean here?`, w.meaning_en, data.words.map((x) => x.meaning_en), rand));
      default: // recall
        return [typed(`Write the verse from memory: ${data.title}, ${data.reference}. Devanagari or transliteration.`,
          [data.devanagari, ...(data.transliteration ? [data.transliteration] : [])])];
    }
  }

  if (data.kind === "herb") {
    const h = data.herb;
    if (type === "flashcard")
      return [card(h.sanskrit_name, [h.botanical_name, h.common_name ?? "", ...Object.entries(h.props).map(([k, v]) => `${k}: ${v}`)].filter(Boolean))];
    if (type === "recall") return [typed(`Write the botanical name of ${h.sanskrit_name}.`, [h.botanical_name])];
    if (type === "match")
      return [match("Match Sanskrit and botanical names.",
        [h, ...shuffle(data.others, rand).slice(0, 3)].map((x) => [x.sanskrit_name, x.botanical_name]), rand)];
    const all = [h, ...data.others];
    const q = [choice(`Botanical name of ${h.sanskrit_name}?`, h.botanical_name, all.map((x) => x.botanical_name), rand)];
    if (h.image_url) q.unshift(choice("Which herb is shown?", h.sanskrit_name, all.map((x) => x.sanskrit_name), rand, null, h.image_url));
    for (const [k, v] of Object.entries(h.props))
      if (new Set(all.map((x) => x.props[k]).filter(Boolean)).size >= 2)
        q.push(choice(`${k[0].toUpperCase() + k.slice(1)} of ${h.sanskrit_name}?`, v, all.map((x) => x.props[k]).filter(Boolean), rand));
    return [...q, ...authored(data.questions, rand)];
  }

  if (type === "flashcard") return data.types.map((t) => card(t.name, [t.description]));
  if (type === "match")
    return [match("Match each type to its description.", shuffle(data.types, rand).slice(0, 6).map((t) => [t.name, t.description]), rand)];
  if (type === "recall")
    return [typed(`Name all ${data.types.length} types of ${data.title} in order, separated by spaces.`, [data.types.map((t) => t.name).join(" ")])];
  const generated = data.types.length < 2 ? [] : shuffle(data.types, rand).slice(0, 4).map((t) =>
    choice(`Which type is this: ${t.description}?`, t.name, data.types.map((x) => x.name), rand));
  return [...authored(data.questions, rand), ...generated];
}

export function gradeExercise(data: ItemData, type: string, seed: number, responses: Response[]) {
  const results = buildExercise(data, type, seed).map((k, i) => k.grade(responses[i] ?? ""));
  return { score: percent(results.reduce((s, r) => s + r.score / 100, 0), results.length), results };
}
