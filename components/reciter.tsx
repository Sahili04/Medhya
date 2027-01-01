"use client";
import { useEffect, useRef, useState } from "react";
import { submitRecitation, type RecitationState } from "@/app/actions/practice";
import { Reward } from "./reward";

export function Reciter({ id, gemini }: { id: string; gemini: boolean }) {
  const [mode, setMode] = useState<"gemini" | "browser" | "typed">(gemini ? "gemini" : "typed");
  const [speech, setSpeech] = useState(false);
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [typedText, setTypedText] = useState("");
  const [state, setState] = useState<RecitationState>({});
  const stop = useRef<() => void>(() => {});
  const started = useRef(Date.now());

  useEffect(() => {
    const has = !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
    setSpeech(has);
    if (!gemini && has) setMode("browser");
    return () => stop.current();
  }, [gemini]);

  async function send(method: string, extra: Record<string, string | Blob>) {
    setBusy(true);
    const form = new FormData();
    form.set("id", id);
    form.set("method", method);
    form.set("seconds", String(Math.round((Date.now() - started.current) / 1000)));
    Object.entries(extra).forEach(([k, v]) => form.set(k, v));
    try {
      setState(await submitRecitation(form));
    } catch {
      setState({ error: "Your recitation could not be sent. Check your connection and try again." });
    }
    started.current = Date.now();
    setBusy(false);
  }

  async function start() {
    setState({});
    started.current = Date.now();
    if (mode === "browser") {
      const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const r = new Recognition();
      r.lang = "hi-IN";
      r.continuous = true;
      let heard = "", failed = false;
      r.onresult = (e: any) => { heard = Array.from(e.results, (x: any) => x[0].transcript).join(" "); };
      r.onerror = (e: any) => { failed = true; setState({ error: e.error === "not-allowed" ? "Allow microphone access to recite." : "Speech recognition stopped. Try again or type the verse." }); };
      r.onend = () => { setRecording(false); if (!failed) send("browser", { transcript: heard }); };
      stop.current = () => r.stop();
      r.start();
      return setRecording(true);
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { audioBitsPerSecond: 48000 });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setRecording(false);
        send("gemini", { audio: new File(chunks, "recitation", { type: recorder.mimeType }) });
      };
      const timer = setTimeout(() => recorder.state === "recording" && recorder.stop(), 180_000);
      stop.current = () => { clearTimeout(timer); if (recorder.state === "recording") recorder.stop(); };
      recorder.start();
      setRecording(true);
    } catch {
      setState({ error: "The microphone is not available. Allow access, or type the verse instead." });
    }
  }

  const r = state.result;
  const colour = { correct: "border-moss bg-sage", incorrect: "border-rubric text-rubric", missing: "border-dashed border-rubric text-fade", misplaced: "border-gold" };
  const label = { correct: "matched", incorrect: "different", missing: "not heard", misplaced: "out of order" };
  return (
    <div>
      <fieldset className="my-4 flex flex-wrap gap-4" disabled={recording || busy}>
        <legend className="sr-only">How to answer</legend>
        {gemini && <label><input type="radio" checked={mode === "gemini"} onChange={() => setMode("gemini")} /> Speak (Gemini)</label>}
        {speech && <label><input type="radio" checked={mode === "browser"} onChange={() => setMode("browser")} /> Speak (browser)</label>}
        <label><input type="radio" checked={mode === "typed"} onChange={() => setMode("typed")} /> Type it</label>
      </fieldset>
      {mode === "typed" ? (
        <>
          <label className="block">Write the verse from memory<textarea className="field deva text-xl" rows={4} value={typedText} onChange={(e) => setTypedText(e.target.value)} /></label>
          <button className="btn mt-3" disabled={busy || !typedText.trim()} onClick={() => send("typed", { transcript: typedText })}>{busy ? "Checking…" : "Check"}</button>
        </>
      ) : (
        <button className="btn" disabled={busy} onClick={() => (recording ? stop.current() : start())}>
          {busy ? "Listening back…" : recording ? "■ Stop and check" : "● Start reciting"}
        </button>
      )}
      {!gemini && !speech && <p className="mt-2 text-sm text-fade">Speech recognition is not available in this browser, so type the verse instead.</p>}
      {state.error && <p role="alert" className="mt-3 text-rubric">{state.error}</p>}
      {r && (
        <div className="section pop" role="status">
          <h2>{r.completion}% of the words matched</h2>
          <ul className="flex flex-wrap gap-2" lang="sa">
            {r.words.map((w, i) => (
              <li key={i} className={`rounded-md border px-3 py-1 text-center ${colour[w.status]}`}>
                <span className="deva text-lg">{w.word}</span>
                <span className="block text-xs">{label[w.status]}{w.heard ? `: heard ${w.heard}` : ""}</span>
              </li>
            ))}
          </ul>
          {r.repeated.length > 0 && <p className="mt-3">Repeated: <span className="deva">{r.repeated.join(", ")}</span></p>}
          {r.extra.length > 0 && <p className="mt-1">Extra words: <span className="deva">{r.extra.join(", ")}</span></p>}
          {r.incomplete && <p className="mt-2 font-medium text-rubric">The recitation was incomplete.</p>}
          {r.suggestions.length > 0 && <ul className="mt-3 list-disc pl-5">{r.suggestions.map((t) => <li key={t}>{t}</li>)}</ul>}
          <p className="mt-3 text-sm text-fade">What was {state.method === "typed" ? "typed" : "transcribed"}: <span className="deva">{state.transcript}</span></p>
          <Reward reward={state.reward} />
        </div>
      )}
    </div>
  );
}
