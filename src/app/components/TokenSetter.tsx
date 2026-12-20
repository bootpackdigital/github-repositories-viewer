"use client";

import { useState } from "react";
import { AiFillGithub } from "react-icons/ai";
import {
  LuArrowRight,
  LuExternalLink,
  LuEye,
  LuEyeOff,
  LuKeyRound,
  LuShieldCheck,
} from "react-icons/lu";
import {
  GITHUB_CLIENT_ID,
  savePersonalAccessToken,
  startOAuthSignIn,
} from "../lib/useAuthToken";

export const TokenSetter = ({
  heading = "Connect your GitHub account",
  description = "Inspect repositories, collaborators, open pull requests, and multi-repo activity dashboards in one place.",
}: {
  heading?: string;
  description?: string;
}) => {
  const [tokenInput, setTokenInput] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = tokenInput.trim();
    if (!trimmed) {
      setError("Paste a GitHub personal access token to connect.");
      return;
    }
    setError(null);
    savePersonalAccessToken(trimmed);
  };

  return (
    <section className="mx-auto max-w-xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="rounded-xl border border-border bg-surface p-6 sm:p-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rail-bg text-rail-fg">
              <AiFillGithub className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-ink">
              {heading}
            </h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            {description}
          </p>
        </div>

        {GITHUB_CLIENT_ID && (
          <div className="mt-6">
            <button
              type="button"
              onClick={startOAuthSignIn}
              className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover cursor-pointer"
            >
              <AiFillGithub className="h-4 w-4" aria-hidden="true" />
              Sign in with GitHub
              <LuArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs font-medium text-ink-muted">
                or connect with a personal access token
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className={GITHUB_CLIENT_ID ? "" : "mt-6"}>
          <label
            htmlFor="githubToken"
            className="block text-sm font-semibold text-ink"
          >
            Personal Access Token
          </label>
          <p className="mt-1 text-xs text-ink-muted">
            Requires the <code className="rounded bg-canvas px-1 py-0.5 font-mono text-[11px] text-ink">repo</code> scope to read repositories, collaborators, and pull requests.
          </p>

          <div className="relative mt-2.5">
            <LuKeyRound
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              id="githubToken"
              type={showToken ? "text" : "password"}
              data-1p-ignore
              value={tokenInput}
              onChange={(e) => {
                setTokenInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              className="w-full rounded-lg border border-border-strong bg-surface py-2.5 pr-10 pl-9 font-mono text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-accent"
            />
            <button
              type="button"
              onClick={() => setShowToken((s) => !s)}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-ink-muted transition-colors hover:bg-canvas hover:text-ink"
              aria-label={showToken ? "Hide token" : "Show token"}
            >
              {showToken ? (
                <LuEyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <LuEye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {error && (
            <p className="mt-2 text-xs font-medium text-red-700" role="alert">
              {error}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <a
              href="https://github.com/settings/tokens/new?description=Repositories%20Viewer&scopes=repo&default_expires_at=none"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary underline decoration-border-strong transition-colors hover:text-accent hover:decoration-accent"
            >
              Generate a token on GitHub
              <LuExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover sm:w-auto cursor-pointer"
            >
              Save &amp; Connect
              <LuArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>

        <div className="mt-6 flex items-start gap-2.5 border-t border-border pt-4 text-xs text-ink-secondary">
          <LuShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <span>
            Your token is stored locally in your browser. Requests to GitHub
            use your token directly and you can sign out anytime from the
            sidebar.
          </span>
        </div>
      </div>
    </section>
  );
};
