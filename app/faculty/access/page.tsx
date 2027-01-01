import { AdminConsole, type ManagedUser } from "@/components/admin-console";
import { Banner } from "@/components/banner";
import { requireSuperAdmin } from "@/lib/auth";
import { admin } from "@/lib/supabase/server";

export default async function AccessPage() {
  const actor = await requireSuperAdmin();
  const a = admin();

  const [authList, profilesRes, classesRes, membershipsRes] = await Promise.all([
    a.auth.admin.listUsers({ perPage: 500 }),
    a.from("profiles").select("id, full_name, role"),
    a.from("classes").select("id, name").order("name"),
    a.from("class_memberships").select("class_id, student_id"),
  ]);

  if (authList.error) throw new Error(authList.error.message);
  const profiles = new Map((profilesRes.data ?? []).map((p) => [p.id, p]));
  const classNames = new Map((classesRes.data ?? []).map((c) => [c.id, c.name]));

  const users: ManagedUser[] = authList.data.users
    .map((u) => {
      const p = profiles.get(u.id);
      const bannedUntil = u.banned_until ? new Date(u.banned_until).getTime() : 0;
      const myClasses = (membershipsRes.data ?? [])
        .filter((m) => m.student_id === u.id)
        .map((m) => classNames.get(m.class_id))
        .filter(Boolean) as string[];
      return {
        id: u.id,
        email: u.email ?? "",
        full_name: p?.full_name ?? (u.user_metadata?.full_name as string | undefined) ?? "Unnamed",
        role: (p?.role ?? "student") as "student" | "faculty",
        banned: bannedUntil > Date.now(),
        confirmed: !!u.email_confirmed_at,
        classes: myClasses,
        created_at: u.created_at,
      };
    })
    .sort((x, y) => Number(y.role === "faculty") - Number(x.role === "faculty") || x.full_name.localeCompare(y.full_name));

  return (
    <div className="space-y-6">
      <Banner art="forest" eyebrow="Super Admin Only" title="Access Control Console">
        Generate new Student or Faculty accounts, reset temporary passwords, switch roles, or revoke login access immediately.
      </Banner>
      <AdminConsole users={users} batches={classesRes.data ?? []} currentId={actor.id} />
    </div>
  );
}
