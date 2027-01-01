"use server";
import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireSuperAdmin } from "@/lib/auth";
import { admin } from "@/lib/supabase/server";

export type AdminResult = {
  error?: string;
  message?: string;
  issued?: { email: string; password: string; role: string; name: string };
} | null;

function generatePassword() {
  // Friendly readable random temporary password (12 chars, no ambiguous symbols).
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.randomBytes(12);
  let out = "Md";
  for (let i = 0; i < 10; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

const createSchema = z.object({
  full_name: z.string().trim().min(2, "Enter a full name (2+ characters)").max(80),
  email: z.string().trim().pipe(z.email("Enter a valid email address")),
  role: z.enum(["student", "faculty"]),
  password: z.string().trim().optional(),
  class_id: z.string().trim().optional(),
});

export async function createAccess(_: AdminResult, form: FormData): Promise<AdminResult> {
  await requireSuperAdmin();
  const parsed = createSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { full_name, email, role, class_id } = parsed.data;
  const password = parsed.data.password && parsed.data.password.length >= 8 ? parsed.data.password : generatePassword();

  const a = admin();
  const { data, error } = await a.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name },
  });
  if (error || !data.user) {
    return { error: error?.message ?? "Could not create user account." };
  }

  const uid = data.user.id;
  // Ensure profile row exists and matches requested role.
  const prof = await a.from("profiles").upsert({ id: uid, full_name, role });
  if (prof.error) return { error: prof.error.message };

  if (role === "faculty") {
    await a.from("faculty_profiles").upsert({ user_id: uid });
    await a.from("student_profiles").delete().eq("user_id", uid);
  } else {
    await a.from("student_profiles").upsert({ user_id: uid });
    await a.from("faculty_profiles").delete().eq("user_id", uid);
    if (class_id) {
      await a.from("class_memberships").upsert({ class_id, student_id: uid });
    }
  }

  revalidatePath("/faculty/access");
  revalidatePath("/faculty/classes");
  return {
    message: `Access generated for ${full_name} (${role}). Share the credentials below safely.`,
    issued: { email, password, role, name: full_name },
  };
}

export async function toggleAccess(_: AdminResult, form: FormData): Promise<AdminResult> {
  const actor = await requireSuperAdmin();
  const userId = String(form.get("user_id") ?? "");
  const action = String(form.get("mode") ?? "");
  if (!userId) return { error: "Missing user ID." };
  if (userId === actor.id) return { error: "You cannot revoke your own Super Admin access." };

  const a = admin();
  const ban_duration = action === "revoke" ? "876000h" : "none";
  const { error } = await a.auth.admin.updateUserById(userId, { ban_duration });
  if (error) return { error: error.message };

  revalidatePath("/faculty/access");
  return {
    message: action === "revoke" ? "Access revoked. This user can no longer log in." : "Access restored. This user can log in again.",
  };
}

export async function resetUserPassword(_: AdminResult, form: FormData): Promise<AdminResult> {
  await requireSuperAdmin();
  const userId = String(form.get("user_id") ?? "");
  const email = String(form.get("email") ?? "");
  const name = String(form.get("name") ?? "");
  const role = String(form.get("role") ?? "student");
  if (!userId) return { error: "Missing user ID." };

  const password = generatePassword();
  const a = admin();
  const { error } = await a.auth.admin.updateUserById(userId, { password, email_confirm: true });
  if (error) return { error: error.message };

  revalidatePath("/faculty/access");
  return {
    message: `Temporary password regenerated for ${name || email}.`,
    issued: { email, password, role, name: name || email },
  };
}

export async function switchUserRole(_: AdminResult, form: FormData): Promise<AdminResult> {
  const actor = await requireSuperAdmin();
  const userId = String(form.get("user_id") ?? "");
  const role = String(form.get("role") ?? "") === "faculty" ? "faculty" : "student";
  if (!userId) return { error: "Missing user ID." };
  if (userId === actor.id) return { error: "You cannot change your own Super Admin role." };

  const a = admin();
  const { error } = await a.from("profiles").update({ role }).eq("id", userId);
  if (error) return { error: error.message };

  if (role === "faculty") {
    await a.from("faculty_profiles").upsert({ user_id: userId });
    await a.from("student_profiles").delete().eq("user_id", userId);
  } else {
    await a.from("student_profiles").upsert({ user_id: userId });
    await a.from("faculty_profiles").delete().eq("user_id", userId);
  }

  revalidatePath("/faculty/access");
  revalidatePath("/faculty/classes");
  return { message: `Updated role to ${role}.` };
}
