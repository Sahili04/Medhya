"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { db } from "@/lib/supabase/browser";

/** Re-reads live data every 60 seconds (or immediately on click) without lagging navigation. */
export function Live() {
  const router = useRouter();
  const [at, setAt] = useState("");
  const [pending, start] = useTransition();
  const refresh = () => start(() => { router.refresh(); setAt(new Date().toLocaleTimeString("en-IN")); });

  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
        setAt(new Date().toLocaleTimeString("en-IN"));
      }
    }, 60_000);
    return () => clearInterval(t);
  }, [router]);

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-fade" role="status">
      <span>Auto-refreshes every 60s{at ? ` · Updated ${at}` : ""}</span>
      <button type="button" onClick={refresh} disabled={pending} className="rounded-full border border-rule bg-white px-2.5 py-0.5 font-semibold text-forest hover:bg-mint cursor-pointer disabled:opacity-50">
        {pending ? "Refreshing…" : "Refresh now"}
      </button>
    </div>
  );
}

/** Records time spent: delays initial ping so page load stays instant, then pings every 60s (< 75s DB window). */
export function Heartbeat() {
  useEffect(() => {
    const supabase = db();
    let touched = Date.now();
    const touch = () => (touched = Date.now());
    const ping = () => {
      if (document.visibilityState === "visible" && Date.now() - touched < 120_000) {
        void supabase.rpc("study_ping").then(() => {}, () => {});
      }
    };
    const events = ["pointerdown", "keydown", "scroll"];
    events.forEach((e) => addEventListener(e, touch, { passive: true }));
    const first = setTimeout(ping, 5_000);
    const t = setInterval(ping, 60_000);
    return () => { clearTimeout(first); clearInterval(t); events.forEach((e) => removeEventListener(e, touch)); };
  }, []);
  return null;
}
