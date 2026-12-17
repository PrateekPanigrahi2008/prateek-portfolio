
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080b0a] px-6 text-center text-zinc-200">
      <div className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/10 blur-[120px]" />

      <div className="relative z-10 max-w-xl">
        <p className="mb-5 text-sm font-semibold tracking-[0.4em] text-emerald-400">
          PRATEEK<span className="text-white">.</span>
        </p>

        <h1 className="text-8xl font-black tracking-tighter text-white md:text-9xl">
          404<span className="text-emerald-400">.</span>
        </h1>

        <h2 className="mt-5 text-2xl font-bold text-white md:text-3xl">
          Lost in the digital space?
        </h2>

        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-zinc-400 md:text-base">
          Looks like this page doesn't exist or may have moved.
          Let's get you back to somewhere familiar.
        </p>

        <Link
          href="/"
          className="mt-9 inline-flex items-center gap-3 rounded-full bg-emerald-400 px-7 py-3.5 text-sm font-bold text-black transition hover:bg-emerald-300 hover:shadow-lg hover:shadow-emerald-500/20"
        >
          <span>←</span>
          Back to Homepage
        </Link>

        <p className="mt-16 text-xs tracking-wider text-zinc-600">
          DESIGNED & BUILT BY PRATEEK
        </p>
      </div>
    </main>
  );
}
