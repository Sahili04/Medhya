import { notFound } from "next/navigation";
import { PracticeLinks } from "@/components/practice-links";
import { SampleNote } from "@/components/ui";
import { loadItem } from "@/lib/content";
import { db } from "@/lib/supabase/server";

export default async function HerbPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: h } = await (await db()).from("herb_modules").select("*, herb_properties(*)").eq("id", id).maybeSingle();
  const item = h && (await loadItem("herb", id));
  if (!h || !item) notFound();
  const rows: [string, string | null][] = [["Common name", h.common_name], ["Family", h.family], ["Identification", h.identification],
    ...h.herb_properties.map((p: any) => [p.property[0].toUpperCase() + p.property.slice(1), p.value] as [string, string]),
    ["Relevant uses", h.uses], ["Notes", h.notes], ["Reference", h.reference]];
  return (
    <article className="max-w-2xl">
      <h1 className="deva">{h.sanskrit_name}</h1>
      <p className="font-serif text-xl italic">{h.botanical_name}</p>
      <SampleNote item={h} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {h.image_url && <img src={h.image_url} alt={`Photograph of ${h.botanical_name}`} className="my-4 max-h-80 rounded-lg" />}
      <table className="mt-4"><tbody>{rows.filter(([, v]) => v).map(([k, v]) => <tr key={k}><th className="w-40">{k}</th><td>{v}</td></tr>)}</tbody></table>
      <p className="mt-3 text-sm text-fade">For study only. This is not treatment advice.</p>
      <PracticeLinks data={item} kind="herb" id={id} />
    </article>
  );
}
