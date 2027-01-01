import Link from "next/link";
import { addStudent, createClass, removeStudent } from "@/app/actions/classes";
import { Banner } from "@/components/banner";
import { CopyCode } from "@/components/botanical";
import { ActionForm, Confirm } from "@/components/form";
import { Icon } from "@/components/icons";
import { Empty, Meter } from "@/components/ui";
import { db } from "@/lib/supabase/server";

function parseCapacity(batch: string | null) {
  const m = batch?.match(/(\d+)\s*students?/i);
  return m ? Number(m[1]) : null;
}

export default async function Classes() {
  const { data, error } = await (await db()).from("classes").select("*, class_memberships(student_id, profiles(full_name))").order("created_at");
  if (error) throw new Error(error.message);

  return (
    <div className="space-y-7">
      <Banner art="forest" eyebrow="Google Classroom–Style Console" title="Batches &amp; Class Codes">
        Design 1st Year B1 / B2 batches, set student capacity, and share joining codes with your students.
      </Banner>

      {!data.length && <Empty>Create your first batch below. MEDHYA automatically generates a unique joining code.</Empty>}

      <div className="grid gap-6 lg:grid-cols-2">
        {data.map((c) => {
          const joined = c.class_memberships.length;
          const cap = parseCapacity(c.batch);
          const pct = cap ? (100 * joined) / cap : 0;
          return (
            <section key={c.id} className="card flex flex-col overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-gradient-to-r from-[#183b2a] to-[#2c6a48] p-5 text-white">
                <div>
                  <span className="pill bg-white/15 text-[#f6e6b8]">{c.batch || "BAMS Batch"}</span>
                  <h2 className="mt-2 !mb-0 !text-2xl !text-white">{c.name}</h2>
                </div>
                <span className="pill bg-white text-forest">
                  <Icon name="people" className="size-3.5 text-emerald" />
                  {cap ? `${joined} / ${cap}` : `${joined} students`}
                </span>
              </div>

              <div className="flex flex-1 flex-col space-y-4 p-5">
                {/* Joining code row */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rule bg-cream p-3.5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-fade">Share joining code</p>
                    <p className="text-xs text-fade">Students enter this code on their dashboard</p>
                  </div>
                  <CopyCode code={c.join_code} />
                </div>

                {cap && <Meter label={`Batch seats filled (${joined} of ${cap})`} value={pct} tone={pct >= 90 ? "gold" : "emerald"} />}

                {/* Quick classroom action buttons */}
                <div className="grid grid-cols-3 gap-2">
                  <Link className="btn btn-quiet !min-h-9 !px-2 !py-1.5 !text-xs" href={`/faculty/daily?class=${c.id}`}>
                    <Icon name="clock" className="size-3.5" />
                    Daily Log
                  </Link>
                  <Link className="btn btn-quiet !min-h-9 !px-2 !py-1.5 !text-xs" href="/faculty/assignments">
                    <Icon name="work" className="size-3.5" />
                    Homework
                  </Link>
                  <Link className="btn btn-quiet !min-h-9 !px-2 !py-1.5 !text-xs" href="/faculty/tests">
                    <Icon name="test" className="size-3.5" />
                    Tests
                  </Link>
                </div>

                {/* Students chip list */}
                <div>
                  <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-fade">Enrolled Students ({joined})</h3>
                  {!joined ? (
                    <p className="text-sm text-fade">No students have joined this batch yet.</p>
                  ) : (
                    <ul className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                      {c.class_memberships.map((m: any) => (
                        <li key={m.student_id} className="card-soft flex items-center justify-between gap-2 px-3 py-2">
                          <Link className="inline-flex items-center gap-2 font-semibold text-forest hover:underline" href={`/faculty/students/${m.student_id}`}>
                            <span className="flex size-7 items-center justify-center rounded-full bg-sage font-serif text-xs font-bold text-forest">
                              {(m.profiles?.full_name?.[0] ?? "S").toUpperCase()}
                            </span>
                            {m.profiles?.full_name}
                          </Link>
                          <form action={removeStudent}>
                            <input type="hidden" name="class_id" value={c.id} />
                            <input type="hidden" name="student_id" value={m.student_id} />
                            <Confirm className="text-xs font-semibold text-rubric hover:underline cursor-pointer" question="Remove this student from the batch?">
                              Remove
                            </Confirm>
                          </form>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-auto border-t border-rule pt-4">
                  <ActionForm action={addStudent} submit="Add student by email">
                    <input type="hidden" name="class_id" value={c.id} />
                    <label className="label !mb-2">Quick-add registered student<input className="field" type="email" name="email" required placeholder="student@college.edu" /></label>
                  </ActionForm>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Create Batch + Principal/Admin Credentials Info */}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section className="card p-6">
          <h2 className="flex items-center gap-2 !text-2xl">
            <span className="flex size-9 items-center justify-center rounded-xl bg-sage text-forest">
              <Icon name="plus" className="size-5" />
            </span>
            Design a New Batch
          </h2>
          <p className="mb-4 text-sm text-fade">Enter the batch name and expected student count. A unique joining code is generated automatically.</p>
          <ActionForm action={createClass} submit="Create batch & generate code">
            <div className="grid gap-x-4 sm:grid-cols-2">
              <label className="label sm:col-span-2">Class / Batch Name<input className="field" name="name" required placeholder="1st Year BAMS — Batch B1" /></label>
              <label className="label">Batch Label / Year<input className="field" name="batch" placeholder="B1 · 2026" /></label>
              <label className="label">Expected Students<input className="field" type="number" name="capacity" min={1} max={500} placeholder="60" /></label>
            </div>
          </ActionForm>
        </section>

        <section className="card bg-gradient-to-br from-[#fcfaf4] to-[#fbf1da] p-6">
          <span className="pill pill-lotus mb-3">
            <Icon name="shield" className="size-3.5" />
            Super Admin Only
          </span>
          <h2 className="!text-2xl">Generate or Revoke Access</h2>
          <p className="text-sm text-ink">
            Public sign-up is turned off. Only the <strong>Super Admin</strong> can generate Student and Faculty logins, reset temporary passwords, switch roles, or revoke access.
          </p>
          <ul className="mt-4 space-y-2 text-sm text-ink">
            <li className="flex items-start gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-emerald" /> Generate auto-confirmed logins with one-click copyable credentials.</li>
            <li className="flex items-start gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-emerald" /> Revoke or restore any Student or Faculty account instantly.</li>
            <li className="flex items-start gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-emerald" /> Assign students to B1 / B2 batches with the Join Codes above.</li>
          </ul>
          <Link href="/faculty/access" className="btn mt-5 w-full">
            <Icon name="shield" className="size-4" />
            Open Super Admin Access Console →
          </Link>
        </section>
      </div>
    </div>
  );
}
