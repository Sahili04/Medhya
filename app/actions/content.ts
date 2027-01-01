"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/supabase/server";
import type { FormState } from "./auth";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim() || null;
const rows = (f: FormData, k: string) => String(f.get(k) ?? "").split("\n").map((l) => l.trim()).filter(Boolean)
  .map((l) => l.split("|").map((c) => c.trim()));
const status = z.enum(["draft", "pending_verification", "approved", "published"]);

async function upload(s: Awaited<ReturnType<typeof db>>, f: FormData, key: string, folder: string, type: "audio/" | "image/") {
  const file = f.get(key);
  if (!(file instanceof File) || !file.size) return null;
  if (!file.type.startsWith(type) || file.size > 3_500_000) throw new Error(`Upload ${type === "audio/" ? "an audio" : "an image"} file under 3.5 MB.`);
  const path = `${folder}/${crypto.randomUUID()}.${file.name.split(".").pop()?.replace(/\W/g, "") || "bin"}`;
  const { error } = await s.storage.from("media").upload(path, file, { contentType: file.type });
  if (error) throw new Error("Upload failed: " + error.message);
  return s.storage.from("media").getPublicUrl(path).data.publicUrl;
}

function check(result: { error: { message: string } | null }) {
  if (result.error) throw new Error(result.error.message);
}

/** Saves a shloka, herb or classification module and its child rows. */
export async function saveContent(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireRole("faculty");
  const kind = z.enum(["shloka", "herb", "classification"]).parse(f.get("kind"));
  let id = text(f, "id");
  const state = status.parse(f.get("status"));
  const reviewed = state === "approved" || state === "published";
  const s = await db();
  try {
    const save = async (table: string, values: Record<string, unknown>) => {
      const r = id ? await s.from(table).update(values).eq("id", id).select("id").single() : await s.from(table).insert(values).select("id").single();
      check(r);
      return (r.data as { id: string }).id;
    };
    const base = { status: state, is_sample: f.get("is_sample") === "on" };

    if (kind === "shloka") {
      const devanagari = text(f, "devanagari"), title = text(f, "title");
      if (!title || !devanagari) return { error: "Title and Sanskrit text are required." };
      if (reviewed && !text(f, "reference")) return { error: "Add the source reference before approving." };
      let source_id = text(f, "source_id");
      const newSource = text(f, "new_source");
      if (newSource) {
        const r = await s.from("shloka_sources").upsert({ name: newSource }, { onConflict: "name" }).select("id").single();
        check(r);
        source_id = r.data!.id;
      }
      const audio = await upload(s, f, "audio", "audio", "audio/");
      id = await save("shlokas", {
        ...base, title, devanagari, source_id, difficulty: Number(f.get("difficulty")),
        ...Object.fromEntries(["transliteration", "reference", "context", "sandhi_vicheda", "translation", "line_translations", "explanation", "memory_trick", "real_example"].map((k) => [k, text(f, k)])),
        ...(audio ? { audio_url: audio } : {}),
        verified_by: reviewed ? user.id : null, verified_at: reviewed ? new Date().toISOString() : null,
      });
      const lineCount = devanagari.split("\n").filter((l) => l.trim()).length;
      for (let n = 1; n <= lineCount; n++) {
        const url = await upload(s, f, `line_audio_${n}`, "audio", "audio/");
        if (url) check(await s.from("shloka_line_audio").upsert({ shloka_id: id, line_no: n, audio_url: url }));
      }
      const words = rows(f, "words");
      if (words.some((w) => !w[0] || !w[1])) return { error: "Each word line needs at least: word | English meaning" };
      check(await s.from("shloka_word_meanings").delete().eq("shloka_id", id));
      if (words.length) check(await s.from("shloka_word_meanings").insert(words.map(([word, meaning_en, meaning_hi, grammar, sandhi], i) =>
        ({ shloka_id: id, position: i + 1, word, meaning_en, meaning_hi: meaning_hi || null, grammar: grammar || null, sandhi: sandhi || null }))));
    } else if (kind === "herb") {
      const sanskrit_name = text(f, "sanskrit_name"), botanical_name = text(f, "botanical_name");
      if (!sanskrit_name || !botanical_name) return { error: "Sanskrit and botanical names are required." };
      const image = await upload(s, f, "image", "herbs", "image/");
      id = await save("herb_modules", {
        ...base, sanskrit_name, botanical_name,
        ...Object.fromEntries(["common_name", "family", "identification", "uses", "notes", "reference"].map((k) => [k, text(f, k)])),
        ...(image ? { image_url: image } : {}),
      });
      check(await s.from("herb_properties").delete().eq("herb_id", id));
      const props = ["rasa", "guna", "virya", "vipaka", "prabhava", "karma", "part used"]
        .flatMap((p) => (text(f, `prop_${p}`) ? [{ herb_id: id, property: p, value: text(f, `prop_${p}`) }] : []));
      if (props.length) check(await s.from("herb_properties").insert(props));
    } else {
      const title = text(f, "title");
      if (!title) return { error: "Title is required." };
      const types = rows(f, "types");
      if (types.some((t) => !t[0] || !t[1])) return { error: "Each type line needs: name | description" };
      id = await save("shloka_classifications", {
        ...base, title,
        ...Object.fromEntries(["definition", "total_count", "reference", "memory_aid", "modern_reference", "modern_count", "comparison_note"].map((k) => [k, text(f, k)])),
      });
      check(await s.from("classification_types").delete().eq("classification_id", id));
      if (types.length) check(await s.from("classification_types").insert(types.map(([name, description], i) => ({ classification_id: id, position: i + 1, name, description }))));
    }

    // Quiz: prompt | correct answer | wrong | wrong | wrong
    const quiz = rows(f, "quiz");
    if (quiz.some((q) => q.length < 3 || q.length > 7 || q.some((c) => !c))) return { error: "Each quiz line needs: question | correct answer | wrong answer (up to five wrong)" };
    check(await s.from("exercises").delete().eq("kind", kind).eq("item_id", id));
    if (quiz.length) {
      const set = await s.from("exercises").insert({ kind, item_id: id, title: "Quiz" }).select("id").single();
      check(set);
      check(await s.from("exercise_questions").insert(quiz.map(([prompt, ...options]) => ({ exercise_id: set.data!.id, prompt, options, correct_index: 0 }))));
    }
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/", "layout");
  redirect(`/faculty/content/${kind}/${id}?saved=1`);
}
