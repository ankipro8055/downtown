"use client";

import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-6">
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-[#050505] to-[#0a0a0a]" />
      <div className="relative z-10 mx-auto w-full max-w-lg px-4 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-rose-500/15">
          <svg className="h-10 w-10 text-rose-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4M12 16h.01" />
          </svg>
        </div>
        <h1 className="font-display text-3xl text-[#f5efe6]">Something went wrong</h1>
        <p className="mt-3 text-sm text-white/55">
          An unexpected error occurred. Please try again.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <button onClick={reset} className="btn-gold">
            <span>Try Again</span>
          </button>
          <Link href="/" className="btn-ghost">
            <span>Go Home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
