export default function Loading() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-6">
      <div className="mx-auto flex w-full max-w-full flex-col items-center gap-4 px-4">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 animate-bounce rounded-full bg-[#c9a961]" style={{ animationDelay: "0ms" }} />
          <span className="h-3 w-3 animate-bounce rounded-full bg-[#c9a961]" style={{ animationDelay: "150ms" }} />
          <span className="h-3 w-3 animate-bounce rounded-full bg-[#c9a961]" style={{ animationDelay: "300ms" }} />
        </div>
        <p className="text-sm font-medium uppercase tracking-[0.22em] text-white/40">Loading</p>
      </div>
    </main>
  );
}
