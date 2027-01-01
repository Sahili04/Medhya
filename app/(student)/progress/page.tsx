import { Banner } from "@/components/banner";
import { StatTile } from "@/components/botanical";
import { saveGoals } from "@/app/actions/classes";
import { ActionForm } from "@/components/form";
import { Icon } from "@/components/icons";
import { Empty, Leaf, Mastery, Meter } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { itemTitles } from "@/lib/content";
import { average, minutes, xpLevel } from "@/lib/format";
import { studentRecord } from "@/lib/progress";
import { db } from "@/lib/supabase/server";

export default async function ProgressPage() {
  const user = await requireRole("student");
  const s = await db();
  const [r, titles, badges, goals] = await Promise.all([
    studentRecord(user.id),
    itemTitles(),
    s.from("achievement_badges").select("*"),
    s.from("student_profiles").select("*").eq("user_id", user.id).single(),
  ]);
  const days = new Set(r.week.filter((d) => d.xp > 0).map((d) => d.day)).size;
  const totalRounds = r.progress.reduce((t, p) => t + p.attempts, 0);
  const totalSec = r.progress.reduce((t, p) => t + p.seconds_spent, 0);
  const avgScore = r.attempts.length ? `${average(r.attempts.map((a) => a.score))}%` : "–";

  return (
    <div className="space-y-6">
      <Banner art="rise" focus="center 18%" eyebrow={`Level ${xpLevel(r.total)}`} title="Your Progress &amp; Badges">
        {r.total} XP earned across {totalRounds} practice rounds.
      </Banner>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Total XP" value={r.total} sub={`Level ${xpLevel(r.total)}`} icon="sparkles" tone="gold" />
        <StatTile label="Practice Rounds" value={totalRounds} icon="repeat" tone="forest" />
        <StatTile label="Time Studied" value={minutes(totalSec)} icon="clock" tone="moss" />
        <StatTile label="Avg Accuracy" value={avgScore} icon="award" tone="lotus" />
      </div>

      <section className="card p-5">
        <h2 className="flex items-center gap-2">
          <Icon name="flame" className="size-5 text-gold" />
          Weekly Consistency Challenge
        </h2>
        <Meter label={`Practise 5 of the last 7 days (${Math.min(days, 5)} / 5)`} value={(Math.min(days, 5) / 5) * 100} tone={days >= 5 ? "gold" : "emerald"} />
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="flex items-center gap-2">
          <Icon name="award" className="size-5 text-gold" />
          Achievement Badges
        </h2>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {(badges.data ?? []).map((b) => {
            const has = r.badges.some((x) => x.code === b.code);
            return (
              <div key={b.code} className={`flex items-center gap-3.5 rounded-2xl border p-4 ${has ? "border-gold/40 bg-amber-soft" : "border-rule bg-cream opacity-70"}`}>
                <Leaf filled={has} className="size-10 shrink-0" />
                <div>
                  <strong className="font-serif text-lg text-forest">{b.name}</strong>
                  {has && <span className="pill pill-gold ml-2 !px-2 !py-0.5 !text-[10px]">Earned</span>}
                  <p className="text-xs text-fade">{b.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="card p-5">
          <h2>Shloka &amp; Lab Mastery</h2>
          {!r.progress.length && <Empty>Finish your first exercise to start tracking mastery.</Empty>}
          <div className="space-y-2.5">
            {r.progress.filter((p) => titles.has(p.item_id)).map((p) => (
              <div key={p.item_id} className="card-soft flex flex-wrap items-center justify-between gap-2 p-3.5">
                <div>
                  <strong className="text-forest">{titles.get(p.item_id)!.title}</strong>
                  <p className="text-xs text-fade">{p.attempts} rounds · {p.errors} with mistakes · {Math.round(p.accuracy)}%</p>
                </div>
                <Mastery level={p.level} due={r.due.some((d) => d.item_id === p.item_id)} />
              </div>
            ))}
          </div>
        </section>

        <section className="card p-5">
          <h2>Adjust Daily Goals</h2>
          <ActionForm action={saveGoals} submit="Save goals">
            <label className="label">Daily XP target<input className="field" type="number" name="daily_goal_xp" min={10} max={500} defaultValue={goals.data?.daily_goal_xp} /></label>
            <label className="label">Weekly XP target<input className="field" type="number" name="weekly_goal_xp" min={50} max={3000} defaultValue={goals.data?.weekly_goal_xp} /></label>
          </ActionForm>
        </section>
      </div>
    </div>
  );
}
