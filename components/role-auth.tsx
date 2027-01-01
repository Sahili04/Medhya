"use client";
import Link from "next/link";
import { startTransition, useState } from "react";
import { login } from "@/app/actions/auth";
import { Lotus } from "./botanical";
import { Buddy } from "./buddy";
import { ActionForm } from "./form";
import { Icon, type IconName } from "./icons";
import { Logo } from "./ui";

type PortalRole = "student" | "faculty" | "superadmin";

const DEV_ACCOUNTS: { role: PortalRole; label: string; email: string; password?: string; tone: string }[] = [
  { role: "student", label: "Student", email: "aarav.deshmukh@medya-demo.edu", password: "MedyaDemo@2027", tone: "bg-sage text-forest border-emerald/30" },
  { role: "faculty", label: "Faculty", email: "meera.joshi@medya-demo.edu", password: "MedyaDemo@2027", tone: "bg-amber-soft text-[#8c5a0d] border-gold/40" },
  { role: "superadmin", label: "Super Admin", email: "sahiliarvind1234@gmail.com", tone: "bg-lotus-soft text-rubric border-lotus/40" },
];

const ROLES: { id: PortalRole; label: string; short: string; icon: IconName; accent: string; desc: string }[] = [
  {
    id: "student",
    label: "Student",
    short: "BAMS Learner",
    icon: "cap",
    accent: "from-emerald to-forest",
    desc: "Learn shlokas, herbs, classifications, practice recall, and track streaks.",
  },
  {
    id: "faculty",
    label: "Faculty",
    short: "Teacher",
    icon: "people",
    accent: "from-[#c98924] to-[#9b6511]",
    desc: "Manage B1/B2 batches, publish tests, track daily study time & homework.",
  },
  {
    id: "superadmin",
    label: "Super Admin",
    short: "Full Access",
    icon: "shield",
    accent: "from-[#c45d55] to-[#8f352e]",
    desc: "Only Super Admin can generate, reset, or revoke Student & Faculty access.",
  },
];

