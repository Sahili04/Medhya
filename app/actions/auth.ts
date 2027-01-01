"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/supabase/server";

export type FormState = { error?: string; message?: string } | null;

const credentials = z.object({
  email: z.string().trim().pipe(z.email("Enter a valid email address")),
  password: z.string().min(8, "Use at least 8 characters for the password"),
});

function friendlyAuthError(msg: string) {
  const lower = msg.toLowerCase();
  if (lower.includes("fetch failed") || lower.includes("timeout"))
    return "Could not reach Supabase right now. Please wait a few seconds and try again.";
  if (lower.includes("banned"))
    return "Your access has been revoked by the Super Admin. Contact your institution administrator.";
  if (lower.includes("email not confirmed"))
    return "This email has not been confirmed yet. Ask your Super Admin to reissue your account access.";
  if (lower.includes("invalid login credentials"))
    return "Incorrect email or password. Ask your Super Admin if you need a password reset.";
  return msg;
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
    return { error: "Supabase environment variables are missing in Vercel. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel Project Settings → Environment Variables, then Redeploy." };
  const parsed = credentials.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const s = await db();
  let error;
  try {
    ({ error } = await s.auth.signInWithPassword(parsed.data));
  } catch (e) {
    return { error: friendlyAuthError(e instanceof Error ? e.message : "fetch failed") };
  }
  if (error) return { error: friendlyAuthError(error.message) };
  redirect("/");
}

/** Public self-registration is disabled — only Super Admin can generate accounts. */
export async function register(): Promise<FormState> {
  return { error: "Public sign-up is disabled. Ask your Super Admin to generate your login access." };
}

export async function logout() {
  await (await db()).auth.signOut();
  redirect("/login");
}
