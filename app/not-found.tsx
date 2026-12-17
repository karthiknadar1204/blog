import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <div className="prose">
        <p>There’s no page at this address. <Link href="/">Back to writing</Link></p>
      </div>
    </>
  );
}
