import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-32 text-center">
      <h1 className="display text-6xl">404</h1>
      <p className="mt-3 text-mute">Aradığınız sayfa bulunamadı · Page not found</p>
      <Link href="/" className="btn-ink mt-8">neftravel.com</Link>
    </div>
  );
}
