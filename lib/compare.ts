// Compares what was heard or typed against the reference verse.
// This measures TEXT match only. It says nothing about pronunciation, accent or metre.

export type WordResult = { word: string; status: "correct" | "incorrect" | "missing" | "misplaced"; heard?: string };
export type Comparison = {
  words: WordResult[];
  extra: string[];
  repeated: string[];
  completion: number; // % of reference words recited correctly, in order
  score: number; // completion minus a small penalty for extra words
  incomplete: boolean;
  suggestions: string[];
};

const NASAL_BEFORE_STOP = /(ङ्(?=[कखगघ])|ञ्(?=[चछजझ])|ण्(?=[टठडढ])|न्(?=[तथदध])|म्(?=[पफबभ]))/g;

export function normalise(text: string): string[] {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[।॥|.,;:!?'"‘’“”()\-–—ऽ\u200c\u200d0-9०-९]/g, " ")
    .replace(NASAL_BEFORE_STOP, "ं")
    .replace(/म्(?=\s|$)/g, "ं")
    .replace(/ṃ|ṁ/g, "m")
    .split(/\s+/)
    .filter(Boolean);
}

function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const up = row[j];
      row[j] = Math.min(up + 1, row[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = up;
    }
  }
  return row[b.length];
}
const similarity = (a: string, b: string) => 1 - distance(a, b) / Math.max(a.length, b.length, 1);
// A dropped visarga is common in transcripts, so it is not counted against the student.
const same = (a: string, b: string) => a === b || a.replace(/[ःḥ]$/, "") === b.replace(/[ःḥ]$/, "");

export function compare(reference: string, heard: string): Comparison {
  const ref = normalise(reference);
  const got = normalise(heard);
  const n = ref.length, m = got.length;
  // Alignment. Allows one word to be heard as two, or two as one (sandhi and word breaks).
  type Step = { di: number; dj: number; value: number };
  const best: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  const from: (Step | null)[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(null));
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= m; j++) {
      const options: Step[] = [];
      if (i) options.push({ di: 1, dj: 0, value: best[i - 1][j] });
      if (j) options.push({ di: 0, dj: 1, value: best[i][j - 1] });
      const tryMatch = (di: number, dj: number) => {
        if (i < di || j < dj) return;
        const a = ref.slice(i - di, i).join("");
        const b = got.slice(j - dj, j).join("");
        const s = same(a, b) ? 1 : similarity(a, b);
        if (s >= 0.5 && (di + dj === 2 || s >= 0.85))
          options.push({ di, dj, value: best[i - di][j - dj] + s * di + (s === 1 ? 0.01 : 0) });
      };
      tryMatch(1, 1); tryMatch(1, 2); tryMatch(2, 1);
      for (const o of options) if (!from[i][j] || o.value > best[i][j]) { best[i][j] = o.value; from[i][j] = o; }
    }

  const words: WordResult[] = ref.map((word) => ({ word, status: "missing" }));
  const unused: number[] = [];
  for (let i = n, j = m; i || j; ) {
    const { di, dj } = from[i][j]!;
    if (di && dj) {
      const a = ref.slice(i - di, i).join("");
      const b = got.slice(j - dj, j).join("");
      for (let k = i - di; k < i; k++)
        words[k] = same(a, b) ? { word: ref[k], status: "correct" } : { word: ref[k], status: "incorrect", heard: got.slice(j - dj, j).join(" ") };
    } else if (dj) unused.unshift(j - 1);
    i -= di; j -= dj;
  }

  const extra: string[] = [], repeated: string[] = [];
  for (const j of unused) {
    const moved = words.find((w) => w.status === "missing" && same(w.word, got[j]));
    if (moved) moved.status = "misplaced";
    else if (ref.some((w) => same(w, got[j]))) repeated.push(got[j]);
    else extra.push(got[j]);
  }

  const correct = words.filter((w) => w.status === "correct").length;
  const completion = n ? Math.round((100 * correct) / n) : 0;
  const score = Math.max(0, completion - Math.round((100 * (extra.length + repeated.length)) / Math.max(n, 1) / 2));
  let tail = 0;
  for (let k = n - 1; k >= 0 && words[k].status === "missing"; k--) tail++;
  const suggestions: string[] = [];
  if (tail >= 2) suggestions.push("The ending was not heard. Practise the last line on its own.");
  if (words.some((w) => w.status === "misplaced")) suggestions.push("Some words came out of order. Try the arranging exercise.");
  if (words.some((w) => w.status === "incorrect")) suggestions.push("Listen again to the words marked as different and repeat them slowly.");
  if (words.some((w, k) => w.status === "missing" && k < n - tail)) suggestions.push("Words were skipped mid-verse. Try fill in the blanks.");
  if (repeated.length) suggestions.push("Some words were repeated.");
  return { words, extra, repeated, completion, score, incomplete: tail >= 2, suggestions };
}
