"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { compare } from "@/lib/compare";
import { rng, shuffle, verseLines } from "@/lib/exercises";
import { admin, db } from "@/lib/supabase/server";
import type { FormState } from "./auth";

const ist = (v: string) => new Date(v + "+05:30");

export async function saveTest(_: FormState, f: FormData): Promise<FormState> {
  await requireRole("faculty");
  const p = z.object({
    id: z.union([z.literal(""), z.guid()]).default(""), class_id: z.guid("Choose a class"),
    title: z.string().trim().min(3, "Give the test a title").max(120), instructions: z.string().max(2000),
    start_at: z.string().min(1), due_at: z.string().min(1),
    duration_min: z.coerce.number().int().min(1).max(180), max_attempts: z.coerce.number().int().min(1).max(10),
  }).safeParse(Object.fromEntries(f));
  if (!p.success) return { error: p.error.issues[0].message };
  const { id, start_at, due_at, ...rest } = p.data;
  if (!(ist(due_at) > ist(start_at))) return { error: "The closing time must be after the opening time." };
  const values = { ...rest, start_at: ist(start_at).toISOString(), due_at: ist(due_at).toISOString() };
  const s = await db();
  const r = id ? await s.from("tests").update(values).eq("id", id).select("id").single() : await s.from("tests").insert(values).select("id").single();
  if (r.error) return { error: r.error.message };
  revalidatePath("/faculty", "layout");
  if (!id) redirect(`/faculty/tests/${r.data.id}`);
  return { message: "Saved." };
}

export async function addQuestion(_: FormState, f: FormData): Promise<FormState> {
  await requireRole("faculty");
  const test_id = z.guid().parse(f.get("test_id"));
  const type = z.enum(["mcq", "typed"]).parse(f.get("type"));
  const prompt = String(f.get("prompt") ?? "").trim(), answer = String(f.get("answer") ?? "").trim();
  const wrong = String(f.get("wrong") ?? "").split("\n").map((x) => x.trim()).filter((x) => x && x !== answer);
  if (!prompt || !answer) return { error: "Write the question and the correct answer." };
  if (type === "mcq" && (wrong.length < 1 || wrong.length > 5)) return { error: "Add one to five wrong options, one per line." };
  const { error } = await (await db()).from("test_questions").insert({
    test_id, type, prompt, answer, marks: Number(f.get("marks")) || 1,
    options: type === "mcq" ? shuffle([answer, ...new Set(wrong)], rng(Date.now())) : null,
  });
  if (error) return { error: error.message };
  revalidatePath("/faculty/tests", "layout");
  return { message: "Question added." };
}

/** Writes "which line comes next" and "type the next line" questions from a chapter's own text. */
export async function generateQuestions(_: FormState, f: FormData): Promise<FormState> {
  await requireRole("faculty");
  const p = z.object({ test_id: z.guid(), chapter_id: z.guid("Choose a chapter"), count: z.coerce.number().int().min(1).max(30), type: z.enum(["mcq", "typed"]) })
    .safeParse(Object.fromEntries(f));
  if (!p.success) return { error: p.error.issues[0].message };
  const s = await db();
  const { data } = await s.from("shlokas").select("title, devanagari").eq("chapter_id", p.data.chapter_id).eq("status", "published");
  const verses = (data ?? []).map((v) => ({ title: v.title, lines: verseLines(v.devanagari) })).filter((v) => v.lines.length > 1);
  if (verses.length < 4) return { error: "This chapter needs at least four two-line verses." };
  const rand = rng(Date.now());
  const rows = shuffle(verses, rand).slice(0, p.data.count).map((v) => {
    const answer = v.lines[1];
    const wrong = shuffle(verses.filter((x) => x !== v), rand).slice(0, 3).map((x) => x.lines[1]);
    return {
      test_id: p.data.test_id, type: p.data.type, answer,
      prompt: `${p.data.type === "mcq" ? "Which line follows" : "Write the line that follows"}: ${v.lines[0]} (${v.title})`,
      options: p.data.type === "mcq" ? shuffle([...new Set([answer, ...wrong])], rand) : null,
      marks: p.data.type === "typed" ? 2 : 1,
    };
  });
  const { error } = await s.from("test_questions").insert(rows);
  if (error) return { error: error.message };
  revalidatePath("/faculty/tests", "layout");
  return { message: `${rows.length} questions added. Read them through before publishing.` };
}

export async function deleteQuestion(f: FormData) {
  await requireRole("faculty");
  await (await db()).from("test_questions").delete().eq("id", String(f.get("id")));
  revalidatePath("/faculty/tests", "layout");
}

export async function setPublished(f: FormData) {
  await requireRole("faculty");
  const { error } = await (await db()).from("tests").update({ published: f.get("published") === "true" }).eq("id", String(f.get("id")));
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}

export async function deleteTest(f: FormData) {
  await requireRole("faculty");
  await (await db()).from("tests").delete().eq("id", String(f.get("id")));
  redirect("/faculty/tests");
}

export async function startTest(f: FormData) {
  const user = await requireRole("student");
  const id = z.guid().parse(f.get("id"));
  // RLS shows only published tests for the student's own classes.
  const { data: t } = await (await db()).from("tests").select("*").eq("id", id).single();
  const now = new Date();
  if (!t || now < new Date(t.start_at) || now > new Date(t.due_at)) redirect(`/tests/${id}`);
  const a = admin();
  const { data: mine } = await a.from("test_attempts").select("attempt_no, submitted_at").eq("test_id", id).eq("student_id", user.id);
  if (!mine?.some((x) => !x.submitted_at) && (mine?.length ?? 0) < t.max_attempts)
    await a.from("test_attempts").insert({ test_id: id, student_id: user.id, attempt_no: (mine?.length ?? 0) + 1 });
  redirect(`/tests/${id}`);
}

export async function submitTest(f: FormData) {
  const user = await requireRole("student");
  const id = z.guid().parse(f.get("id"));
  const a = admin();
  const { data: attempt } = await a.from("test_attempts").select("*, tests(title, duration_min, due_at)").eq("test_id", id).eq("student_id", user.id).is("submitted_at", null).maybeSingle();
  if (!attempt) redirect(`/tests/${id}`);
  const t = attempt.tests as { title: string; duration_min: number; due_at: string };
  const deadline = Math.min(new Date(attempt.started_at).getTime() + t.duration_min * 60_000, new Date(t.due_at).getTime());
  const onTime = Date.now() <= deadline + 60_000; // a minute of grace for slow networks
  const { data: questions } = await a.from("test_questions").select("*").eq("test_id", id).order("created_at").order("id");
  let score = 0, total = 0;
  const log = (questions ?? []).map((q) => {
    const response = onTime ? String(f.get(q.id) ?? "").slice(0, 2000) : "";
    const pct = q.type === "mcq" ? (response === q.answer ? 100 : 0) : compare(q.answer, response).score;
    score += (q.marks * pct) / 100;
    total += q.marks;
    return { student_id: user.id, exercise: "test", prompt: `${t.title}: ${q.prompt}`, response: response || "(no answer)", correct_answer: q.answer, score: pct };
  });
  // Claim the attempt first so a double submit cannot log twice.
  const done = await a.from("test_attempts").update({ submitted_at: new Date().toISOString(), score: Math.round(score * 100) / 100, total }).eq("id", attempt.id).is("submitted_at", null).select("id");
  if (done.data?.length && log.length) await a.from("answer_log").insert(log);
  revalidatePath("/", "layout");
  redirect(`/tests/${id}`);
}
