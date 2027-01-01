"use client";
import { useRef, useState } from "react";

/** Faculty recordings when present; otherwise a clearly labelled computer voice. */
export function Listen({ label, url, text }: { label: string; url?: string | null; text: string }) {
  const [rate, setRate] = useState(1);
  const [repeat, setRepeat] = useState(false);
  const [note, setNote] = useState("");
  const audio = useRef<HTMLAudioElement>(null);

  function speak() {
    if (!("speechSynthesis" in window)) return setNote("This browser cannot read text aloud.");
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[।॥]/g, ", "));
    u.lang = "hi-IN";
    u.rate = rate * 0.85;
    speechSynthesis.speak(u);
  }
  const speed = (
    <label className="text-sm">Speed{" "}
      <select className="rounded border border-rule bg-sheet p-1" value={rate} onChange={(e) => { setRate(+e.target.value); if (audio.current) audio.current.playbackRate = +e.target.value; }}>
        {[0.5, 0.75, 1, 1.25].map((r) => <option key={r} value={r}>{r}×</option>)}
      </select>
    </label>
  );
  return (
    <div className="my-2 flex flex-wrap items-center gap-3">
      <span className="w-20 font-medium">{label}</span>
      {url ? (
        <>
          <audio ref={audio} controls preload="none" src={url} loop={repeat} onPlay={(e) => (e.currentTarget.playbackRate = rate)} />
          <label className="text-sm"><input type="checkbox" checked={repeat} onChange={(e) => setRepeat(e.target.checked)} /> Repeat</label>
          {speed}
        </>
      ) : (
        <>
          <button className="btn btn-quiet" onClick={speak}>Play computer voice</button>
          {speed}
        </>
      )}
      {note && <span role="status" className="text-sm text-rubric">{note}</span>}
    </div>
  );
}