export function RoleAuth({ showDevQuickLogin = false }: { showDevQuickLogin?: boolean }) {
  const [selected, setSelected] = useState<PortalRole>("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [quickBusy, setQuickBusy] = useState<string | null>(null);
  const [quickError, setQuickError] = useState<string | null>(null);
  const current = ROLES.find((r) => r.id === selected)!;

  function handleQuick(acc: (typeof DEV_ACCOUNTS)[number]) {
    setQuickError(null);
    setSelected(acc.role);
    setEmail(acc.email);
    setPassword(acc.password ?? "");
    if (!acc.password) return; // Super Admin password isn't stored — pre-fill email only.
    setQuickBusy(acc.role);
    const fd = new FormData();
    fd.set("email", acc.email);
    fd.set("password", acc.password);
    startTransition(async () => {
      const res = await login(null, fd);
      if (res?.error) setQuickError(res.error);
      setQuickBusy(null);
    });
  }

  return (
    <div className="min-h-screen px-4 py-6 sm:py-10">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-rule bg-white shadow-[0_24px_60px_-28px_rgba(24,59,42,0.3)] lg:grid-cols-[1.05fr_1fr]">
        {/* Crisp, unblurred botanical showcase panel */}
        <div className="relative hidden flex-col justify-between bg-forest lg:flex">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={selected === "student" ? "/images/scenes/scene-1.jpg" : selected === "faculty" ? "/art/manuscript.webp" : "/art/forest.webp"}
            alt="Classical Ayurveda study scene"
            className="absolute inset-0 h-full w-full object-cover object-center transition-all duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e2217]/95 via-[#0e2217]/40 to-[#0e2217]/30" />

          <div className="relative flex items-center justify-between p-8">
            <Link href="/" className="rounded-2xl bg-white/95 px-3 py-2 shadow-lg">
              <Logo size="sm" />
            </Link>
            <Lotus className="size-11" color="#eab346" />
          </div>

          <div className="relative p-8 text-white">
            <span className="pill mb-3 bg-white/15 text-[#f6e6b8]">
              {selected === "student" ? "1st Year BAMS Companion" : selected === "faculty" ? "Google Classroom–Style Studio" : "Super Admin Access Control"}
            </span>
            <h2 className="!text-3xl !text-white">
              {selected === "student"
                ? "Master Sanskrit shlokas with joy, stories & daily momentum."
                : selected === "faculty"
                ? "Guide every student batch with live daily progress & custom tests."
                : "Generate or revoke Student and Faculty access in one click."}
            </h2>
            <p className="mt-3 text-sm text-[#e3e8df]">
              {selected === "student"
                ? "Interactive palm-leaf verses, word meanings, memory tricks, Dravyaguna herb lab, and streak tracking."
                : selected === "faculty"
                ? "Sign in with the email and password issued to you by your Super Admin."
                : "Public sign-up is turned off. Only the Super Admin controls accounts, roles, passwords, and revocations."}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <Buddy mood={selected === "student" ? "cheer" : "happy"} className="size-14 rounded-2xl bg-white/90 p-1" />
              <p className="text-xs text-[#e8e3d1]">
                <strong className="block text-sm text-white">456 shlokas · 27 chapters</strong>
                Charaka, Sushruta &amp; Ashtanga Hridaya syllabus ready
              </p>
            </div>
          </div>
        </div>

        {/* Right: Clean Login-Only Form */}
        <div className="p-6 sm:p-9">
          <div className="flex items-center justify-between lg:justify-end">
            <Link href="/" className="lg:hidden"><Logo size="sm" /></Link>
            <Link href="/" className="text-sm font-semibold text-fade hover:text-forest">← Home</Link>
          </div>

          <div className="mt-5">
            <span className="pill pill-sage">
              <Icon name="shield" className="size-3.5" />
              Secure Login · Choose Your Role
            </span>
            <h1 className="mt-2.5 !text-3xl">Log in to MEDHYA</h1>
            <p className="mt-1 text-sm text-fade">Select your role and sign in with the credentials issued by your Super Admin.</p>
          </div>

          {/* 3-way Role Selector Cards */}
          <div className="mt-5 grid gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label="Choose your role">
            {ROLES.map((r) => {
              const active = selected === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSelected(r.id)}
                  className={`flex flex-col items-start rounded-2xl border-2 p-3 text-left transition cursor-pointer ${
                    active
                      ? "border-forest bg-mint shadow-[0_8px_18px_-10px_rgba(24,59,42,0.35)]"
                      : "border-rule bg-cream hover:border-moss/60 hover:bg-white"
                  }`}
                >
                  <span className={`flex size-9 items-center justify-center rounded-xl text-white bg-gradient-to-br ${r.accent}`}>
                    <Icon name={r.icon} className="size-4" />
                  </span>
                  <span className="mt-2 font-serif text-base font-bold leading-tight text-forest">{r.label}</span>
                  <span className="text-[11px] font-semibold text-fade">{r.short}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 rounded-xl border border-rule bg-cream px-3.5 py-2.5 text-xs text-fade">
            <strong className="text-forest">{current.label}:</strong> {current.desc}
          </div>

          <div className="mt-5">
            <ActionForm action={login} submit={`Log in as ${current.label}`}>
              <label className="label">
                Email address
                <input className="field" name="email" type="email" required autoComplete="email" placeholder="you@college.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              <label className="label">
                Password
                <input className="field" name="password" type="password" required autoComplete="current-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
              </label>
            </ActionForm>
          </div>

          {showDevQuickLogin && (
            <div className="mt-5 rounded-2xl border border-dashed border-emerald/40 bg-mint/60 p-3.5">
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-forest">
                <Icon name="sparkles" className="size-3.5 text-gold" />
                Quick Test Login (dev mode only — hidden in production)
              </p>
              <div className="flex flex-wrap gap-2">
                {DEV_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.role}
                    type="button"
                    disabled={quickBusy !== null}
                    onClick={() => handleQuick(acc)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition hover:-translate-y-0.5 cursor-pointer disabled:opacity-50 ${acc.tone}`}
                  >
                    {quickBusy === acc.role ? "Signing in…" : acc.password ? `Login: ${acc.label}` : `Fill: ${acc.label}`}
                  </button>
                ))}
              </div>
              {quickError && <p className="mt-2 text-xs font-semibold text-rubric">{quickError}</p>}
              <p className="mt-1.5 text-[11px] text-fade">Student &amp; Faculty sign in immediately. Super Admin pre-fills your email so you just type your password.</p>
            </div>
          )}

          <div className="mt-6 rounded-2xl border border-gold/30 bg-amber-soft px-4 py-3 text-xs text-[#694810]">
            <strong className="flex items-center gap-1.5 text-forest">
              <Icon name="shield" className="size-3.5 text-gold" />
              Need login access?
            </strong>
            Only your institution&apos;s <strong>Super Admin</strong> can generate, reset, or revoke accounts. Public sign-up is disabled.
          </div>
        </div>
      </div>
    </div>
  );
}
