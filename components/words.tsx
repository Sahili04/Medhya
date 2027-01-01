"use client";
import { useState } from "react";

export type Word = { word: string; meaning_en: string; meaning_hi: string | null; grammar: string | null; sandhi: string | null };

export function Words({ words }: { words: Word[] }) {
  const [i, setI] = useState(0);
  const w = words[i];
  return (
    <div>
      <div className="flex flex-wrap gap-2" lang="sa">
        {words.map((x, n) => (
          <button key={n} className="chip text-lg" aria-pressed={n === i} onClick={() => setI(n)}>
            {x.word}
          </button>
        ))}
      </div>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 rounded-2xl border border-rule bg-gradient-to-br from-[#fcfaf4] to-[#eef5eb] p-5" aria-live="polite">
        <dt className="text-xs font-bold uppercase tracking-wider text-fade self-center">Word</dt>
        <dd className="deva text-2xl font-bold text-forest">{w.word}</dd>
        <dt className="text-xs font-bold uppercase tracking-wider text-fade self-center">English</dt>
        <dd className="font-semibold text-ink">{w.meaning_en}</dd>
        {w.meaning_hi && (
          <>
            <dt className="text-xs font-bold uppercase tracking-wider text-fade self-center">Hindi</dt>
            <dd className="text-ink" lang="hi">{w.meaning_hi}</dd>
          </>
        )}
        {w.grammar && (
          <>
            <dt className="text-xs font-bold uppercase tracking-wider text-fade self-center">Grammar</dt>
            <dd className="text-sm text-fade">{w.grammar}</dd>
          </>
        )}
        {w.sandhi && (
          <>
            <dt className="text-xs font-bold uppercase tracking-wider text-fade self-center">Sandhi</dt>
            <dd className="deva text-lg text-emerald">{w.sandhi}</dd>
          </>
        )}
      </dl>
    </div>
  );
}
