import Link from "next/link";
import { notFound } from "next/navigation";
import { Listen } from "@/components/audio";
import { Reciter } from "@/components/reciter";
import { Verse } from "@/components/ui";
import { db } from "@/lib/supabase/server";

export default async function Recite({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data } = await (await db()).from("shlokas").select("title, devanagari, audio_url").eq("id", id).maybeSingle();
  if (!data) notFound();
  return (
    <div className="mx-auto max-w-2xl">
      <p><Link className="underline" href={`/shloka/${id}`}>Back to the lesson</Link></p>
      <h1 className="my-3">Recite: {data.title}</h1>
      <Listen label="Listen" url={data.audio_url} text={data.devanagari} />
      <details className="my-3"><summary className="cursor-pointer">Show the verse</summary><div className="folio mt-2"><Verse text={data.devanagari} className="text-xl" /></div></details>
      <p className="note text-sm">This checks which words were recognised. It does not judge pronunciation, accent or metre. Speech tools are weak at Sanskrit, so a word marked wrong may have been said correctly. Ask your teacher to hear you.</p>
      <Reciter id={id} gemini={!!process.env.GEMINI_API_KEY} />
    </div>
  );
}
