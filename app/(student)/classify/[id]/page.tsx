import { notFound } from "next/navigation";
import { PracticeLinks } from "@/components/practice-links";
import { SampleNote } from "@/components/ui";
import { loadItem } from "@/lib/content";
import { db } from "@/lib/supabase/server";

export default async function Module({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: c } = await (await db()).from("shloka_classifications").select("*, classification_types(*)").eq("id", id).maybeSingle();
  const item = c && (await loadItem("classification", id));
  if (!c || !item) notFound();
  return (
    <article className="max-w-2xl">
      <h1>{c.title}</h1>
      <p className="mt-1">{c.definition}</p>
      <SampleNote item={c} />
      <p><strong>Count:</strong> {c.total_count}</p>
      <p className="text-fade">{c.reference}</p>
      {c.memory_aid && <p className="folio my-5 text-center font-serif text-lg">{c.memory_aid}</p>}
      <table><thead><tr><th>Type</th><th>Description</th></tr></thead>
        <tbody>{[...c.classification_types].sort((a, b) => a.position - b.position).map((t) => <tr key={t.id}><td className="font-bold">{t.name}</td><td>{t.description}</td></tr>)}</tbody>
      </table>
      <PracticeLinks data={item} kind="classification" id={id} />
    </article>
  );
}
