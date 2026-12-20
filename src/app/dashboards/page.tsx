"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import {
  LuArrowRight,
  LuCircleAlert,
  LuFolderGit2,
  LuLayoutDashboard,
  LuPlus,
  LuTrash2,
} from "react-icons/lu";
import { DashboardForm } from "../components/DashboardForm";
import { TokenSetter } from "../components/TokenSetter";
import { formatRelativeTime } from "../lib/format";
import { notifyDashboardsChanged, useAuthToken } from "../lib/useAuthToken";

type DashboardRepo = {
  id: string;
  dashboardId: string;
  repoFullName: string;
};

type Dashboard = {
  id: string;
  name: string;
  githubUsername: string;
  createdAt: string;
  updatedAt: string;
  repositories: DashboardRepo[];
};

function DashboardsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { token, checked, isSignedIn } = useAuthToken();

  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [manualCreating, setManualCreating] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchAbortRef = useRef<AbortController | null>(null);
  const deleteButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const isCreating = manualCreating || searchParams.get("new") === "1";

  const closeCreateForm = useCallback(() => {
    setManualCreating(false);
    if (searchParams.get("new") === "1") {
      router.replace("/dashboards");
    }
  }, [router, searchParams]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Dashboards | GitHub Repositories Viewer";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const fetchDashboards = useCallback(async () => {
    fetchAbortRef.current?.abort();
    if (!token) return;
    const controller = new AbortController();
    fetchAbortRef.current = controller;
    setIsLoading(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/dashboards", {
        headers: { Authorization: `token ${token}` },
        signal: controller.signal,
      });
      if (!res.ok) throw new Error("Failed to load dashboards.");
      const data = await res.json();
      if (!controller.signal.aborted) {
        setDashboards(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setLoadError(e instanceof Error ? e.message : "Unknown error");
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
        setHasLoadedOnce(true);
      }
    }
  }, [token]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!token) {
        fetchAbortRef.current?.abort();
        setDashboards([]);
        setHasLoadedOnce(false);
        setLoadError(null);
        return;
      }
      void fetchDashboards();
    }, 0);
    return () => {
      window.clearTimeout(id);
      fetchAbortRef.current?.abort();
    };
  }, [token, fetchDashboards]);

  const handleCreate = async (payload: {
    name: string;
    repositories: string[];
  }) => {
    if (!token) return;
    const res = await fetch("/api/dashboards", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `token ${token}`,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to create dashboard.");
    closeCreateForm();
    notifyDashboardsChanged();
    await fetchDashboards();
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    setDeletingId(id);
    setActionError(null);
    try {
      const res = await fetch(`/api/dashboards/${id}`, {
        method: "DELETE",
        headers: { Authorization: `token ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete dashboard.");
      setDashboards((prev) => prev.filter((d) => d.id !== id));
      setConfirmDeleteId(null);
      notifyDashboardsChanged();
    } catch (e) {
      setActionError(
        e instanceof Error ? e.message : "Failed to delete dashboard.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  const cancelDelete = (id: string) => {
    setConfirmDeleteId(null);
    window.requestAnimationFrame(() => {
      deleteButtonRefs.current[id]?.focus();
    });
  };

  if (!checked) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="h-8 w-44 animate-pulse rounded bg-border/60" />
        <div className="mt-6 space-y-3">
          <div className="h-24 animate-pulse rounded-xl border border-border bg-surface" />
          <div className="h-24 animate-pulse rounded-xl border border-border bg-surface" />
        </div>
      </main>
    );
  }

  if (!isSignedIn || !token) {
    return (
      <main>
        <header className="border-b border-border bg-surface">
          <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
              Dashboards
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Group client or team repositories into focused activity views with
              AI summaries.
            </p>
          </div>
        </header>
        <TokenSetter
          heading="Connect GitHub to manage dashboards"
          description="Sign in with GitHub OAuth or a personal access token to create, edit, and view multi-repository activity dashboards."
        />
      </main>
    );
  }

  return (
    <main>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
              Dashboards
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Track commits, pull requests, issues, and AI summaries across
              grouped repositories.
            </p>
          </div>

          {!isCreating && (
            <button
              type="button"
              onClick={() => setManualCreating(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover cursor-pointer"
            >
              <LuPlus className="h-4 w-4" aria-hidden="true" />
              New Dashboard
            </button>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
        {isCreating && (
          <div className="mb-6">
            <DashboardForm
              title="Create Dashboard"
              submitLabel="Create Dashboard"
              submittingLabel="Creating..."
              token={token}
              onCancel={closeCreateForm}
              onSubmit={handleCreate}
            />
          </div>
        )}

        {loadError && (
          <div
            role="alert"
            className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <div className="flex items-center gap-2.5">
              <LuCircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{loadError}</span>
            </div>
            <button
              type="button"
              onClick={() => void fetchDashboards()}
              className="rounded-md border border-red-300 bg-white px-3 py-1 text-xs font-semibold text-red-800 hover:bg-red-100 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {actionError && (
          <div
            role="alert"
            className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <div className="flex items-center gap-2.5">
              <LuCircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{actionError}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="rounded-md border border-red-300 bg-white px-3 py-1 text-xs font-semibold text-red-800 hover:bg-red-100 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {(!hasLoadedOnce || isLoading) && dashboards.length === 0 && (
          <div className="space-y-3">
            <div className="h-24 animate-pulse rounded-xl border border-border bg-surface" />
            <div className="h-24 animate-pulse rounded-xl border border-border bg-surface" />
            <div className="h-24 animate-pulse rounded-xl border border-border bg-surface" />
          </div>
        )}

        {hasLoadedOnce &&
          !isLoading &&
          !loadError &&
          dashboards.length === 0 &&
          !isCreating && (
            <div className="rounded-xl border border-border bg-surface px-6 py-14 text-center">
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-canvas text-ink-secondary">
                <LuLayoutDashboard className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-bold text-ink">
                No dashboards yet
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-ink-secondary">
                Create a dashboard to bundle client or team repositories and
                review commits, pull requests, issues, and AI summaries in one
                place.
              </p>
              <button
                type="button"
                onClick={() => setManualCreating(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover cursor-pointer"
              >
                <LuPlus className="h-4 w-4" aria-hidden="true" />
                Create your first dashboard
              </button>
            </div>
          )}

        {dashboards.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <ul className="divide-y divide-border">
              {dashboards.map((d) => {
                const isConfirming = confirmDeleteId === d.id;
                const isDeleting = deletingId === d.id;
                return (
                  <li
                    key={d.id}
                    className="group relative flex flex-col justify-between gap-4 px-5 py-4 transition-colors duration-150 hover:bg-surface-hover sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                          href={`/dashboards/${d.id}`}
                          className="text-base font-bold tracking-tight text-ink after:absolute after:inset-0 group-hover:text-accent"
                        >
                          {d.name}
                        </Link>
                        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[11px] tabular-nums text-ink-secondary">
                          <LuFolderGit2
                            className="h-3 w-3 text-ink-muted"
                            aria-hidden="true"
                          />
                          {d.repositories.length} repo
                          {d.repositories.length === 1 ? "" : "s"}
                        </span>
                        {d.updatedAt && (
                          <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                            updated {formatRelativeTime(d.updatedAt)}
                          </span>
                        )}
                      </div>

                      {d.repositories.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {d.repositories.slice(0, 5).map((repo) => (
                            <span
                              key={repo.id}
                              className="rounded bg-canvas px-2 py-0.5 font-mono text-[11px] text-ink-secondary"
                            >
                              {repo.repoFullName}
                            </span>
                          ))}
                          {d.repositories.length > 5 && (
                            <span className="rounded bg-canvas px-2 py-0.5 font-mono text-[11px] text-ink-muted">
                              +{d.repositories.length - 5} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="relative z-10 flex shrink-0 items-center gap-2">
                      {isConfirming ? (
                        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5">
                          <span className="text-xs font-medium text-red-800">
                            Delete?
                          </span>
                          <button
                            type="button"
                            autoFocus
                            disabled={isDeleting}
                            onClick={() => void handleDelete(d.id)}
                            className="rounded bg-red-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-50 cursor-pointer"
                          >
                            {isDeleting ? "Deleting..." : "Confirm"}
                          </button>
                          <button
                            type="button"
                            onClick={() => cancelDelete(d.id)}
                            className="rounded border border-border-strong bg-white px-2 py-1 text-xs font-medium text-ink-secondary hover:text-ink cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors group-hover:border-accent group-hover:text-accent"
                          >
                            Open
                            <LuArrowRight className="h-3.5 w-3.5" />
                          </span>
                          <button
                            ref={(el) => {
                              deleteButtonRefs.current[d.id] = el;
                            }}
                            type="button"
                            onClick={() => setConfirmDeleteId(d.id)}
                            className="rounded-lg border border-transparent p-1.5 text-ink-muted transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                            aria-label={`Delete ${d.name}`}
                            title="Delete dashboard"
                          >
                            <LuTrash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}

export default function DashboardsPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <div className="h-8 w-44 animate-pulse rounded bg-border/60" />
        </main>
      }
    >
      <DashboardsContent />
    </Suspense>
  );
}
