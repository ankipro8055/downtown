import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-6">
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-[#050505] to-[#0a0a0a]" />
      <div className="relative z-10 mx-auto w-full max-w-lg px-4 text-center">
        <span className="font-display text-[5rem] font-bold leading-none text-[#c9a961]/10 sm:text-[12rem]">404</span>
        <h1 className="-mt-8 font-display text-4xl text-[#f5efe6]">Page not found</h1>
        <p className="mt-4 text-sm text-white/55">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link href="/" className="btn-gold">
            <span>Go Home</span>
          </Link>
          <Link href="/menu" className="btn-ghost">
            <span>Browse Menu</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
