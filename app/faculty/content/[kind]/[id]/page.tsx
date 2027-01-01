import Link from "next/link";
import { notFound } from "next/navigation";
import { saveContent } from "@/app/actions/content";
import { ActionForm } from "@/components/form";
import { ITEM_PATH, ITEM_TABLE } from "@/lib/content";
import { db } from "@/lib/supabase/server";

export default async function Editor({ params, searchParams }: { params: Promise<{ kind: string; id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { kind, id } = await params;
  if (!(kind in ITEM_TABLE)) notFound();
  const k = kind as keyof typeof ITEM_TABLE;
  const s = await db();
  const isNew = id === "new";
  const children = { shloka: ", shloka_word_meanings(*)", herb: ", herb_properties(*)", classification: ", classification_types(*)" }[k];
  const x: any = isNew ? {} : (await s.from(ITEM_TABLE[k]).select("*" + children).eq("id", id).maybeSingle()).data;
  if (!x) notFound();
  const sources = k === "shloka" ? (await s.from("shloka_sources").select("*").order("name")).data ?? [] : [];
  const quiz = isNew ? [] : ((await s.from("exercises").select("exercise_questions(*)").eq("kind", k).eq("item_id", id)).data ?? []).flatMap((e: any) => e.exercise_questions);
  const ordered = (rows: any[] = []) => [...rows].sort((a, b) => a.position - b.position);

  const field = (name: string, label: string, rows = 0, value = x[name], cls = "", required = false) => (
    <label className="label">{label}
      {rows ? <textarea className={`field ${cls}`} name={name} rows={rows} defaultValue={value ?? ""} required={required} />
        : <input className={`field ${cls}`} name={name} defaultValue={value ?? ""} required={required} />}
    </label>
  );
  return (
    <div className="max-w-2xl">
      <p><Link className="underline" href="/faculty/content">All content</Link></p>
      <h1 className="my-3">{isNew ? `New ${k}` : `Edit ${k}`}</h1>
      {(await searchParams).saved && <p role="status" className="mb-3 font-bold text-moss">Saved. {!isNew && <Link className="underline" href={`${ITEM_PATH[k]}/${id}`}>Preview as a student</Link>}</p>}
      <ActionForm action={saveContent} submit="Save">
        <input type="hidden" name="kind" value={k} />
        {!isNew && <input type="hidden" name="id" value={id} />}
        {k === "shloka" && <>
          {field("title", "Title", 0, x.title, "", true)}
          {field("devanagari", "Sanskrit in Devanagari, one line per line of the verse", 3, x.devanagari, "deva text-xl", true)}
          {field("transliteration", "Transliteration", 3)}
          <label className="label">Source text<select className="field" name="source_id" defaultValue={x.source_id ?? ""}><option value="">Not set</option>{sources.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></label>
          {field("new_source", "Or add a new source", 0, "")}
          {field("reference", "Chapter and section reference")}
          {field("context", "Classical context", 2)}
          {field("sandhi_vicheda", "Sandhi-vicheda", 4, x.sandhi_vicheda, "deva")}
          {field("words", "Words, one per line:  word | English | Hindi | grammar | sandhi", 8, ordered(x.shloka_word_meanings).map((w) => [w.word, w.meaning_en, w.meaning_hi, w.grammar, w.sandhi].map((v) => v ?? "").join(" | ")).join("\n"), "deva")}
          {field("translation", "Complete translation", 3)}
          {field("line_translations", "Line-by-line translation, one per line of the verse", 3)}
          {field("explanation", "Simple explanation", 3)}
          {field("memory_trick", "Trick to remember this verse", 2)}{field("real_example", "Real-life example", 2)}
          <label className="label">Difficulty<select className="field" name="difficulty" defaultValue={x.difficulty ?? 1}><option value={1}>Easy</option><option value={2}>Moderate</option><option value={3}>Hard</option></select></label>
          <label className="label">Recording of the full verse {x.audio_url ? "(replaces the current one)" : ""}<input className="field" type="file" name="audio" accept="audio/*" /></label>
          {(x.devanagari ?? "").split("\n").filter((l: string) => l.trim()).map((_: string, i: number) => (
            <label key={i} className="label">Recording of line {i + 1}<input className="field" type="file" name={`line_audio_${i + 1}`} accept="audio/*" /></label>
          ))}
          <p className="mb-4 text-sm text-fade">Upload only recordings you have checked. One save can carry about 4 MB in total, so add recordings a few at a time.</p>
        </>}
        {k === "herb" && <>
          {field("sanskrit_name", "Sanskrit name", 0, x.sanskrit_name, "", true)}
          {field("botanical_name", "Botanical name", 0, x.botanical_name, "", true)}
          {field("common_name", "Common name")}{field("family", "Family")}{field("identification", "Identification", 3)}
          {["rasa", "guna", "virya", "vipaka", "prabhava", "karma", "part used"].map((p) => <div key={p}>{field(`prop_${p}`, p[0].toUpperCase() + p.slice(1), 0, x.herb_properties?.find((r: any) => r.property === p)?.value)}</div>)}
          {field("uses", "Relevant uses (from your academic source)", 3)}{field("notes", "Academic notes", 3)}{field("reference", "Reference")}
          <label className="label">Photograph you have the right to use<input className="field" type="file" name="image" accept="image/*" /></label>
        </>}
        {k === "classification" && <>
          {field("title", "Title", 0, x.title, "", true)}{field("definition", "Definition", 2)}{field("total_count", "Count")}{field("reference", "Source reference")}{field("memory_aid", "Memory aid", 2)}
          {field("types", "Types, one per line:  name | description", 8, ordered(x.classification_types).map((t) => `${t.name} | ${t.description}`).join("\n"))}
          {field("modern_reference", "Modern scientific reference (fills the comparison page)")}{field("modern_count", "Modern count")}{field("comparison_note", "How the two differ", 3)}
        </>}
        {field("quiz", "Quiz, one question per line:  question | correct answer | wrong | wrong", 4, quiz.map((q: any) => [q.prompt, q.options[q.correct_index], ...q.options.filter((_: string, i: number) => i !== q.correct_index)].join(" | ")).join("\n"))}
        <label className="label">Status<select className="field" name="status" defaultValue={x.status ?? "draft"}>
          <option value="draft">Draft</option><option value="pending_verification">Pending verification</option><option value="approved">Approved, not yet published</option><option value="published">Published</option>
        </select></label>
        <label className="label"><input type="checkbox" name="is_sample" defaultChecked={x.is_sample} /> This is unverified demo content</label>
      </ActionForm>
    </div>
  );
}
