import Link from "next/link";
import { exName } from "@/lib/content-i18n";
import { exerciseTypes, type ItemData } from "@/lib/exercises";
import { getDict, type Lang } from "@/lib/i18n";
import { Icon } from "./icons";

export function PracticeLinks({ data, kind, id, lang = "en" }: { data: ItemData; kind: string; id: string; lang?: Lang }) {
  const t = getDict(lang);
  return (
    <section className="card p-5">
      <h2>{t.practiceAndMemorize}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {exerciseTypes(data).map((key) => (
          <Link key={key} className="btn btn-quiet justify-between" href={`/practice/${kind}/${id}?type=${key}`}>
            <span>{exName(key, lang)}</span>
            <Icon name="arrow" className="size-4" />
          </Link>
        ))}
      </div>
    </section>
  );
}
