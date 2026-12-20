"use client";

import { useEffect, useState } from "react";
import { LuCheck, LuPlus, LuSearch, LuX } from "react-icons/lu";

type GithubRepositoryOption = {
  id: number;
  full_name: string;
};

const REPO_SLUG_REGEX = /^[\w.-]+\/[\w.-]+$/;

function normalizeManualRepo(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
    .replace(/^github\.com\//i, "")
    .replace(/\.git$/i, "")
    .replace(/\/+$/, "");
}

export function DashboardForm({
  title,
  submitLabel,
  submittingLabel,
  token,
  initialName = "",
  initialRepos = [],
  onCancel,
  onSubmit,
}: {
  title: string;
  submitLabel: string;
  submittingLabel: string;
  token: string;
  initialName?: string;
  initialRepos?: string[];
  onCancel: () => void;
  onSubmit: (payload: { name: string; repositories: string[] }) => Promise<void>;
}) {
  const [name, setName] = useState(initialName);
  const [selectedRepos, setSelectedRepos] = useState<Set<string>>(
    () => new Set(initialRepos),
  );
  const [manualRepo, setManualRepo] = useState("");
  const [manualRepoError, setManualRepoError] = useState<string | null>(null);
  const [repoSearch, setRepoSearch] = useState("");
  const [userRepos, setUserRepos] = useState<GithubRepositoryOption[]>([]);
  const [isLoadingRepos, setIsLoadingRepos] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const loadRepos = async () => {
      setIsLoadingRepos(true);
      try {
        const res = await fetch(
          "https://api.github.com/user/repos?sort=updated&per_page=100",
          {
            headers: { Authorization: `token ${token}` },
            signal: controller.signal,
          },
        );
        if (res.ok && active) {
          const data: GithubRepositoryOption[] = await res.json();
          setUserRepos(Array.isArray(data) ? data : []);
        }
      } catch {
        // Manual entry remains available
      } finally {
        if (active) setIsLoadingRepos(false);
      }
    };
    void loadRepos();
    return () => {
      active = false;
      controller.abort();
    };
  }, [token]);

  const toggleRepo = (fullName: string) => {
    setSelectedRepos((prev) => {
      const next = new Set(prev);
      if (next.has(fullName)) {
        next.delete(fullName);
      } else {
        next.add(fullName);
      }
      return next;
    });
  };

  const addManualRepo = (): string | null => {
    const normalized = normalizeManualRepo(manualRepo);
    if (!normalized) return null;
    if (!REPO_SLUG_REGEX.test(normalized)) {
      setManualRepoError("Use the format owner/repo (or paste a GitHub repo URL).");
      return null;
    }
    setManualRepoError(null);
    setSelectedRepos((prev) => new Set(prev).add(normalized));
    setManualRepo("");
    return normalized;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Give this dashboard a name.");
      return;
    }

    const finalRepos = new Set(selectedRepos);
    if (manualRepo.trim()) {
      const normalized = normalizeManualRepo(manualRepo);
      if (!REPO_SLUG_REGEX.test(normalized)) {
        setManualRepoError(
          "Use the format owner/repo (or paste a GitHub repo URL).",
        );
        return;
      }
      finalRepos.add(normalized);
      setSelectedRepos(finalRepos);
      setManualRepo("");
      setManualRepoError(null);
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        name: trimmedName,
        repositories: Array.from(finalRepos),
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save dashboard.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredRepos = userRepos.filter((r) =>
    r.full_name.toLowerCase().includes(repoSearch.trim().toLowerCase()),
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="mb-5 flex items-center justify-between gap-4 border-b border-border pb-4">
        <h2 className="text-lg font-bold tracking-tight text-ink">{title}</h2>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md p-1.5 text-ink-muted transition-colors hover:bg-canvas hover:text-ink cursor-pointer"
          aria-label="Close form"
        >
          <LuX className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-5">
        <div>
          <label
            htmlFor="dashboardNameInput"
            className="block text-sm font-semibold text-ink"
          >
            Dashboard name
          </label>
          <input
            id="dashboardNameInput"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. Client Sprint, Core Platform, Mobile Releases"
            required
            className="mt-1.5 w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent"
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-ink">
              Repositories
            </span>
            <span className="font-mono text-xs tabular-nums text-ink-muted">
              {selectedRepos.size} selected
            </span>
          </div>

          {selectedRepos.size > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {Array.from(selectedRepos).map((repoName) => (
                <span
                  key={repoName}
                  className="inline-flex items-center gap-1.5 rounded-md border border-accent-border/60 bg-accent-soft px-2.5 py-1 font-mono text-xs font-medium text-accent-ink"
                >
                  {repoName}
                  <button
                    type="button"
                    onClick={() => toggleRepo(repoName)}
                    className="rounded p-0.5 hover:bg-accent-soft-hover cursor-pointer"
                    aria-label={`Remove ${repoName}`}
                  >
                    <LuX className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="mt-3">
            {isLoadingRepos ? (
              <div className="space-y-2 rounded-lg border border-border bg-surface-subtle p-3">
                <div className="h-4 w-48 animate-pulse rounded bg-border/60" />
                <div className="h-4 w-64 animate-pulse rounded bg-border/60" />
                <div className="h-4 w-40 animate-pulse rounded bg-border/60" />
              </div>
            ) : userRepos.length > 0 ? (
              <div>
                <div className="overflow-hidden rounded-lg border border-border-strong bg-surface">
                  <div className="relative border-b border-border bg-surface-subtle">
                    <LuSearch
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={repoSearch}
                      onChange={(e) => setRepoSearch(e.target.value)}
                      placeholder="Filter your GitHub repositories..."
                      aria-label="Filter your GitHub repositories"
                      className="w-full bg-transparent py-2 pr-3 pl-9 text-sm text-ink placeholder:text-ink-muted focus-visible:outline-offset-[-2px]"
                    />
                  </div>
                  <div className="max-h-52 divide-y divide-border overflow-y-auto">
                    {filteredRepos.length === 0 ? (
                      <p className="px-3 py-4 text-center text-xs text-ink-muted">
                        No matching repositories found.
                      </p>
                    ) : (
                      filteredRepos.map((repo) => {
                        const checked = selectedRepos.has(repo.full_name);
                        return (
                          <label
                            key={repo.id}
                            className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm transition-colors hover:bg-surface-hover ${
                              checked ? "bg-accent-soft/40" : ""
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleRepo(repo.full_name)}
                                className="h-4 w-4 rounded border-border-strong accent-accent"
                              />
                              <span className="truncate font-mono text-xs text-ink">
                                {repo.full_name}
                              </span>
                            </span>
                            {checked && (
                              <LuCheck
                                className="h-3.5 w-3.5 shrink-0 text-accent"
                                aria-hidden="true"
                              />
                            )}
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
                {userRepos.length >= 100 && (
                  <p className="mt-1.5 text-[11px] text-ink-muted">
                    Showing your 100 most recently updated repositories; add
                    others manually below.
                  </p>
                )}
              </div>
            ) : null}
          </div>

          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={manualRepo}
              onChange={(e) => {
                setManualRepo(e.target.value);
                if (manualRepoError) setManualRepoError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addManualRepo();
                }
              }}
              placeholder="Or add manually: owner/repo"
              aria-label="Add repository manually"
              className="flex-1 rounded-lg border border-border-strong bg-surface px-3 py-2 font-mono text-xs text-ink placeholder:font-sans placeholder:text-ink-muted focus:border-accent"
            />
            <button
              type="button"
              onClick={addManualRepo}
              disabled={!manualRepo.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <LuPlus className="h-3.5 w-3.5" aria-hidden="true" />
              Add
            </button>
          </div>
          {manualRepoError && (
            <p className="mt-1.5 text-xs font-medium text-red-700" role="alert">
              {manualRepoError}
            </p>
          )}
        </div>

        {error && (
          <p className="text-xs font-medium text-red-700" role="alert">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? submittingLabel : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
