import Link from "next/link";
import { EXERCISE_NAMES, exerciseTypes, type ItemData } from "@/lib/exercises";
import { Icon } from "./icons";

export function PracticeLinks({ data, kind, id }: { data: ItemData; kind: string; id: string }) {
  return (
    <section className="card p-5">
      <h2>Practice &amp; Test Yourself</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {exerciseTypes(data).map((t) => (
          <Link key={t} className="btn btn-quiet justify-between" href={`/practice/${kind}/${id}?type=${t}`}>
            <span>{t === "recall" && kind === "herb" ? "Fill in the name" : t === "recall" ? "Recall challenge" : EXERCISE_NAMES[t]}</span>
            <Icon name="arrow" className="size-4" />
          </Link>
        ))}
      </div>
    </section>
  );
}
