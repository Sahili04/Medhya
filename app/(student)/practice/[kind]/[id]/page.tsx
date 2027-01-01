import Link from "next/link";
import { notFound } from "next/navigation";
import { Player } from "@/components/player";
import { Verse } from "@/components/ui";
import { ITEM_PATH, loadItem } from "@/lib/content";
import { buildExercise, EXERCISE_NAMES, exerciseTypes, type ItemKind } from "@/lib/exercises";

export const dynamic = "force-dynamic";

export default async function Practice({ params, searchParams }: {
  params: Promise<{ kind: string; id: string }>; searchParams: Promise<{ type?: string; seed?: string }>;
}) {
  const { kind, id } = await params;
  const q = await searchParams;
  if (!(kind in ITEM_PATH)) notFound();
  const data = await loadItem(kind as ItemKind, id);
  if (!data) notFound();
  const types = exerciseTypes(data);
  const type = q.type && types.includes(q.type) ? q.type : types[0];
  // The seed stays in the address so the server can rebuild the same questions when grading.
  const seed = Number.isInteger(Number(q.seed)) && q.seed ? Number(q.seed) : Math.floor(Math.random() * 1e9);
  const rounds = buildExercise(data, type, seed).map((k) => k.round);
  const back = `${ITEM_PATH[kind as ItemKind]}/${id}`;
  const following = types[types.indexOf(type) + 1];
  const next = following ? { href: `/practice/${kind}/${id}?type=${following}`, label: `Next: ${EXERCISE_NAMES[following]}` }
    : kind === "shloka" ? { href: `/recite/${id}`, label: "Next: recite aloud" } : null;
  return (
    <div className="mx-auto max-w-2xl">
      <p><Link className="underline" href={back}>Back to the lesson</Link></p>
      <h1 className="my-3">{EXERCISE_NAMES[type]}</h1>
      {data.kind === "shloka" && type === "lines" && (
        <details className="mb-4" open><summary className="cursor-pointer">Read the verse (close it before answering)</summary><div className="folio mt-2"><Verse text={data.devanagari} className="text-lg" /></div></details>
      )}
      {rounds.length
        ? <Player key={`${type}-${seed}`} kind={kind as ItemKind} id={id} type={type} seed={seed} rounds={rounds} back={back} retry={`/practice/${kind}/${id}?type=${type}&seed=${seed + 1}`} next={next} />
        : <p>No questions have been added for this yet.</p>}
    </div>
  );
}
