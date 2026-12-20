"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof error.digest === "string"
      ? error.digest
      : undefined;

  return (
    <main className="mx-auto max-w-xl px-5 py-16 sm:px-8">
      <div className="rounded-xl border border-border bg-surface p-6 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          We hit an unexpected error loading this page. This is usually
          temporary, so try again. If it keeps happening, GitHub may be
          unavailable or your access token may need to be reset.
        </p>
        {digest && (
          <p className="mt-3 font-mono text-xs text-ink-muted">
            Error reference: <code>{digest}</code>
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => retry()}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover cursor-pointer"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-hover"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
