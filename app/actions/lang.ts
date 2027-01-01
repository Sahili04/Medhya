"use server";
import { cookies } from "next/headers";
import { isLang, LANG_COOKIE } from "@/lib/i18n";

export async function setLang(next: string) {
  const lang = isLang(next) ? next : "en";
  const store = await cookies();
  store.set(LANG_COOKIE, lang, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
}
