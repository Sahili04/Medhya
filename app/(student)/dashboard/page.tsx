import Link from "next/link";
import { Banner } from "@/components/banner";
import { Lotus, Ring } from "@/components/botanical";
import { Says } from "@/components/buddy";
import { joinClass } from "@/app/actions/classes";
import { ActionForm } from "@/components/form";
import { Icon, type IconName } from "@/components/icons";
import { Empty, Leaf, Meter, Verse } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { ITEM_PATH, itemTitles } from "@/lib/content";
import { day, minutes, weekdayLetter, when, xpLevel } from "@/lib/format";
import { mastery, studentRecord } from "@/lib/progress";
import { db } from "@/lib/supabase/server";

export default async function Dashboard() {
  const user = await requireRole("student");
  const s = await db();
  const [r, titles, goals, shlokas, herbs] = await Promise.all([
    studentRecord(user.id),
    itemTitles(),
    s.from("student_profiles").select("daily_goal_xp, weekly_goal_xp").eq("user_id", user.id).single(),
    s.from("shlokas").select("id, title, devanagari, difficulty").order("difficulty").order("created_at"),
    s.from("herb_modules").select("id"),
  ]);
  const goal = goals.data ?? { daily_goal_xp: 40, weekly_goal_xp: 200 };
  const list = shlokas.data ?? [];
  const pending = r.assignments.filter((a) => !a.done);
  const level = (id: string) => r.progress.find((p) => p.item_id === id)?.level ?? 1;
  const nextId =
    pending.flatMap((a) => a.assignment_items).find((i: any) => i.kind === "shloka" && titles.has(i.item_id))?.item_id ??
    r.due.find((d) => d.kind === "shloka" && titles.has(d.item_id))?.item_id ??
    list.find((x) => level(x.id) < 7)?.id ??
    list[0]?.id;
  const next = list.find((x) => x.id === nextId);
  const weak = r.progress.filter((p) => titles.has(p.item_id) && p.errors > 0 && p.accuracy < 75).sort((a, b) => a.accuracy - b.accuracy).slice(0, 4);
  const boards = await Promise.all(
    r.classes.map(async (c) => ({
      name: c.classes.name,
      rows: ((await s.rpc("class_leaderboard", { c: c.class_id })).data ?? []) as { student_id: string; full_name: string; xp: number }[],
    }))
  );
  const quizzes = pending.filter((a) => a.kind === "quiz" && new Date(a.due_at) > new Date());
  const shlokaPct = mastery(r.progress, list.map((x) => x.id));
  const herbPct = mastery(r.progress, (herbs.data ?? []).map((x) => x.id));
  const studySeconds = r.progress.reduce((sum, p) => sum + p.seconds_spent, 0);
  const dailyPct = (100 * r.today) / goal.daily_goal_xp;
  const weeklyPct = (100 * r.weekXp) / goal.weekly_goal_xp;

  const subjects: { href: string; title: string; sub: string; img: string; icon: IconName; badge: string; tone: string }[] = [
    { href: "/learn", title: "Shloka Chapters", sub: "27 chapters · verse journey", img: "/art/manuscript.webp", icon: "book", badge: `${Math.round(shlokaPct)}% mastered`, tone: "pill-sage" },
    { href: "/herbs", title: "Dravyaguna Herbs", sub: "Flip cards & properties", img: "/art/herbs.webp", icon: "leaf", badge: `${Math.round(herbPct)}% mastered`, tone: "pill-gold" },
    { href: "/classify", title: "Classification Lab", sub: "Asthi, Sandhi, Snayu, Peshi", img: "/images/scenes/scene-3.jpg", icon: "layers", badge: "Prakara", tone: "pill-sage" },
    { href: "/revision", title: "Revision Today", sub: `${r.due.length} due for review`, img: "/art/rise.webp", icon: "repeat", badge: r.due.length ? `${r.due.length} due` : "All clear", tone: r.due.length ? "pill-lotus" : "pill-sage" },
    { href: "/tests", title: "Tests & Quizzes", sub: "Faculty-made assessments", img: "/images/scenes/scene-4.jpg", icon: "test", badge: "Check scores", tone: "pill-gold" },
    { href: "/compare", title: "Ayurveda vs Anatomy", sub: "Modern side-by-side", img: "/art/forest.webp", icon: "scale", badge: "Compare", tone: "pill-sage" },
  ];

  return (
    <div className="space-y-7">
      {/* Crisp photographic hero banner with streak pill */}
      <Banner
        art="gurukul"
        focus="center 30%"
        eyebrow={`Level ${xpLevel(r.total)} · ${r.total} XP`}
        title={`Namaste, ${user.full_name.split(" ")[0]}`}
        right={
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="pill bg-white/95 !px-3.5 !py-2 text-sm text-forest shadow">
              <Icon name="flame" className="size-4 text-gold" />
              {r.streak} day streak
            </span>
            {next && (
              <Link className="btn btn-gold" href={`/shloka/${next.id}`}>
                Continue learning
                <Icon name="arrow" className="size-4" />
              </Link>
            )}
          </div>
        }
      >
        {minutes(studySeconds)} practised total · {pending.length} pending homework {pending.length === 1 ? "task" : "tasks"}
      </Banner>

      {/* Health-tracker-style 4 circular progress rings (horizontal on desktop, 2x2 on mobile) */}
      <section aria-label="Today's study vitals" className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          { label: "Daily XP", value: dailyPct, center: `${r.today}`, sub: `of ${goal.daily_goal_xp} XP`, color: "#2c6a48", track: "#e4ede0" },
          { label: "Weekly Goal", value: weeklyPct, center: `${r.weekXp}`, sub: `of ${goal.weekly_goal_xp} XP`, color: "#c48723", track: "#fbf1da" },
          { label: "Shloka Mastery", value: shlokaPct, center: `${Math.round(shlokaPct)}%`, sub: `${list.length} verses`, color: "#183b2a", track: "#e4ede0" },
          { label: "Herb Mastery", value: herbPct, center: `${Math.round(herbPct)}%`, sub: `${herbs.data?.length ?? 0} herbs`, color: "#c45d55", track: "#f9eae7" },
        ].map((m) => (
          <div key={m.label} className="card flex flex-col items-center gap-2.5 p-4 text-center sm:flex-row sm:text-left">
            <Ring value={m.value} size={68} stroke={7} color={m.color} track={m.track}>
              <span className="font-serif text-base font-bold text-forest tabular-nums">{m.center}</span>
            </Ring>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-fade">{m.label}</p>
              <p className="mt-0.5 text-sm font-semibold text-ink">{m.sub}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Main horizontal bento grid */}
      <div className="grid gap-6 lg:grid-cols-[1.65fr_1fr]">
        <div className="space-y-6">
          {/* Continue learning palm-leaf spotlight */}
          <div className="card overflow-hidden p-5 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="pill pill-gold">
                <Icon name="sparkles" className="size-3.5" />
                Recommended Next
              </span>
              <Lotus className="size-8" color="#c45d55" />
            </div>
            {next ? (
              <>
                <div className="folio my-3 !px-6 !py-6">
                  <Verse text={next.devanagari.split("\n")[0]} className="text-xl sm:text-2xl" />
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="!mb-0.5 !text-xl">{next.title}</h2>
                    <p className="text-sm text-fade">Read, tap words, hear the verse, and practice recall.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link className="btn" href={`/shloka/${next.id}`}>
                      Open verse
                      <Icon name="arrow" className="size-4" />
                    </Link>
                    <Link className="btn btn-quiet" href={`/recite/${next.id}`}>
                      <Icon name="mic" className="size-4" />
                      Recite
                    </Link>
                  </div>
                </div>
              </>
            ) : (
              <Empty>No shlokas are published yet. Your faculty will add them soon.</Empty>
            )}
          </div>

          {/* Vibrant Subject & Lab Cards (replaces plain text links!) */}
          <section>
            <div className="mb-3.5 flex items-center justify-between">
              <h2 className="!mb-0">Explore Subjects &amp; Labs</h2>
              <span className="text-xs font-bold uppercase tracking-wider text-fade">Tap any card</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {subjects.map((subj) => (
                <Link key={subj.href} href={subj.href} className="card card-hover group flex items-center gap-3.5 overflow-hidden p-3">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={subj.img} alt="" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`pill ${subj.tone} !px-2 !py-0.5 !text-[11px]`}>{subj.badge}</span>
                      <Icon name="arrow" className="size-4 text-fade transition group-hover:translate-x-1 group-hover:text-forest" />
                    </div>
                    <h3 className="mt-1.5 flex items-center gap-1.5 !text-base">
                      <Icon name={subj.icon} className="size-4 text-emerald" />
                      <span className="truncate">{subj.title}</span>
                    </h3>
                    <p className="truncate text-xs text-fade">{subj.sub}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Homework cards */}
          <section className="card p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="!mb-0 flex items-center gap-2">
                <Icon name="work" className="size-5 text-emerald" />
                My Homework
              </h2>
              <span className="pill pill-sage">{pending.length} pending · {r.assignments.length - pending.length} done</span>
            </div>
            {!pending.length ? (
              <Empty>All caught up! Enjoy exploring chapters or revising weak verses.</Empty>
            ) : (
              <div className="space-y-3">
                {pending.slice(0, 4).map((a) => {
                  const overdue = new Date(a.due_at) < new Date();
                  return (
                    <Link key={a.id} href="/assignments" className="card-soft card-hover block p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="font-serif text-lg text-forest">{a.title}</strong>
                        <span className={`pill ${overdue ? "pill-lotus" : "pill-gold"}`}>Due {when(a.due_at)}</span>
                      </div>
                      <div className="mt-2">
                        <Meter label="Completion" value={a.progress} tone={overdue ? "lotus" : "emerald"} />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right rail: Tulsi Buddy, 7-day Streak, Weak Verses, Leaderboard, Join Batch */}
        <aside className="space-y-5">
          <div className="card bg-gradient-to-br from-[#fcfaf4] to-[#eef5eb] p-4">
            <Says mood={r.today >= goal.daily_goal_xp ? "cheer" : r.today > 0 ? "happy" : r.streak > 0 ? "think" : "sleepy"}>
              {r.today >= goal.daily_goal_xp
                ? "You reached today's goal! Wonderful work!"
                : r.today > 0
                ? `${goal.daily_goal_xp - r.today} XP more to bloom today's goal.`
                : r.streak > 0
                ? "One verse today keeps your streak alive."
                : "Ready to learn one peaceful verse today?"}
            </Says>
          </div>

          {/* 7-day Streak card */}
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="!mb-0 flex items-center gap-1.5">
                <Icon name="flame" className="size-5 text-gold" />
                {r.streak} Day Streak
              </h2>
              <span className="pill pill-gold">Best: {r.longest}d</span>
            </div>
            <ol className="mt-4 grid grid-cols-7 gap-1.5" aria-label="Practice in the last seven days">
              {r.week.map((d) => (
                <li key={d.day} className={`flex flex-col items-center rounded-xl py-2 text-xs font-bold ${d.xp > 0 ? "bg-mint text-forest" : "bg-cream text-fade"}`}>
                  <Leaf filled={d.xp > 0} className="size-6" />
                  <span className="mt-1">{weekdayLetter(d.day)}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Worth another look */}
          <div className="card p-5">
            <h2 className="flex items-center gap-1.5">
              <Icon name="repeat" className="size-5 text-lotus" />
              Worth Another Look
            </h2>
            {!weak.length && !r.due.length ? (
              <p className="text-sm text-fade">Nothing weak right now. Challenging verses will appear here automatically.</p>
            ) : (
              <div className="space-y-2">
                {weak.map((w) => (
                  <Link key={w.item_id} href={`${ITEM_PATH[w.kind]}/${w.item_id}`} className="card-soft card-hover flex items-center justify-between gap-2 px-3 py-2.5 text-sm">
                    <span className="truncate font-semibold text-forest">{titles.get(w.item_id)!.title}</span>
                    <span className="pill pill-lotus shrink-0">{Math.round(w.accuracy)}%</span>
                  </Link>
                ))}
              </div>
            )}
            {r.due.length > 0 && (
              <Link className="btn btn-quiet mt-4 w-full" href="/revision">
                Revise {r.due.length} due today
              </Link>
            )}
          </div>

          {quizzes.length > 0 && (
            <div className="card p-5">
              <h2 className="flex items-center gap-1.5">
                <Icon name="calendar" className="size-5 text-emerald" />
                Coming Up
              </h2>
              <div className="space-y-2">
                {quizzes.map((q) => (
                  <div key={q.id} className="card-soft flex items-center justify-between px-3 py-2 text-sm">
                    <strong className="text-forest">{q.title}</strong>
                    <span className="text-xs text-fade">{when(q.due_at)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {boards.map((b) => (
            <div key={b.name} className="card p-5">
              <h2 className="flex items-center gap-1.5">
                <Icon name="award" className="size-5 text-gold" />
                {b.name}
              </h2>
              <ol className="space-y-2">
                {b.rows.slice(0, 5).map((row, i) => (
                  <li key={row.student_id} className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm ${row.student_id === user.id ? "bg-mint font-bold text-forest ring-1 ring-emerald/30" : "bg-cream"}`}>
                    <span className="flex items-center gap-2">
                      <span className={`flex size-6 items-center justify-center rounded-full text-xs font-bold ${i === 0 ? "bg-marigold text-[#1c1406]" : "bg-white text-fade"}`}>{i + 1}</span>
                      {row.full_name}
                    </span>
                    <span className="font-bold tabular-nums text-emerald">{row.xp} XP</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}

          {/* Google Classroom–style join batch card */}
          <div className="card p-5">
            <h2 className="flex items-center gap-1.5">
              <Icon name="building" className="size-5 text-emerald" />
              {r.classes.length ? "Join Another Batch" : "Join Your Batch"}
            </h2>
            <p className="mb-3 text-xs text-fade">Enter the code shared by your faculty (e.g. 1st Year B1 or B2).</p>
            <ActionForm action={joinClass} submit="Join batch">
              <label className="label">Class joining code<input className="field uppercase tracking-widest" name="code" required maxLength={12} placeholder="AB12CD34" /></label>
            </ActionForm>
          </div>

          <Link href="/progress" className="card card-hover flex items-center justify-between p-4">
            <span className="flex items-center gap-2.5 font-serif text-lg font-bold text-forest">
              <Icon name="award" className="size-5 text-gold" />
              {r.badges.length} Badges Earned
            </span>
            <Icon name="arrow" className="size-4 text-emerald" />
          </Link>
        </aside>
      </div>
      <p className="sr-only">Today is {day()}</p>
    </div>
  );
}
