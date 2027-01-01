"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { db } from "@/lib/supabase/browser";

/** Re-reads the page from the database every 15 seconds while it is on screen. */
export function Live() {
  const router = useRouter();
  const [at, setAt] = useState("");
  useEffect(() => {
    const tick = () => { if (document.visibilityState === "visible") { router.refresh(); setAt(new Date().toLocaleTimeString("en-IN")); } };
    const t = setInterval(tick, 15_000);
    return () => clearInterval(t);
  }, [router]);
  return <p className="text-sm text-fade" role="status">Refreshes every 15 seconds{at && `. Last updated ${at}`}</p>;
}

/** Records time spent: only while the tab is visible and was touched in the last two minutes. */
export function Heartbeat() {
  useEffect(() => {
    const supabase = db();
    let touched = Date.now();
    const touch = () => (touched = Date.now());
    const ping = () => { if (document.visibilityState === "visible" && Date.now() - touched < 120_000) void supabase.rpc("study_ping").then(() => {}); };
    const events = ["pointerdown", "keydown", "scroll"];
    events.forEach((e) => addEventListener(e, touch, { passive: true }));
    ping();
    const t = setInterval(ping, 30_000);
    return () => { clearInterval(t); events.forEach((e) => removeEventListener(e, touch)); };
  }, []);
  return null;
}
