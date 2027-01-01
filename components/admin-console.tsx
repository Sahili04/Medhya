"use client";
import { startTransition, useActionState, useState } from "react";
import { createAccess, resetUserPassword, switchUserRole, toggleAccess, type AdminResult } from "@/app/actions/admin";
import { getDict, type Lang } from "@/lib/i18n";
import { Icon } from "./icons";

export type ManagedUser = {
  id: string;
  email: string;
  full_name: string;
  role: "student" | "faculty";
  banned: boolean;
  confirmed: boolean;
  classes: string[];
  created_at: string;
};

type Batch = { id: string; name: string };

function IssuedCard({ issued, lang }: { issued: NonNullable<NonNullable<AdminResult>["issued"]>; lang: Lang }) {
  const t = getDict(lang);
  const [copied, setCopied] = useState(false);
  const roleWord = issued.role === "faculty" ? t.faculty : t.student;
  const text = `MEDHYA\n${t.roleLabel}: ${roleWord}\n${t.fullNameLabel}: ${issued.name}\n${t.email}: ${issued.email}\n${t.tempPassword}: ${issued.password}`;
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className="mt-4 rounded-2xl border-2 border-gold bg-amber-soft p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong className="flex items-center gap-1.5 font-serif text-lg text-forest">
          <Icon name="sparkles" className="size-4 text-gold" />
          {t.issuedCredsTitle}
        </strong>
        <button type="button" onClick={copy} className="btn btn-gold !min-h-9 !px-3.5 !py-1 !text-xs">
          <Icon name={copied ? "check" : "copy"} className="size-3.5" />
          {copied ? t.copied : t.copyLoginDetails}
        </button>
      </div>
      <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        <div className="rounded-xl bg-white/85 px-3 py-2">
          <dt className="text-[11px] font-bold uppercase tracking-wider text-fade">{t.email}</dt>
          <dd className="select-all font-semibold text-forest">{issued.email}</dd>
        </div>
        <div className="rounded-xl bg-white/85 px-3 py-2">
          <dt className="text-[11px] font-bold uppercase tracking-wider text-fade">{t.tempPassword}</dt>
          <dd className="select-all font-mono font-bold text-emerald">{issued.password}</dd>
        </div>
      </dl>
    </div>
  );
}

