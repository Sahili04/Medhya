"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/supabase/server";
import type { FormState } from "./auth";

export async function joinClass(_: FormState, form: FormData): Promise<FormState> {
  await requireRole("student");
  const { error } = await (await db()).rpc("join_class", { code: String(form.get("code") ?? "") });
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { message: "You have joined the class." };
}

export async function saveGoals(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireRole("student");
  const parsed = z.object({ daily_goal_xp: z.coerce.number().int().min(10).max(500), weekly_goal_xp: z.coerce.number().int().min(50).max(3000) })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Daily goal must be 10–500 XP and weekly goal 50–3000 XP." };
  const { error } = await (await db()).from("student_profiles").update(parsed.data).eq("user_id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { message: "Goals saved." };
}

export async function createClass(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireRole("faculty");
  const name = String(form.get("name") ?? "").trim();
  if (name.length < 2) return { error: "Give the class a name." };
  const rawBatch = String(form.get("batch") ?? "").trim();
  const rawCap = String(form.get("capacity") ?? "").trim();
  const capNum = rawCap ? Number(rawCap) : 0;
  if (rawCap && (!Number.isInteger(capNum) || capNum < 1 || capNum > 500))
    return { error: "Batch student capacity must be between 1 and 500." };
  const batch = [rawBatch, capNum > 0 ? `${capNum} students` : ""].filter(Boolean).join(" · ") || null;
  const { error } = await (await db()).from("classes").insert({ faculty_id: user.id, name, batch });
  if (error) return { error: error.message };
  revalidatePath("/faculty", "layout");
  return { message: "Batch created with a fresh joining code!" };
}

export async function addStudent(_: FormState, form: FormData): Promise<FormState> {
  await requireRole("faculty");
  const { error } = await (await db()).rpc("add_student", { c: form.get("class_id"), student_email: form.get("email") });
  if (error) return { error: error.message };
  revalidatePath("/faculty", "layout");
  return { message: "Student added." };
}

export async function removeStudent(form: FormData) {
  await requireRole("faculty");
  const { error } = await (await db()).from("class_memberships").delete()
    .eq("class_id", String(form.get("class_id"))).eq("student_id", String(form.get("student_id")));
  if (error) throw new Error(error.message);
  revalidatePath("/faculty", "layout");
}

export async function createAssignment(_: FormState, form: FormData): Promise<FormState> {
  await requireRole("faculty");
  const parsed = z.object({
    class_id: z.guid("Choose a class"),
    kind: z.enum(["shloka", "herb", "classification", "quiz", "revision", "daily_mission"]),
    title: z.string().trim().min(3, "Give the assignment a title").max(120),
    instructions: z.string().trim().max(2000),
    start_at: z.string().min(1, "Set a start date"),
    due_at: z.string().min(1, "Set a due date"),
    required_reps: z.coerce.number().int().min(1).max(200),
    target_score: z.union([z.literal(""), z.coerce.number().int().min(0).max(100)]),
  }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const items = form.getAll("item").map((v) => String(v).split(":"));
  const chapters = form.getAll("chapter").map(String);
  if (chapters.length) {
    const { data } = await (await db()).from("shlokas").select("id").in("chapter_id", chapters).eq("status", "published");
    for (const v of data ?? []) if (!items.some((i) => i[1] === v.id)) items.push(["shloka", v.id]);
  }
  if (!items.length) return { error: "Choose a chapter, verse, herb or classification." };
  const v = parsed.data;
  // Inputs are entered in Indian Standard Time.
  const start = new Date(v.start_at + "+05:30"), due = new Date(v.due_at + "+05:30");
  if (!(due > start)) return { error: "The due date must be after the start date." };
  const s = await db();
  const { data, error } = await s.from("assignments")
    .insert({ ...v, start_at: start.toISOString(), due_at: due.toISOString(), target_score: v.target_score === "" ? null : v.target_score })
    .select("id").single();
  if (error) return { error: error.message };
  const added = await s.from("assignment_items").insert(items.map(([kind, item_id]) => ({ assignment_id: data.id, kind, item_id })));
  if (added.error) {
    await s.from("assignments").delete().eq("id", data.id);
    return { error: added.error.message };
  }
  revalidatePath("/faculty", "layout");
  redirect(`/faculty/assignments/${data.id}`);
}

export async function deleteAssignment(form: FormData) {
  await requireRole("faculty");
  const { error } = await (await db()).from("assignments").delete().eq("id", String(form.get("id")));
  if (error) throw new Error(error.message);
  revalidatePath("/faculty", "layout");
  redirect("/faculty/assignments");
}

export async function updateAssignment(_: FormState, form: FormData): Promise<FormState> {
  await requireRole("faculty");
  const p = z.object({
    id: z.guid(), title: z.string().trim().min(3).max(120), instructions: z.string().max(2000), due_at: z.string().min(1),
    required_reps: z.coerce.number().int().min(1).max(200), target_score: z.union([z.literal(""), z.coerce.number().int().min(0).max(100)]),
  }).safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues[0].message };
  const { id, due_at, target_score, ...rest } = p.data;
  const { error } = await (await db()).from("assignments")
    .update({ ...rest, due_at: new Date(due_at + "+05:30").toISOString(), target_score: target_score === "" ? null : target_score }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { message: "Homework updated. Progress is recalculated at each student's next practice." };
}
