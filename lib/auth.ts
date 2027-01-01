import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./supabase/server";

export type Role = "student" | "faculty";
export type AuthUser = { id: string; email: string; full_name: string; role: Role; is_superadmin: boolean };

function superAdminSet() {
  return new Set(
    (process.env.SUPERADMIN_EMAILS ?? "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );
}

export function isSuperAdminEmail(email?: string | null) {
  if (!email) return false;
  return superAdminSet().has(email.trim().toLowerCase());
}

export const currentUser = cache(async (): Promise<AuthUser | null> => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.");
    return null;
  }
  try {
    const supabase = await db();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;
    const { data: profile } = await supabase.from("profiles").select("id, full_name, role").eq("id", data.user.id).single();
    if (!profile) return null;
    const email = data.user.email ?? "";
    return {
      id: profile.id,
      email,
      full_name: profile.full_name,
      role: profile.role as Role,
      is_superadmin: profile.role === "faculty" && isSuperAdminEmail(email),
    };
  } catch (err) {
    if ((err as { digest?: string })?.digest === "DYNAMIC_SERVER_USAGE") throw err;
    console.error("currentUser failed:", err);
    return null;
  }
});

export async function requireUser() {
  return (await currentUser()) ?? redirect("/login");
}

export async function requireRole(role: Role) {
  const user = await requireUser();
  if (user.role !== role) redirect(user.role === "faculty" ? "/faculty" : "/dashboard");
  return user;
}

export async function requireSuperAdmin() {
  const user = await requireUser();
  if (!user.is_superadmin) redirect(user.role === "faculty" ? "/faculty" : "/dashboard");
  return user;
}
