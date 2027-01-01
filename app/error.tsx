"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1>This page could not load</h1>
      <p className="my-3">Check your connection and try again. If it keeps happening, tell your faculty or administrator.</p>
      <button className="btn" onClick={reset}>Try again</button>
    </div>
  );
}
