"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { compare, type Comparison } from "@/lib/compare";
import { loadItem } from "@/lib/content";
import { buildExercise, gradeExercise, type Response, type Round } from "@/lib/exercises";
import { admin } from "@/lib/supabase/server";

const input = z.object({
  kind: z.enum(["shloka", "herb", "classification"]),
  id: z.guid(),
  type: z.string().max(20),
  seed: z.number().int(),
  seconds: z.number().int().min(0),
  responses: z.array(z.union([z.string().max(4000), z.number(), z.array(z.string().max(300)).max(200), z.array(z.number()).max(50)])).max(60),
});

function readable(round: Round, r: Response | undefined): string {
  if (r === undefined || r === "") return "(no answer)";
  if (round.kind === "choice") return round.options[r as number] ?? "(no answer)";
  if (round.kind === "match") return round.left.map((l, i) => `${l} = ${round.right[(r as number[])[i]] ?? "?"}`).join("\n");
  if (round.kind === "card") return r === 1 ? "I knew it" : "Still learning";
  return Array.isArray(r) ? r.join(" ") : String(r);
}

export type Reward = { xp: number; level: number; previousLevel: number; badges: string[] } | null;

async function record(user: { id: string; role: string }, args: Record<string, unknown>): Promise<Reward> {
  if (user.role !== "student") return null; // Faculty can preview without records.
  const { data, error } = await admin().rpc("record_attempt", { p_student: user.id, ...args });
  if (error) throw new Error("Your result could not be saved: " + error.message);
  revalidatePath("/", "layout");
  return data as Reward;
}

export async function submitExercise(raw: z.input<typeof input>) {
  const user = await requireUser();
  const v = input.parse(raw);
  const data = await loadItem(v.kind, v.id);
  if (!data) throw new Error("This item is not available");
  const graded = gradeExercise(data, v.type, v.seed, v.responses as Response[]);
  const reward = await record(user, { p_kind: v.kind, p_item: v.id, p_type: v.type, p_score: graded.score, p_seconds: v.seconds });
  if (user.role === "student") {
    const rounds = buildExercise(data, v.type, v.seed).map((k) => k.round);
    const log = await admin().from("answer_log").insert(rounds.map((round, i) => ({
      student_id: user.id, item_id: v.id, exercise: v.type, prompt: `${data.kind === "herb" ? data.herb.sanskrit_name : data.title}: ${"prompt" in round ? round.prompt : round.front}`,
      response: readable(round, v.responses[i] as Response), correct_answer: graded.results[i].answer, score: graded.results[i].score,
    })));
    if (log.error) console.error("answer log failed", log.error.message);
  }
  return { ...graded, reward };
}

export type RecitationState = { error?: string; transcript?: string; method?: string; result?: Comparison; reward?: Reward };

async function transcribe(audio: File) {
  const mime = audio.type.split(";")[0].replace("audio/mp4", "audio/m4a");
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
    // The reference verse is deliberately not sent, so the model cannot "correct" the student.
    body: JSON.stringify({
      model: process.env.GEMINI_TRANSCRIBE_MODEL || "gemini-3.5-transcribe",
      input: [{ type: "audio", data: Buffer.from(await audio.arrayBuffer()).toString("base64"), mime_type: mime }],
      generation_config: { transcription_config: { language_codes: ["hi-IN"] } },
    }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!res.ok) {
    console.error("Gemini transcription failed", res.status, await res.text());
    throw new Error("Transcription service error");
  }
  const json = await res.json();
  return String(json.output_text ?? (json.steps ?? []).flatMap((s: any) => s.content ?? []).map((c: any) => c.text ?? "").join(" ")).trim();
}

export async function submitRecitation(form: FormData): Promise<RecitationState> {
  const user = await requireUser();
  const meta = z.object({
    id: z.guid(), method: z.enum(["gemini", "browser", "typed"]), seconds: z.coerce.number().int().min(0),
    transcript: z.string().max(4000).default(""),
  }).parse(Object.fromEntries([...form].filter(([k]) => k !== "audio")));
  const data = await loadItem("shloka", meta.id);
  if (!data || data.kind !== "shloka") return { error: "This shloka is not available." };

  let transcript = meta.transcript;
  if (meta.method === "gemini") {
    const audio = form.get("audio");
    if (!process.env.GEMINI_API_KEY) return { error: "Gemini is not configured on this server." };
    if (!(audio instanceof File) || !audio.size || audio.size > 3_500_000) return { error: "Record between a few seconds and about three minutes." };
    try {
      transcript = await transcribe(audio);
    } catch {
      return { error: "The recording could not be transcribed. Try again, or type the verse instead." };
    }
  }
  if (!transcript.trim()) return { error: "No words were heard. Check the microphone and try again." };

  // Transliteration lets a Latin-script transcript or typing still be compared.
  const options = [data.devanagari, data.transliteration].filter(Boolean).map((t) => compare(t!, transcript));
  const result = options.sort((a, b) => b.score - a.score)[0];
  // Typing is written recall, not recitation.
  const type = meta.method === "typed" ? "recall" : "recite";
  const reward = await record(user, {
    p_kind: "shloka", p_item: meta.id, p_type: type, p_score: result.score, p_seconds: meta.seconds,
    p_recitation: { method: meta.method, transcript, completion: result.completion, result },
  });
  return { transcript, method: meta.method, result, reward };
}

/** Instant feedback for one round. Records nothing. */
export async function previewRound(raw: { kind: string; id: string; type: string; seed: number; round: number; response: unknown }) {
  await requireUser();
  const v = input.pick({ kind: true, id: true, type: true, seed: true }).extend({ round: z.number().int().min(0).max(59), response: input.shape.responses.element }).parse(raw);
  const data = await loadItem(v.kind, v.id);
  if (!data) throw new Error("This item is not available");
  const round = buildExercise(data, v.type, v.seed)[v.round];
  if (!round) throw new Error("That question does not exist");
  return round.grade(v.response as Response);
}
