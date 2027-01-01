"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setLang } from "@/app/actions/lang";
import { LANG_OPTIONS, type Lang } from "@/lib/i18n";

export function LangSwitch({ lang, compact = false }: { lang: Lang; compact?: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  function choose(code: Lang) {
    if (code === lang) return;
    start(async () => {
      await setLang(code);
      router.refresh();
    });
  }

  return (
    <div
      role="group"
      aria-label="Choose language"
      className={`inline-flex items-center rounded-full border border-rule bg-white p-0.5 shadow-sm ${pending ? "opacity-70" : ""}`}
    >
      {LANG_OPTIONS.map((opt) => {
        const active = opt.code === lang;
        return (
          <button
            key={opt.code}
            type="button"
            disabled={pending}
            onClick={() => choose(opt.code)}
            aria-pressed={active}
            title={opt.label}
            className={`rounded-full font-bold transition cursor-pointer whitespace-nowrap ${
              compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1 text-xs"
            } ${
              active
                ? "bg-forest text-white shadow-sm"
                : "text-fade hover:bg-mint hover:text-forest"
            }`}
          >
            {opt.short}
          </button>
        );
      })}
    </div>
  );
}
