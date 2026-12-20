"use client";

import { GithubCollaborator } from "@/types/GithubCollaborator";
import { GithubRepository } from "@/types/GithubRepository";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiFillGithub } from "react-icons/ai";
import {
  LuArchive,
  LuChevronDown,
  LuChevronUp,
  LuCircleAlert,
  LuExternalLink,
  LuGitPullRequest,
  LuLock,
  LuRefreshCw,
  LuSearch,
  LuUsers,
  LuX,
} from "react-icons/lu";
import { formatRelativeTime, getContrastTextColor } from "../lib/format";
import { useAuthToken } from "../lib/useAuthToken";
import { TokenSetter } from "./TokenSetter";

export const RepositoriesList = () => {
  const { token, checked, isSignedIn } = useAuthToken();
  const [repositories, setRepositories] = useState<GithubRepository[]>([]);
  const [pullCountsByRepo, setPullCountsByRepo] = useState<
    Record<number, number>
  >({});
  const [errorText, setErrorText] = useState<string | null>(null);
  const [filterText, setFilterText] = useState<string>("");
  const [isIncludingArchived, setIsIncludingArchived] =
    useState<boolean>(false);
  const [
    isRepositoriesWithPullRequestsOnly,
    setIsRepositoriesWithPullRequestsOnly,
  ] = useState<boolean>(false);
  const [isLoadingRepositories, setIsLoadingRepositories] =
    useState<boolean>(false);
  const [hasLoadedOnce, setHasLoadedOnce] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [refreshNonce, setRefreshNonce] = useState<number>(0);
  const abortRef = useRef<AbortController | null>(null);

  const handlePullsLoaded = useCallback((repoId: number, count: number) => {
    setPullCountsByRepo((prev) =>
      prev[repoId] === count ? prev : { ...prev, [repoId]: count },
    );
  }, []);

  const fetchAllRepositories = useCallback(
    async (authToken: string, bumpNonce = false) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoadingRepositories(true);
      setErrorText(null);
      if (bumpNonce) {
        setRefreshNonce((n) => n + 1);
      }

      try {
        const seen = new Map<number, GithubRepository>();
        let page = 1;
        let hasNext = true;

        while (hasNext && !controller.signal.aborted) {
          const repositoriesUrl = new URL("https://api.github.com/user/repos");
          repositoriesUrl.searchParams.append("sort", "updated");
          repositoriesUrl.searchParams.append("direction", "desc");
          repositoriesUrl.searchParams.append("per_page", "50");
          repositoriesUrl.searchParams.append("page", `${page}`);

          const response = await fetch(repositoriesUrl.href, {
            headers: {
              Authorization: `token ${authToken}`,
            },
            signal: controller.signal,
          });

          const responseData = await response.json();

          if (!response.ok || !Array.isArray(responseData)) {
            setErrorText(
              responseData?.message ||
                "Unable to load repositories. Check your GitHub connection and try again.",
            );
            // Keep already-loaded pages if a later page fails
            if (page === 1) {
              setRepositories([]);
            }
            return;
          }

          for (const repo of responseData as GithubRepository[]) {
            seen.set(repo.id, repo);
          }
          setRepositories(Array.from(seen.values()));

          const linkHeader = response.headers.get("Link");
          hasNext = Boolean(linkHeader?.includes(`rel="next"`));
          page += 1;
        }

        if (!controller.signal.aborted) {
          setLastSyncedAt(new Date());
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setErrorText(
            "Network error while fetching repositories. Please try again.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingRepositories(false);
          setHasLoadedOnce(true);
        }
      }
    },
    [],
  );

  // Auto-load repositories as soon as a valid token is present
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!token) {
        setRepositories([]);
        setPullCountsByRepo({});
        setErrorText(null);
        setLastSyncedAt(null);
        setHasLoadedOnce(false);
        return;
      }
      void fetchAllRepositories(token);
    }, 0);
    return () => {
      window.clearTimeout(id);
      abortRef.current?.abort();
    };
  }, [token, fetchAllRepositories]);

  const baseFilteredRepositories = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    return repositories
      .filter((repository) => {
        if (!query) return true;
        return (
          repository.full_name.toLowerCase().includes(query) ||
          (repository.description ?? "").toLowerCase().includes(query)
        );
      })
      .filter((repository) => {
        if (!isIncludingArchived && repository.archived) return false;
        return true;
      });
  }, [filterText, isIncludingArchived, repositories]);

  const visibleRepositories = useMemo(() => {
    if (!isRepositoriesWithPullRequestsOnly) {
      return baseFilteredRepositories;
    }
    return baseFilteredRepositories.filter(
      (repo) => (pullCountsByRepo[repo.id] ?? 0) > 0,
    );
  }, [
    baseFilteredRepositories,
    isRepositoriesWithPullRequestsOnly,
    pullCountsByRepo,
  ]);

  const pendingPullChecks = useMemo(() => {
    if (!isRepositoriesWithPullRequestsOnly) return false;
    return baseFilteredRepositories.some(
      (repo) => pullCountsByRepo[repo.id] === undefined,
    );
  }, [
    baseFilteredRepositories,
    isRepositoriesWithPullRequestsOnly,
    pullCountsByRepo,
  ]);

  const hasActiveFilters =
    filterText.trim().length > 0 ||
    isIncludingArchived ||
    isRepositoriesWithPullRequestsOnly;

  const resetFilters = () => {
    setFilterText("");
    setIsIncludingArchived(false);
    setIsRepositoriesWithPullRequestsOnly(false);
  };

  if (!checked) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-md bg-border/60" />
          <div className="h-4 w-72 animate-pulse rounded-md bg-border/50" />
          <div className="mt-8 space-y-3">
            <LoadingRepositorySkeleton />
            <LoadingRepositorySkeleton />
          </div>
        </div>
      </main>
    );
  }

  if (!isSignedIn || !token) {
    return (
      <main>
        <div className="border-b border-border bg-surface">
          <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
              Repositories
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Connect GitHub to inspect repositories, collaborators, and open
              pull requests in one view.
            </p>
          </div>
        </div>
        <TokenSetter />
      </main>
    );
  }

  return (
    <main>
      {/* Page Header */}
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
              Repositories
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              {(!hasLoadedOnce || isLoadingRepositories) &&
              repositories.length === 0 ? (
                "Syncing your GitHub repositories..."
              ) : (
                <>
                  <span className="font-mono font-medium tabular-nums text-ink">
                    {repositories.length}
                  </span>{" "}
                  repositor{repositories.length === 1 ? "y" : "ies"} sorted by
                  recent activity
                  {lastSyncedAt && (
                    <span className="text-ink-muted">
                      {" "}
                      &middot; synced{" "}
                      {formatRelativeTime(lastSyncedAt.toISOString())}
                    </span>
                  )}
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            disabled={isLoadingRepositories}
            onClick={() => void fetchAllRepositories(token, true)}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            <LuRefreshCw
              className={`h-4 w-4 ${isLoadingRepositories ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            {isLoadingRepositories ? "Syncing..." : "Refresh"}
          </button>
        </div>
      </header>

      {/* Sticky Filter Toolbar */}
      <div className="sticky top-14 z-20 border-b border-border bg-surface-subtle lg:top-0">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2.5 px-5 py-3 sm:px-8">
          <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
            <LuSearch
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              id="filterText"
              type="text"
              value={filterText}
              onChange={(event) => setFilterText(event.target.value)}
              placeholder="Filter repositories by name or description..."
              aria-label="Filter repositories"
              className="w-full rounded-lg border border-border-strong bg-surface py-2 pr-8 pl-9 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-accent"
            />
            {filterText && (
              <button
                type="button"
                onClick={() => setFilterText("")}
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-ink-muted hover:bg-canvas hover:text-ink"
                aria-label="Clear search"
              >
                <LuX className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            aria-pressed={isRepositoriesWithPullRequestsOnly}
            onClick={() =>
              setIsRepositoriesWithPullRequestsOnly((prev) => !prev)
            }
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors duration-150 cursor-pointer ${
              isRepositoriesWithPullRequestsOnly
                ? "border-accent bg-accent-soft text-accent-ink"
                : "border-border-strong bg-surface text-ink-secondary hover:bg-surface-hover hover:text-ink"
            }`}
          >
            <LuGitPullRequest className="h-3.5 w-3.5" aria-hidden="true" />
            Open PRs only
          </button>

          <button
            type="button"
            aria-pressed={isIncludingArchived}
            onClick={() => setIsIncludingArchived((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors duration-150 cursor-pointer ${
              isIncludingArchived
                ? "border-accent bg-accent-soft text-accent-ink"
                : "border-border-strong bg-surface text-ink-secondary hover:bg-surface-hover hover:text-ink"
            }`}
          >
            <LuArchive className="h-3.5 w-3.5" aria-hidden="true" />
            Include archived
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-md px-2 py-1.5 text-xs font-medium text-ink-muted underline decoration-border-strong transition-colors hover:text-ink cursor-pointer"
            >
              Reset
            </button>
          )}

          <div className="ml-auto font-mono text-xs tabular-nums text-ink-muted">
            {visibleRepositories.length} of {repositories.length} repos
            {pendingPullChecks ? " (checking PRs...)" : ""}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
        {errorText && (
          <div
            role="alert"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <div className="flex items-center gap-2.5">
              <LuCircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorText}</span>
            </div>
            <button
              type="button"
              onClick={() => void fetchAllRepositories(token, true)}
              className="rounded-md border border-red-300 bg-white px-3 py-1 text-xs font-semibold text-red-800 hover:bg-red-100 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {(!hasLoadedOnce || isLoadingRepositories) &&
          repositories.length === 0 && (
            <div className="space-y-3.5">
              <LoadingRepositorySkeleton />
              <LoadingRepositorySkeleton />
              <LoadingRepositorySkeleton />
              <LoadingRepositorySkeleton />
            </div>
          )}

        {hasLoadedOnce &&
          !isLoadingRepositories &&
          !errorText &&
          repositories.length === 0 && (
            <div className="rounded-xl border border-border bg-surface px-6 py-12 text-center">
              <p className="text-base font-semibold text-ink">
                No repositories found
              </p>
              <p className="mt-1 text-sm text-ink-secondary">
                Your connected GitHub account did not return any accessible
                repositories.
              </p>
            </div>
          )}

        {repositories.length > 0 &&
          visibleRepositories.length === 0 &&
          !pendingPullChecks && (
            <div className="rounded-xl border border-border bg-surface px-6 py-12 text-center">
              <p className="text-base font-semibold text-ink">
                No repositories match your current filters
              </p>
              <p className="mt-1 text-sm text-ink-secondary">
                Try clearing your search term or relaxing the filter pills
                above.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-hover cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          )}

        {baseFilteredRepositories.length > 0 && (
          <div className="space-y-3.5">
            {baseFilteredRepositories.map((repo) => {
              const hiddenByPrFilter =
                isRepositoriesWithPullRequestsOnly &&
                (pullCountsByRepo[repo.id] ?? 0) === 0;
              return (
                <RepositoryBand
                  accessToken={token}
                  key={repo.id}
                  repository={repo}
                  refreshNonce={refreshNonce}
                  hidden={hiddenByPrFilter}
                  onPullsLoaded={handlePullsLoaded}
                />
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};

const RepositoryBand = ({
  accessToken,
  repository,
  refreshNonce,
  hidden,
  onPullsLoaded,
}: {
  accessToken: string | null;
  repository: GithubRepository;
  refreshNonce: number;
  hidden: boolean;
  onPullsLoaded: (repoId: number, count: number) => void;
}) => {
  const [collaboratorState, setCollaboratorState] = useState<
    "initial" | "loaded" | "error"
  >("initial");
  const [collaborators, setCollaborators] = useState<GithubCollaborator[]>([]);
  const [collaboratorsErrorText, setCollaboratorsErrorText] = useState<
    string | null
  >(null);

  const [pullsState, setPullsState] = useState<"initial" | "loaded" | "error">(
    "initial",
  );
  const [pulls, setPulls] = useState<GithubPull[]>([]);
  const [pullsErrorText, setPullsErrorText] = useState<string | null>(null);
  const [prsExpanded, setPrsExpanded] = useState(true);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const fetchCollaborators = async () => {
      setCollaboratorsErrorText(null);
      try {
        const collaboratorsUrl = new URL(
          repository.collaborators_url.replace("{/collaborator}", ""),
        );
        const response = await fetch(collaboratorsUrl.href, {
          headers: {
            Authorization: `token ${accessToken}`,
          },
          signal: controller.signal,
        });
        const responseData = await response.json();
        if (!active) return;
        if (Array.isArray(responseData)) {
          setCollaboratorState("loaded");
          setCollaborators(responseData);
        } else {
          setCollaboratorState("error");
          setCollaboratorsErrorText(responseData.message);
          setCollaborators([]);
        }
      } catch (err) {
        if (!active || (err as Error).name === "AbortError") return;
        setCollaboratorState("error");
        setCollaboratorsErrorText("Could not load collaborators");
      }
    };
    void fetchCollaborators();
    return () => {
      active = false;
      controller.abort();
    };
  }, [accessToken, repository.collaborators_url, refreshNonce]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const fetchPulls = async () => {
      setPullsErrorText(null);
      try {
        const pullUrl = new URL(repository.pulls_url.replace("{/number}", ""));
        pullUrl.searchParams.append("state", "open");
        pullUrl.searchParams.append("per_page", "100");

        const response = await fetch(pullUrl.href, {
          headers: {
            Authorization: `token ${accessToken}`,
          },
          signal: controller.signal,
        });
        const responseData = await response.json();
        if (!active) return;
        if (Array.isArray(responseData)) {
          setPullsState("loaded");
          setPulls(responseData);
          onPullsLoaded(repository.id, responseData.length);
        } else {
          setPullsState("error");
          setPullsErrorText(responseData.message);
          setPulls([]);
          onPullsLoaded(repository.id, 0);
        }
      } catch (err) {
        if (!active || (err as Error).name === "AbortError") return;
        setPullsState("error");
        setPullsErrorText("Could not load pull requests");
        onPullsLoaded(repository.id, 0);
      }
    };
    void fetchPulls();
    return () => {
      active = false;
      controller.abort();
    };
  }, [accessToken, repository.id, repository.pulls_url, refreshNonce, onPullsLoaded]);

  if (hidden) return null;

  return (
    <article className="overflow-hidden rounded-xl border border-border bg-surface">
      {/* Top Band: Repo identity + right-aligned tabular metrics */}
      <div className="px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <a
                className="group inline-flex min-w-0 items-center gap-2 text-base font-bold tracking-tight text-ink hover:text-accent"
                href={repository.html_url}
                target="_blank"
                rel="noreferrer"
              >
                <AiFillGithub
                  className="h-4 w-4 shrink-0 text-ink-muted group-hover:text-accent"
                  aria-hidden="true"
                />
                <span className="truncate">
                  <span className="font-normal text-ink-muted">
                    {repository.owner.login} /{" "}
                  </span>
                  {repository.name}
                </span>
                <LuExternalLink
                  className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                  aria-hidden="true"
                />
                <span className="sr-only"> (opens in new tab)</span>
              </a>

              {repository.private && (
                <span className="inline-flex items-center gap-1 rounded-md border border-border bg-surface-subtle px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
                  <LuLock className="h-2.5 w-2.5" aria-hidden="true" />
                  Private
                </span>
              )}

              {repository.archived && (
                <span className="inline-flex items-center gap-1 rounded-md border border-border-strong bg-canvas px-1.5 py-0.5 text-[11px] font-medium text-ink-secondary">
                  <LuArchive className="h-2.5 w-2.5" aria-hidden="true" />
                  Archived
                </span>
              )}
            </div>

            {repository.description && (
              <p className="mt-1 line-clamp-1 max-w-2xl text-xs text-ink-secondary">
                {repository.description}
              </p>
            )}
          </div>

          {/* Right-aligned tabular metrics */}
          <div className="flex shrink-0 flex-wrap items-center gap-3 font-mono text-xs tabular-nums text-ink-muted">
            {pullsState === "loaded" && pulls.length > 0 && (
              <button
                type="button"
                onClick={() => setPrsExpanded((v) => !v)}
                aria-expanded={prsExpanded}
                className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-0.5 font-semibold text-accent-ink transition-colors hover:bg-accent-soft-hover cursor-pointer"
              >
                <LuGitPullRequest className="h-3 w-3" aria-hidden="true" />
                {pulls.length} open PR{pulls.length === 1 ? "" : "s"}
                {prsExpanded ? (
                  <LuChevronUp className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <LuChevronDown className="h-3 w-3" aria-hidden="true" />
                )}
              </button>
            )}

            {collaboratorState === "loaded" && (
              <span className="inline-flex items-center gap-1">
                <LuUsers className="h-3.5 w-3.5" aria-hidden="true" />
                {collaborators.length}
              </span>
            )}

            {repository.updated_at && (
              <span title={new Date(repository.updated_at).toLocaleString()}>
                {formatRelativeTime(repository.updated_at)}
              </span>
            )}
          </div>
        </div>

        {/* Collaborators Row */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {collaboratorState === "initial" && (
            <div className="flex items-center gap-1.5">
              <span className="h-6 w-24 animate-pulse rounded-full bg-canvas" />
              <span className="h-6 w-20 animate-pulse rounded-full bg-canvas" />
            </div>
          )}

          {collaborators.map((collaborator) => (
            <a
              key={collaborator.id}
              href={`https://github.com/${collaborator.login}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-subtle py-0.5 pr-2.5 pl-1 text-xs font-medium text-ink-secondary transition-colors hover:border-border-strong hover:bg-canvas hover:text-ink"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="h-4 w-4 rounded-full"
                src={collaborator.avatar_url}
                alt=""
              />
              <span>{collaborator.login}</span>
            </a>
          ))}

          {collaboratorsErrorText && (
            <span className="text-xs text-ink-muted">
              Collaborators unavailable ({collaboratorsErrorText})
            </span>
          )}
        </div>
      </div>

      {/* Pull Requests Hairline Section (no nested cards) */}
      {pulls.length > 0 && prsExpanded && (
        <div className="border-t border-border bg-surface-subtle/60">
          <ul className="divide-y divide-border lg:grid lg:grid-cols-2 lg:divide-y-0">
            {pulls.map((pull, idx) => (
              <li
                key={pull.id}
                className={`border-border ${
                  idx >= 2 ? "lg:border-t" : ""
                } ${idx % 2 === 1 ? "lg:border-l" : ""}`}
              >
                <a
                  href={pull.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex h-full flex-col justify-between gap-2 px-5 py-3 transition-colors duration-150 hover:bg-surface-hover"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-sm font-semibold leading-snug text-ink group-hover:text-accent">
                      {pull.title}
                    </span>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-ink-muted">
                      #{pull.number ?? pull.id}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                      {pull.user.login} &middot;{" "}
                      {formatRelativeTime(pull.created_at)}
                    </span>

                    {pull.labels.length > 0 && (
                      <span className="flex flex-wrap gap-1">
                        {pull.labels.map((label) => (
                          <span
                            key={label.id}
                            className="rounded px-1.5 py-0.5 text-[11px] font-semibold leading-none"
                            style={{
                              backgroundColor: `#${label.color}`,
                              color: getContrastTextColor(label.color),
                            }}
                          >
                            {label.name}
                          </span>
                        ))}
                      </span>
                    )}
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {pullsErrorText && (
        <div className="border-t border-border bg-red-50/60 px-5 py-2 text-xs text-red-800">
          Pull requests unavailable: {pullsErrorText}
        </div>
      )}
    </article>
  );
};

const LoadingRepositorySkeleton = () => {
  return (
    <div className="rounded-xl border border-border bg-surface px-5 py-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="h-4 w-4 animate-pulse rounded-full bg-border/70" />
          <div className="h-4 w-56 animate-pulse rounded bg-border/70" />
        </div>
        <div className="h-4 w-28 animate-pulse rounded bg-border/60" />
      </div>
      <div className="mt-3 flex gap-2">
        <div className="h-6 w-24 animate-pulse rounded-full bg-canvas" />
        <div className="h-6 w-20 animate-pulse rounded-full bg-canvas" />
        <div className="h-6 w-28 animate-pulse rounded-full bg-canvas" />
      </div>
    </div>
  );
};
