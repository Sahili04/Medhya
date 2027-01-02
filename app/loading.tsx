export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto max-w-6xl space-y-5 px-4 py-6 animate-pulse">
      <div className="h-52 w-full rounded-[1.75rem] bg-sage/60 sm:h-60" />
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => <div key={i} className="h-24 rounded-2xl bg-white border border-rule" />)}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => <div key={i} className="h-44 rounded-2xl bg-white border border-rule" />)}
      </div>
    </div>
  );
}
