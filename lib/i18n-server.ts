import "server-only";
import { cookies } from "next/headers";
import { getDict, isLang, LANG_COOKIE, type Lang } from "./i18n";

export async function getLang(): Promise<Lang> {
  const c = await cookies();
  const val = c.get(LANG_COOKIE)?.value;
  return isLang(val) ? val : "en";
}

export async function getI18n() {
  const lang = await getLang();
  return { lang, t: getDict(lang) };
}
