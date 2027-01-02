import "server-only";
import { cache } from "react";
import type { ItemData, ItemKind, Question, Herb } from "./exercises";
import { db } from "./supabase/server";

type Client = Awaited<ReturnType<typeof db>>;

async function questions(s: Client, kind: ItemKind, id: string): Promise<Question[]> {
  const { data } = await s.from("exercises").select("exercise_questions(prompt, options, correct_index, explanation)").eq("kind", kind).eq("item_id", id);
  return (data ?? []).flatMap((e) => e.exercise_questions as Question[]);
}

const toHerb = (r: any): Herb => ({
  sanskrit_name: r.sanskrit_name, botanical_name: r.botanical_name, common_name: r.common_name, image_url: r.image_url,
  props: Object.fromEntries((r.herb_properties ?? []).map((p: any) => [p.property, p.value])),
});

/** Returns null when the item does not exist or this user may not see it. */
export async function loadItem(kind: ItemKind, id: string): Promise<ItemData | null> {
  const s = await db();
  if (kind === "shloka") {
    const { data } = await s.from("shlokas").select("*, shloka_sources(name), shloka_word_meanings(word, meaning_en, position)").eq("id", id).maybeSingle();
    if (!data) return null;
    return {
      kind, imported: data.imported, title: data.title, devanagari: data.devanagari, transliteration: data.transliteration,
      reference: [(data.shloka_sources as any)?.name, data.reference].filter(Boolean).join(", "),
      words: [...data.shloka_word_meanings].sort((a, b) => a.position - b.position), questions: await questions(s, kind, id),
    };
  }
  if (kind === "herb") {
    const { data } = await s.from("herb_modules").select("*, herb_properties(property, value)");
    const herb = data?.find((h) => h.id === id);
    if (!herb) return null;
    return { kind, herb: toHerb(herb), others: data!.filter((h) => h.id !== id).map(toHerb), questions: await questions(s, kind, id) };
  }
  if (kind !== "classification") return null;
  const { data } = await s.from("shloka_classifications").select("*, classification_types(name, description, position)").eq("id", id).maybeSingle();
  if (!data) return null;
  return {
    kind, title: data.title, total_count: data.total_count,
    types: [...data.classification_types].sort((a, b) => a.position - b.position), questions: await questions(s, kind, id),
  };
}

export const ITEM_TABLE = { shloka: "shlokas", herb: "herb_modules", classification: "shloka_classifications" } as const;
export const ITEM_NAME = { shloka: "title", herb: "sanskrit_name", classification: "title" } as const;
export const ITEM_PATH = { shloka: "/shloka", herb: "/herbs", classification: "/classify" } as const;

/** Titles of every item this user can see, keyed by id (cached per request). */
export const itemTitles = cache(async () => {
  const s = await db();
  const map = new Map<string, { title: string; kind: ItemKind }>();
  await Promise.all((Object.keys(ITEM_TABLE) as ItemKind[]).map(async (kind) => {
    const { data } = await s.from(ITEM_TABLE[kind]).select(`id, title:${ITEM_NAME[kind]}`);
    (data ?? []).forEach((r: any) => map.set(r.id, { title: r.title, kind }));
  }));
  return map;
});
