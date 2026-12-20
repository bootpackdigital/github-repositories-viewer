import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found | GitHub Repositories Viewer",
};

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-5 py-16 sm:px-8">
      <div className="rounded-xl border border-border bg-surface p-6 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          We couldn&apos;t find that page. It may have been moved, or if you
          were opening a dashboard, it may have been deleted.
        </p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link
            href="/"
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            View repositories
          </Link>
          <Link
            href="/dashboards"
            className="rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-hover"
          >
            Go to dashboards
          </Link>
        </div>
      </div>
    </main>
  );
}