export function AdminConsole({ lang = "en", users, batches, currentId }: { lang?: Lang; users: ManagedUser[]; batches: Batch[]; currentId: string }) {
  const t = getDict(lang);
  const [role, setRole] = useState<"student" | "faculty">("student");
  const [createState, runCreate, creating] = useActionState(createAccess, null);
  const [rowState, runRow, acting] = useActionState(async (_: AdminResult, form: FormData) => {
    const op = String(form.get("op"));
    if (op === "revoke" || op === "restore") return toggleAccess(null, form);
    if (op === "reset") return resetUserPassword(null, form);
    if (op === "role") return switchUserRole(null, form);
    return null;
  }, null);

  const feedback = rowState ?? createState;
  const activeCount = users.filter((u) => !u.banned).length;
  const revokedCount = users.filter((u) => u.banned).length;

  return (
    <div className="space-y-6">
      {feedback?.error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-2xl border border-lotus/40 bg-lotus-soft px-4 py-3 text-sm font-semibold text-rubric">
          <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
          <span>{feedback.error}</span>
        </div>
      )}
      {feedback?.message && (
        <div role="status" className="rounded-2xl border border-emerald/40 bg-mint px-4 py-3 text-sm font-semibold text-forest">
          <div className="flex items-start gap-2">
            <Icon name="check" className="mt-0.5 size-4 shrink-0 text-emerald" />
            <span>{feedback.message}</span>
          </div>
          {feedback.issued && <IssuedCard issued={feedback.issued} lang={lang} />}
        </div>
      )}

      <section className="card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="!mb-0 flex items-center gap-2 !text-2xl">
              <span className="flex size-9 items-center justify-center rounded-xl bg-sage text-forest">
                <Icon name="plus" className="size-5" />
              </span>
              {t.generateNewAccess}
            </h2>
            <p className="mt-1 text-sm text-fade">{t.accessConsoleSub}</p>
          </div>
          <div className="flex gap-2">
            <span className="pill pill-sage">{activeCount} {t.active}</span>
            {revokedCount > 0 && <span className="pill pill-lotus">{revokedCount} {t.revoked}</span>}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            startTransition(() => runCreate(fd));
          }}
        >
          <div className="grid gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="label">
              {t.roleLabel}
              <select className="field" name="role" value={role} onChange={(e) => setRole(e.target.value as "student" | "faculty")}>
                <option value="student">{t.student}</option>
                <option value="faculty">{t.faculty}</option>
              </select>
            </label>
            <label className="label">
              {t.fullNameLabel}
              <input className="field" name="full_name" required placeholder={role === "student" ? "Aarav Deshmukh" : "Dr. Meera Joshi"} />
            </label>
            <label className="label">
              {t.email}
              <input className="field" type="email" name="email" required placeholder="name@college.edu" />
            </label>
            <label className="label">
              {t.customPasswordLabel} <span className="font-normal text-fade">({t.optionalAutoGen})</span>
              <input className="field" type="text" name="password" minLength={8} placeholder="••••••••" />
            </label>
            {role === "student" && (
              <label className="label">
                {t.assignBatchLabel}
                <select className="field" name="class_id" defaultValue="">
                  <option value="">{t.noBatchYet}</option>
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <button className="btn mt-2" disabled={creating}>
            <Icon name="shield" className="size-4" />
            {creating ? t.pleaseWait : role === "faculty" ? t.generateFacultyAccess : t.generateStudentAccess}
          </button>
        </form>
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 !text-2xl">
          <Icon name="people" className="size-5 text-emerald" />
          {t.allAccounts} ({users.length})
        </h2>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>{t.userCol}</th>
                <th>{t.roleLabel}</th>
                <th>{t.statusCol}</th>
                <th>{t.batchesCol}</th>
                <th className="text-right">{t.actionsCol}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isSelf = u.id === currentId;
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sage font-serif text-sm font-bold text-forest">
                          {(u.full_name[0] ?? "U").toUpperCase()}
                        </span>
                        <div>
                          <strong className="block text-forest">
                            {u.full_name} {isSelf && <span className="pill pill-gold ml-1 !px-2 !py-0.5 !text-[10px]">{t.youBadge}</span>}
                          </strong>
                          <span className="text-xs text-fade">{u.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`pill ${u.role === "faculty" ? "pill-gold" : "pill-sage"}`}>
                        {u.role === "faculty" ? t.faculty : t.student}
                      </span>
                    </td>
                    <td>
                      {u.banned ? (
                        <span className="pill pill-lotus">{t.revoked}</span>
                      ) : !u.confirmed ? (
                        <span className="pill bg-amber-soft text-[#8c5a0d]">{t.unconfirmed}</span>
                      ) : (
                        <span className="pill pill-sage">{t.active}</span>
                      )}
                    </td>
                    <td className="text-xs text-fade">{u.classes.length ? u.classes.join(", ") : "—"}</td>
                    <td>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={acting}
                          onClick={() => {
                            const fd = new FormData();
                            fd.set("op", "reset");
                            fd.set("user_id", u.id);
                            fd.set("email", u.email);
                            fd.set("name", u.full_name);
                            fd.set("role", u.role);
                            startTransition(() => runRow(fd));
                          }}
                          className="btn btn-quiet !min-h-8 !px-2.5 !py-1 !text-xs"
                        >
                          {t.resetPassword}
                        </button>
                        {!isSelf && (
                          <>
                            <button
                              type="button"
                              disabled={acting}
                              onClick={() => {
                                const fd = new FormData();
                                fd.set("op", "role");
                                fd.set("user_id", u.id);
                                fd.set("role", u.role === "faculty" ? "student" : "faculty");
                                startTransition(() => runRow(fd));
                              }}
                              className="btn btn-quiet !min-h-8 !px-2.5 !py-1 !text-xs"
                            >
                              {u.role === "faculty" ? t.makeStudent : t.makeFaculty}
                            </button>
                            <button
                              type="button"
                              disabled={acting}
                              onClick={() => {
                                const verb = u.banned ? "restore" : "revoke";
                                if (verb === "revoke" && !confirm(`${t.revokeAccess}: ${u.full_name}?`)) return;
                                const fd = new FormData();
                                fd.set("op", verb);
                                fd.set("user_id", u.id);
                                fd.set("mode", verb);
                                startTransition(() => runRow(fd));
                              }}
                              className={`inline-flex min-h-8 items-center rounded-xl border px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                                u.banned
                                  ? "border-emerald/40 bg-mint text-emerald hover:bg-sage"
                                  : "border-lotus/40 bg-lotus-soft text-rubric hover:bg-lotus hover:text-white"
                              }`}
                            >
                              {u.banned ? t.restoreAccess : t.revokeAccess}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
