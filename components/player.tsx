"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { previewRound, submitExercise } from "@/app/actions/practice";
import type { ItemKind, Response, Round } from "@/lib/exercises";
import { Buddy, Petals } from "./buddy";
import { Reward } from "./reward";

type Result = Awaited<ReturnType<typeof submitExercise>>;

export function Player({ kind, id, type, seed, rounds, back, retry, next }: {
  kind: ItemKind; id: string; type: string; seed: number; rounds: Round[]; back: string; retry: string; next: { href: string; label: string } | null;
}) {
  const [at, setAt] = useState(0);
  const [responses, setResponses] = useState<Response[]>([]);
  const [current, setCurrent] = useState<Response | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [feedback, setFeedback] = useState<Result["results"][number] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const started = useRef(Date.now());
  const round = rounds[at];
  const last = at === rounds.length - 1;

  // Checking one round asks the server with only that round filled in; nothing is recorded until the end.
  async function check() {
    setBusy(true);
    setError("");
    const all = [...responses, current!];
    try {
      const seconds = Math.round((Date.now() - started.current) / 1000);
      if (last) {
        const r = await submitExercise({ kind, id, type, seed, seconds, responses: all });
        setResult(r);
        setFeedback(r.results[at]);
      } else {
        setFeedback((await previewRound({ kind, id, type, seed, round: at, response: current! })));
      }
      setResponses(all);
    } catch (e) {
      console.error(e);
      setError("Your answer could not be checked or saved. Check your connection and try again.");
    }
    setBusy(false);
  }
  const [finished, setFinished] = useState(false);
  function advance() {
    if (last) return setFinished(true);
    setAt(at + 1);
    setCurrent(null);
    setFeedback(null);
  }

  if (finished && result)
    return (
      <div className="pop text-center" role="status">
        {result.score >= 80 && <Petals />}
        <Buddy mood={result.score >= 80 ? "cheer" : result.score >= 50 ? "happy" : "think"} className="mx-auto size-40" />
        <h2 className="text-3xl">{result.score}% correct</h2>
        <p>{result.score >= 80 ? "Beautifully done!" : result.score >= 50 ? "Good going. One more round will fix it." : "This one is tricky. Read it again and we'll retry."}</p>
        <Reward reward={result.reward} />
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          {next && <Link className="btn" href={next.href}>{next.label}</Link>}
          <a className="btn btn-quiet" href={retry}>Try again</a>
          <Link className="btn btn-quiet" href={back}>Back to the lesson</Link>
        </div>
      </div>
    );

  return (
    <div>
      <div className="h-2 rounded-full bg-sage" aria-label={`Question ${at + 1} of ${rounds.length}`}>
        <div className="h-2 rounded-full bg-moss transition-all" style={{ width: `${(100 * (at + (feedback ? 1 : 0))) / rounds.length}%` }} />
      </div>
      <fieldset disabled={!!feedback || busy} className="mt-6">
        <RoundView key={at} round={round} onChange={setCurrent} />
      </fieldset>
      {error && <p role="alert" className="mt-3 text-rubric">{error}</p>}
      {feedback ? (
        <div role="status" className={`pop mt-5 rounded-lg border-l-4 bg-sheet p-4 ${feedback.score === 100 ? "border-moss" : "border-rubric"}`}>
          <Buddy mood={feedback.score === 100 ? "cheer" : "think"} className="float-right size-16" />
          <p className="font-bold">{round.kind === "card" ? "Noted" : feedback.score === 100 ? "✓ Correct" : feedback.score > 0 ? `${feedback.score}% right` : "✗ Not yet"}</p>
          {feedback.score < 100 && round.kind !== "card" && <p className="deva mt-1 whitespace-pre-line text-lg">{feedback.answer}</p>}
          <button className="btn mt-3" onClick={advance}>{last ? "See result" : "Continue"}</button>
        </div>
      ) : (
        <button className="btn mt-5" disabled={current === null || busy} onClick={check}>{busy ? "Checking…" : "Check"}</button>
      )}
    </div>
  );
}

