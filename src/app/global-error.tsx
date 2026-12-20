"use client";

import { useEffect } from "react";

// Rendered in place of the root layout when it fails, so globals.css, custom
// fonts and <AppShell /> are unavailable. Keep styling inline and self-contained.
const styles = {
  body: {
    margin: 0,
    minHeight: "100vh",
    background: "#f3f6f9",
    color: "#0f172a",
    fontFamily:
      'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
  main: {
    maxWidth: "36rem",
    margin: "0 auto",
    padding: "4rem 1.5rem",
  },
  card: {
    background: "#ffffff",
    border: "1px solid #dce4ec",
    borderRadius: "0.75rem",
    padding: "2rem",
  },
  title: { margin: 0, fontSize: "1.5rem", lineHeight: 1.2, fontWeight: 700 },
  text: {
    marginTop: "0.75rem",
    color: "#435366",
    fontSize: "0.875rem",
    lineHeight: 1.6,
  },
  digest: {
    marginTop: "0.75rem",
    fontSize: "0.75rem",
    color: "#5c6f84",
    fontFamily: "ui-monospace, monospace",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.625rem",
    marginTop: "1.5rem",
  },
  primary: {
    padding: "0.5rem 1rem",
    border: "none",
    borderRadius: "0.5rem",
    background: "#005d8f",
    color: "#ffffff",
    font: "inherit",
    fontSize: "0.875rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  secondary: {
    padding: "0.5rem 1rem",
    border: "1px solid #c3d0dc",
    borderRadius: "0.5rem",
    background: "#ffffff",
    color: "#0f172a",
    fontSize: "0.875rem",
    fontWeight: 600,
    textDecoration: "none",
  },
} satisfies Record<string, React.CSSProperties>;

export default function GlobalError({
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
    <html lang="en">
      <body style={styles.body}>
        <title>Something went wrong | GitHub Repositories Viewer</title>
        <main style={styles.main}>
          <div style={styles.card}>
            <h1 style={styles.title}>Something went wrong</h1>
            <p style={styles.text}>
              GitHub Repositories Viewer couldn&apos;t load. This is usually
              temporary, so try again in a moment.
            </p>
            {digest && (
              <p style={styles.digest}>
                Error reference: <code>{digest}</code>
              </p>
            )}
            <div style={styles.actions}>
              <button
                type="button"
                onClick={() => retry()}
                style={styles.primary}
              >
                Try again
              </button>
              {/* Full reload on purpose: the app shell itself failed. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/" style={styles.secondary}>
                Back to home
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
