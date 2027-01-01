import { test } from "node:test";
import assert from "node:assert/strict";
import { compare } from "../lib/compare.ts";
import { buildExercise, exerciseTypes, gradeExercise, type ShlokaData } from "../lib/exercises.ts";

const verse = "वायुः पित्तं कफश्चोक्तः शारीरो दोषसंग्रहः।\nमानसः पुनरुद्दिष्टो रजश्च तम एव च॥";

test("exact recitation scores 100", () => assert.equal(compare(verse, verse).score, 100));
test("missing ending is reported", () => {
  const r = compare(verse, verse.split("\n")[0]);
  assert.ok(r.incomplete);
  assert.equal(r.words.filter((w) => w.status === "missing").length, 6);
});
test("split compound still counts", () => assert.equal(compare(verse, verse.replace("दोषसंग्रहः", "दोष संग्रहः")).completion, 100));
test("repeats and wrong words are flagged", () => {
  const r = compare(verse, verse.replace("पित्तं", "पित्तं पित्तं").replace("शारीरो", "मधुरो"));
  assert.deepEqual(r.repeated, ["पित्तं"]);
  assert.ok(r.words.some((w) => w.status !== "correct"));
});
test("silence scores zero", () => assert.equal(compare(verse, "").score, 0));

const data: ShlokaData = {
  kind: "shloka", title: "Doshas", reference: "1.57", devanagari: verse, transliteration: null, questions: [],
  words: [["वायुः", "vayu"], ["पित्तं", "pitta"], ["कफः", "kapha"], ["रजः", "rajas"]].map(([word, meaning_en]) => ({ word, meaning_en })),
};
test("every exercise builds, and an empty answer earns nothing", () => {
  for (const type of exerciseTypes(data)) {
    const rounds = buildExercise(data, type, 7);
    assert.ok(rounds.length, type);
    assert.equal(gradeExercise(data, type, 7, []).score, 0, type);
  }
});
test("the correct order earns 100", () => {
  assert.equal(gradeExercise(data, "arrange", 3, [verse.replace(/[।॥]/g, " ").split(/\s+/).filter(Boolean)]).score, 100);
});

test("herb and classification exercises build and score nothing for blanks", () => {
  const herb = (n: number) => ({ sanskrit_name: `s${n}`, botanical_name: `b${n}`, common_name: null, image_url: null, props: { virya: n % 2 ? "Ushna" : "Shita" } });
  const items = [
    { kind: "herb" as const, herb: herb(1), others: [herb(2), herb(3)], questions: [] },
    { kind: "classification" as const, title: "Asthi", total_count: "300", questions: [], types: ["a", "b", "c", "d"].map((x) => ({ name: x, description: x + x })) },
  ];
  for (const item of items)
    for (const type of exerciseTypes(item)) {
      assert.ok(buildExercise(item, type, 2).length, type);
      assert.ok(gradeExercise(item, type, 2, []).score <= (type === "flashcard" ? 40 : 0), type);
    }
});
