import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1>That page was not found</h1>
      <p className="my-3">The item may have been removed or is not published yet.</p>
      <Link className="btn" href="/">Go home</Link>
    </div>
  );
}
