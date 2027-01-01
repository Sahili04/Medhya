import Link from "next/link";
import { ITEM_NAME, ITEM_TABLE } from "@/lib/content";
import { db } from "@/lib/supabase/server";

export default async function Content() {
  const s = await db();
  const groups = await Promise.all((["shloka", "herb", "classification"] as const).map(async (kind) => ({
    kind, rows: ((await s.from(ITEM_TABLE[kind]).select(`id, status, is_sample, title:${ITEM_NAME[kind]}`).order("created_at")).data ?? []) as unknown as { id: string; status: string; is_sample: boolean; title: string }[],
  })));
  return (
    <>
      <h1>Academic content</h1>
      <p><Link className="underline" href="/learn">Browse by chapter and edit memory tricks</Link></p>
      <p className="max-w-prose text-fade">Students see published items. Demo items are also visible, with a warning, until you verify them or move them to draft.</p>
      {groups.map((g) => (
        <section key={g.kind} className="section">
          <h2 className="capitalize">{g.kind}s ({g.rows.length})</h2>
          <ul className="rows max-h-96 overflow-y-auto">
            {g.rows.map((r) => (
              <li key={r.id} className="flex flex-wrap justify-between gap-2"><Link className="underline" href={`/faculty/content/${g.kind}/${r.id}`}>{r.title}</Link><span className="text-sm text-fade">{r.status.replace("_", " ")}{r.is_sample ? ", demo" : ""}</span></li>
            ))}
          </ul>
          <Link className="btn btn-quiet mt-3" href={`/faculty/content/${g.kind}/new`}>Add a {g.kind}</Link>
        </section>
      ))}
    </>
  );
}
