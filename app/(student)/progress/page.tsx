import { Banner } from "@/components/banner";
import { StatTile } from "@/components/botanical";
import { saveGoals } from "@/app/actions/classes";
import { ActionForm } from "@/components/form";
import { Icon } from "@/components/icons";
import { Empty, Leaf, Mastery, Meter } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { BADGE_I18N, minutesL, SHLOKA_I18N } from "@/lib/content-i18n";
import { getI18n } from "@/lib/i18n-server";
import { itemTitles } from "@/lib/content";
import { average, xpLevel } from "@/lib/format";
import { studentRecord } from "@/lib/progress";
import { db } from "@/lib/supabase/server";

export default async function ProgressPage() {
  const [user, { lang, t }] = await Promise.all([requireRole("student"), getI18n()]);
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
      <Banner art="rise" focus="center 18%" eyebrow={`${t.level} ${xpLevel(r.total)}`} title={t.progressTitle}>
        {r.total} XP · {totalRounds} {t.practiceRounds}
      </Banner>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label={t.totalXp} value={r.total} sub={`${t.level} ${xpLevel(r.total)}`} icon="sparkles" tone="gold" />
        <StatTile label={t.practiceRounds} value={totalRounds} icon="repeat" tone="forest" />
        <StatTile label={t.timeStudied} value={minutesL(totalSec, lang)} icon="clock" tone="moss" />
        <StatTile label={t.avgAccuracy} value={avgScore} icon="award" tone="lotus" />
      </div>

      <section className="card p-5">
        <h2 className="flex items-center gap-2">
          <Icon name="flame" className="size-5 text-gold" />
          {t.weeklyChallenge}
        </h2>
        <Meter label={`${Math.min(days, 5)} / 5`} value={(Math.min(days, 5) / 5) * 100} tone={days >= 5 ? "gold" : "emerald"} />
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="flex items-center gap-2">
          <Icon name="award" className="size-5 text-gold" />
          {t.badges}
        </h2>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {(badges.data ?? []).map((b) => {
            const has = r.badges.some((x) => x.code === b.code);
            const bLoc = BADGE_I18N[b.code]?.[lang];
            return (
              <div key={b.code} className={`flex items-center gap-3.5 rounded-2xl border p-4 ${has ? "border-gold/40 bg-amber-soft" : "border-rule bg-cream opacity-70"}`}>
                <Leaf filled={has} className="size-10 shrink-0" />
                <div>
                  <strong className="font-serif text-lg text-forest">{bLoc?.name ?? b.name}</strong>
                  {has && <span className="pill pill-gold ml-2 !px-2 !py-0.5 !text-[10px]">{t.completed}</span>}
                  <p className="text-xs text-fade">{bLoc?.desc ?? b.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="card p-5">
          <h2>{t.shlokaMastery}</h2>
          {!r.progress.length && <Empty>{t.noBadgesYet}</Empty>}
          <div className="space-y-2.5">
            {r.progress.filter((p) => titles.has(p.item_id)).map((p) => (
              <div key={p.item_id} className="card-soft flex flex-wrap items-center justify-between gap-2 p-3.5">
                <div>
                  <strong className="text-forest">{lang === "en" ? titles.get(p.item_id)!.title : SHLOKA_I18N[p.item_id]?.[lang]?.title ?? titles.get(p.item_id)!.title}</strong>
                  <p className="text-xs text-fade">{p.attempts} {t.rounds} · {Math.round(p.accuracy)}% {t.accShort}</p>
                </div>
                <Mastery lang={lang} level={p.level} due={r.due.some((d) => d.item_id === p.item_id)} />
              </div>
            ))}
          </div>
        </section>

        <section className="card p-5">
          <h2>{t.adjustGoals}</h2>
          <ActionForm lang={lang} action={saveGoals} submit={t.saveGoals}>
            <label className="label">{t.dailyXpTarget}<input className="field" type="number" name="daily_goal_xp" min={10} max={500} defaultValue={goals.data?.daily_goal_xp} /></label>
            <label className="label">{t.weeklyXpTarget}<input className="field" type="number" name="weekly_goal_xp" min={50} max={3000} defaultValue={goals.data?.weekly_goal_xp} /></label>
          </ActionForm>
        </section>
      </div>
    </div>
  );
}