function RoundView({ round, onChange }: { round: Round; onChange: (r: Response | null) => void }) {
  if (round.kind === "slots") return <Slots round={round} onChange={onChange} />;
  if (round.kind === "match") return <Match round={round} onChange={onChange} />;
  if (round.kind === "choice") return <Choice round={round} onChange={onChange} />;
  if (round.kind === "card") return <Card round={round} onChange={onChange} />;
  return (
    <label className="block">
      <span className="mb-2 block text-lg">{round.prompt}</span>
      <textarea className="field deva text-xl" rows={4} onChange={(e) => onChange(e.target.value.trim() ? e.target.value : null)} />
    </label>
  );
}

function Slots({ round, onChange }: { round: Extract<Round, { kind: "slots" }>; onChange: (r: Response | null) => void }) {
  const count = round.lines.flat().filter((w) => w === null).length;
  const [placed, setPlaced] = useState<number[]>([]);
  function set(next: number[]) {
    setPlaced(next);
    onChange(next.length === count ? next.map((i) => round.bank[i]) : null);
  }
  let slot = 0;
  return (
    <>
      <p className="mb-3 text-lg">{round.prompt}</p>
      <div className="folio deva text-center text-xl" lang="sa">
        {round.lines.map((line, l) => (
          <p key={l} className="flex flex-wrap items-center justify-center gap-2 py-1">
            {line.map((word, i) => {
              if (word !== null) return <span key={i}>{word}</span>;
              const n = slot++;
              const chosen = placed[n];
              return chosen === undefined
                ? <span key={i} className="inline-block h-9 w-20 border-b-2 border-moss" aria-label="blank" />
                : <button key={i} type="button" className="chip" onClick={() => set(placed.filter((_, k) => k !== n))} title="Remove">{round.bank[chosen]}</button>;
            })}
          </p>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2" lang="sa">
        {round.bank.map((word, i) => (
          <button type="button" key={i} className={`chip text-lg ${placed.includes(i) ? "invisible" : ""}`} onClick={() => set([...placed, i])}>{word}</button>
        ))}
      </div>
    </>
  );
}

function Choice({ round, onChange }: { round: Extract<Round, { kind: "choice" }>; onChange: (r: Response | null) => void }) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <>
      <p className="mb-3 text-lg">{round.prompt}</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {round.image && <img src={round.image} alt="Herb to identify" className="mb-4 max-h-72 rounded-lg" />}
      <div className="grid gap-2">
        {round.options.map((o, i) => (
          <button type="button" key={i} className="chip text-left" aria-pressed={pick === i} onClick={() => { setPick(i); onChange(i); }}>{o}</button>
        ))}
      </div>
    </>
  );
}

function Match({ round, onChange }: { round: Extract<Round, { kind: "match" }>; onChange: (r: Response | null) => void }) {
  const [picks, setPicks] = useState<number[]>(round.left.map(() => -1));
  return (
    <>
      <p className="mb-3 text-lg">{round.prompt}</p>
      <div className="rows">
        {round.left.map((l, i) => (
          <label key={i} className="grid items-center gap-2 sm:grid-cols-2">
            <span className="deva text-xl">{l}</span>
            <select className="field" value={picks[i]} onChange={(e) => {
              const next = picks.map((p, k) => (k === i ? +e.target.value : p));
              setPicks(next);
              onChange(next.every((p) => p >= 0) ? next : null);
            }}>
              <option value={-1} disabled>Choose</option>
              {round.right.map((r, k) => <option key={k} value={k}>{r}</option>)}
            </select>
          </label>
        ))}
      </div>
    </>
  );
}

function Card({ round, onChange }: { round: Extract<Round, { kind: "card" }>; onChange: (r: Response | null) => void }) {
  const [open, setOpen] = useState(false);
  const [knew, setKnew] = useState<number | null>(null);
  return (
    <div className="folio text-center">
      <p className="deva text-2xl">{round.front}</p>
      {!open ? <button type="button" className="btn btn-quiet mt-3" onClick={() => setOpen(true)}>Turn over</button> : (
        <div className="pop mt-2">
          {round.back.map((b, i) => <p key={i}>{b}</p>)}
          <div className="mt-3 flex justify-center gap-2">
            {["Still learning", "I knew it"].map((label, i) => (
              <button type="button" key={i} className="chip" aria-pressed={knew === i} onClick={() => { setKnew(i); onChange(i); }}>{label}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
