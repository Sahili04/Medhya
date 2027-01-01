import Link from "next/link";
import { saveTest } from "@/app/actions/tests";
import { Banner } from "@/components/banner";
import { ActionForm } from "@/components/form";
import { Icon } from "@/components/icons";
import { TestFields } from "@/components/test-fields";
import { Empty } from "@/components/ui";
import { when } from "@/lib/format";
import { getI18n } from "@/lib/i18n-server";
import { db } from "@/lib/supabase/server";

export default async function Tests() {
  const [{ t }, s] = await Promise.all([getI18n(), db()]);
  const [classes, tests] = await Promise.all([
    s.from("classes").select("id, name").order("name"),
    s.from("tests").select("id, title, due_at, published, classes(name)").order("created_at", { ascending: false }),
  ]);
  return (
    <div className="space-y-6">
      <Banner src="/images/scenes/scene-4.jpg" eyebrow={t.navTests} title={t.facultyTestsTitle}>
        {t.testsSub}
      </Banner>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <section className="card p-5">
          <h2>{t.yourTests}</h2>
          {!tests.data?.length && <Empty>No tests yet. Create your first assessment on the right.</Empty>}
          <div className="space-y-3">
            {tests.data?.map((t: any) => (
              <Link key={t.id} href={`/faculty/tests/${t.id}`} className="card-soft card-hover flex flex-wrap items-center justify-between gap-2 p-4">
                <div>
                  <strong className="font-serif text-lg text-forest">{t.title}</strong>
                  <p className="text-xs text-fade">{t.classes?.name} · closes {when(t.due_at)}</p>
                </div>
                <span className={`pill ${t.published ? "pill-sage" : "pill-gold"}`}>
                  {t.published ? "Published" : "Draft"}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="card p-6">
          <h2 className="flex items-center gap-2">
            <Icon name="plus" className="size-5 text-emerald" />
            {t.newCustomTest}
          </h2>
          {!classes.data?.length ? (
            <Empty>Create a batch first.</Empty>
          ) : (
            <ActionForm action={saveTest} submit="Create and add questions">
              <TestFields classes={classes.data} />
            </ActionForm>
          )}
        </section>
      </div>
    </div>
  );
}
