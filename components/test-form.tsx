"use client";
import { useEffect, useRef, useState } from "react";

type Q = { id: string; type: string; prompt: string; options: string[] | null; marks: number };

export function TestForm({ action, testId, questions, deadline }: { action: (f: FormData) => void; testId: string; questions: Q[]; deadline: number }) {
  const [left, setLeft] = useState<number | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const sent = useRef(false);
  useEffect(() => {
    const tick = () => {
      const s = Math.max(0, Math.round((deadline - Date.now()) / 1000));
      setLeft(s);
      if (s === 0 && !sent.current) { sent.current = true; form.current?.requestSubmit(); }
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [deadline]);
  return (
    <form ref={form} action={action} onSubmit={() => (sent.current = true)}>
      <input type="hidden" name="id" value={testId} />
      <p className="sticky top-0 z-10 -mx-4 bg-paper px-4 py-2 font-bold tabular-nums" role="timer">
        {left === null ? "" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} left`}
      </p>
      <ol className="rows">
        {questions.map((q, i) => (
          <li key={q.id}>
            <fieldset>
              <legend className="mb-2">{i + 1}. {q.prompt} <span className="text-sm text-fade">({q.marks} {q.marks === 1 ? "mark" : "marks"})</span></legend>
              {q.type === "mcq"
                ? q.options!.map((o) => <label key={o} className="deva mb-1 flex gap-2"><input type="radio" name={q.id} value={o} />{o}</label>)
                : <textarea className="field deva text-xl" name={q.id} rows={2} aria-label={`Answer to question ${i + 1}`} />}
            </fieldset>
          </li>
        ))}
      </ol>
      <button className="btn mt-4">Submit test</button>
    </form>
  );
}
