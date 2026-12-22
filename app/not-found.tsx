import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-content-center justify-items-center gap-4 px-6 text-center">
      <p className="text-sm text-accent">404</p>
      <h1 className="h2">Lost in space.</h1>
      <p className="text-muted">There is nothing at these coordinates.</p>
      <Link href="/" className="btn bg-accent text-bg">Return home</Link>
    </main>
  );
}
