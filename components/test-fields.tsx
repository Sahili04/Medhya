const local = (d: Date) => new Date(d.getTime() + 330 * 60000).toISOString().slice(0, 16);

export function TestFields({ classes, test }: { classes: { id: string; name: string }[]; test?: any }) {
  return (
    <>
      {test && <input type="hidden" name="id" value={test.id} />}
      <label className="label">Title<input className="field" name="title" required defaultValue={test?.title} /></label>
      <label className="label">Instructions<textarea className="field" name="instructions" rows={2} defaultValue={test?.instructions ?? ""} /></label>
      <label className="label">Batch<select className="field" name="class_id" defaultValue={test?.class_id}>{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <div className="grid gap-x-4 sm:grid-cols-2">
        <label className="label">Opens (IST)<input className="field" type="datetime-local" name="start_at" required defaultValue={local(test ? new Date(test.start_at) : new Date())} /></label>
        <label className="label">Closes (IST)<input className="field" type="datetime-local" name="due_at" required defaultValue={local(test ? new Date(test.due_at) : new Date(Date.now() + 7 * 864e5))} /></label>
        <label className="label">Minutes allowed<input className="field" type="number" name="duration_min" min={1} max={180} defaultValue={test?.duration_min ?? 20} /></label>
        <label className="label">Attempts allowed<input className="field" type="number" name="max_attempts" min={1} max={10} defaultValue={test?.max_attempts ?? 1} /></label>
      </div>
    </>
  );
}
