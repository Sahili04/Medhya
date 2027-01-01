"use client";
import { startTransition, useActionState } from "react";
import type { FormState } from "@/app/actions/auth";
import { getDict, type Lang } from "@/lib/i18n";
import { Icon } from "./icons";

export function ActionForm({ action, submit, children, className, lang = "en" }: {
  action: (state: FormState, data: FormData) => Promise<FormState>; submit: string; children: React.ReactNode; className?: string; lang?: Lang;
}) {
  const [state, run, pending] = useActionState(action, null);
  const t = getDict(lang);
  return (
    <form className={className} onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => run(data)); }}>
      {children}
      {state?.error && (
        <div role="alert" className="mb-4 flex items-start gap-2.5 rounded-2xl border border-lotus/40 bg-lotus-soft px-4 py-3 text-sm font-semibold text-rubric">
          <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}
      {state?.message && (
        <div role="status" className="mb-4 flex items-start gap-2.5 rounded-2xl border border-emerald/40 bg-mint px-4 py-3 text-sm font-semibold text-forest">
          <Icon name="check" className="mt-0.5 size-4 shrink-0 text-emerald" />
          <span>{state.message}</span>
        </div>
      )}
      <button className="btn w-full sm:w-auto" disabled={pending}>{pending ? t.pleaseWait : submit}</button>
    </form>
  );
}

export function Confirm({ children, question, className }: { children: React.ReactNode; question: string; className?: string }) {
  return <button className={className} onClick={(e) => { if (!confirm(question)) e.preventDefault(); }}>{children}</button>;
}
