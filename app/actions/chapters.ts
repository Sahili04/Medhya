"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/supabase/server";
import type { FormState } from "./auth";

export async function saveAids(_: FormState, f: FormData): Promise<FormState> {
  await requireRole("faculty");
  const id = z.guid().parse(f.get("id"));
  const { error } = await (await db()).from("chapters")
    .update({ memory_trick: String(f.get("memory_trick")).slice(0, 1000), real_example: String(f.get("real_example")).slice(0, 1000) }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { message: "Saved." };
}
