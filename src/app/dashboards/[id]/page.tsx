"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  LuCircleAlert,
  LuArrowLeft,
  LuCheck,
  LuChevronDown,
  LuChevronUp,
  LuCircleDot,
  LuCopy,
  LuExternalLink,
  LuGitCommitHorizontal,
  LuGitPullRequest,
  LuPencil,
  LuRefreshCw,
  LuSparkles,
  LuUsers,
  LuX,
} from "react-icons/lu";
import { Streamdown } from "streamdown";
import type { GithubCommit } from "@/types/GithubCommit";
import type { GithubIssue } from "@/types/GithubIssue";
import { DashboardForm } from "../../components/DashboardForm";
import { TokenSetter } from "../../components/TokenSetter";
import { formatDateTime, formatRelativeTime } from "../../lib/format";
import { notifyDashboardsChanged, useAuthToken } from "../../lib/useAuthToken";

type PullRequest = {
  id: number;
  number: number;
  html_url: string;
  title: string;
  state: string;
  merged_at: string | null;
  user: { login: string; avatar_url: string };
  created_at: string;
  updated_at: string;
};

type RepoActivity = {
  repoFullName: string;
  commits: GithubCommit[];
  pulls: PullRequest[];
  issues: GithubIssue[];
};

type ActivityData = {
  repos: RepoActivity[];
  since: string;
  until: string;
};

type Dashboard = {
  id: string;
  name: string;
  repositories: { id: string; repoFullName: string }[];
};

type PresetKey = "24h" | "7d" | "14d" | "30d" | "custom";

const PRESETS: { key: Exclude<PresetKey, "custom">; label: string; days: number }[] = [
  { key: "24h", label: "24h", days: 1 },
  { key: "7d", label: "7d", days: 7 },
  { key: "14d", label: "14d", days: 14 },
  { key: "30d", label: "30d", days: 30 },
];

function roundUpToQuarterHour(date: Date) {
  const rounded = new Date(date);
  rounded.setSeconds(0, 0);
  const remainder = rounded.getMinutes() % 15;
  if (remainder !== 0) {
    rounded.setMinutes(rounded.getMinutes() + (15 - remainder));
  }
  return rounded;
}

function formatDateTimeLocalValue(date: Date) {
  const timezoneOffsetMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - timezoneOffsetMs)
    .toISOString()
    .slice(0, 16);
}

function makeRangeForDays(days: number) {
  const end = roundUpToQuarterHour(new Date());
  const start = new Date(end.getTime() - days * 24 * 60 * 60 * 1000);
  return {
    since: formatDateTimeLocalValue(start),
    until: formatDateTimeLocalValue(end),
  };
}

function getRepoUrl(repoFullName: string) {
  return `https://github.com/${repoFullName}`;
}

function StateBadge({
  state,
  mergedAt,
}: {
  state: string;
  mergedAt?: string | null;
}) {
  const isMerged = mergedAt != null;
  const label = isMerged ? "merged" : state;
  const styles: Record<string, string> = {
    open: "border-emerald-200 bg-emerald-50 text-emerald-800",
    closed: "border-red-200 bg-red-50 text-red-800",
    merged: "border-violet-200 bg-violet-50 text-violet-800",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize leading-none ${
        styles[label] ?? "border-border bg-canvas text-ink-secondary"
      }`}
    >
      {label}
    </span>
  );
}

function RepoActivityBand({ repo }: { repo: RepoActivity }) {
  const total =
    repo.commits.length + repo.pulls.length + repo.issues.length;
  const [open, setOpen] = useState(total > 0);
  const [activeTab, setActiveTab] = useState<"all" | "commits" | "pulls" | "issues">("all");

  const showCommits = activeTab === "all" || activeTab === "commits";
  const showPulls = activeTab === "all" || activeTab === "pulls";
  const showIssues = activeTab === "all" || activeTab === "issues";

  return (
    <article className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-2">
          <a
            href={getRepoUrl(repo.repoFullName)}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex min-w-0 items-center gap-1.5 text-sm font-bold tracking-tight text-ink hover:text-accent sm:text-base"
          >
            <span className="truncate">{repo.repoFullName}</span>
            <LuExternalLink
              className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
              aria-hidden="true"
            />
            <span className="sr-only"> (opens in new tab)</span>
          </a>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 font-mono text-xs tabular-nums text-ink-muted sm:flex">
            <span>{repo.commits.length} commits</span>
            <span>{repo.pulls.length} PRs</span>
            <span>{repo.issues.length} issues</span>
          </div>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={`Toggle ${repo.repoFullName} activity`}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-surface-subtle px-2.5 py-1 font-mono text-xs tabular-nums text-ink-secondary transition-colors hover:bg-canvas hover:text-ink cursor-pointer"
          >
            {total} item{total === 1 ? "" : "s"}
            {open ? (
              <LuChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <LuChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border">
          {total === 0 ? (
            <p className="px-5 py-4 text-xs text-ink-muted">
              No commits, pull requests, or issues in this time window.
            </p>
          ) : (
            <>
              {/* Section filter tabs inside band */}
              <div className="flex flex-wrap items-center gap-1 border-b border-border bg-surface-subtle px-5 py-2">
                {(
                  [
                    { id: "all", label: `All (${total})` },
                    { id: "commits", label: `Commits (${repo.commits.length})` },
                    { id: "pulls", label: `PRs (${repo.pulls.length})` },
                    { id: "issues", label: `Issues (${repo.issues.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      activeTab === tab.id
                        ? "bg-surface text-ink border border-border"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="divide-y divide-border">
                {/* Commits */}
                {showCommits && repo.commits.length > 0 && (
                  <div className="px-5 py-4">
                    <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold tracking-wide text-ink-secondary uppercase">
                      <LuGitCommitHorizontal
                        className="h-3.5 w-3.5 text-ink-muted"
                        aria-hidden="true"
                      />
                      Commits ({repo.commits.length})
                    </h4>
                    <ul className="divide-y divide-border/70">
                      {repo.commits.map((c) => (
                        <li
                          key={c.sha}
                          className="flex items-start justify-between gap-4 py-2 first:pt-0 last:pb-0"
                        >
                          <div className="flex min-w-0 items-start gap-2.5">
                            {c.author?.avatar_url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={c.author.avatar_url}
                                alt=""
                                className="mt-0.5 h-5 w-5 shrink-0 rounded-full"
                              />
                            ) : (
                              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-canvas font-mono text-[10px] font-semibold text-ink-muted">
                                {(c.commit.author.name?.[0] ?? "?").toUpperCase()}
                              </span>
                            )}
                            <div className="min-w-0">
                              <a
                                href={c.html_url}
                                target="_blank"
                                rel="noreferrer"
                                className="line-clamp-1 text-sm font-medium text-ink hover:text-accent hover:underline"
                              >
                                {c.commit.message.split("\n")[0]}
                              </a>
                              <p className="mt-0.5 text-xs text-ink-muted">
                                {c.author?.login ?? c.commit.author.name}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2.5 font-mono text-xs tabular-nums text-ink-muted">
                            <a
                              href={c.html_url}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded bg-canvas px-1.5 py-0.5 text-[11px] text-ink-secondary hover:text-accent"
                            >
                              {c.sha.slice(0, 7)}
                            </a>
                            <span
                              className="hidden sm:inline"
                              title={formatDateTime(c.commit.author.date)}
                            >
                              {formatRelativeTime(c.commit.author.date)}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Pull Requests */}
                {showPulls && repo.pulls.length > 0 && (
                  <div className="px-5 py-4">
                    <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold tracking-wide text-ink-secondary uppercase">
                      <LuGitPullRequest
                        className="h-3.5 w-3.5 text-ink-muted"
                        aria-hidden="true"
                      />
                      Pull Requests ({repo.pulls.length})
                    </h4>
                    <ul className="divide-y divide-border/70">
                      {repo.pulls.map((pr) => (
                        <li
                          key={pr.id}
                          className="flex items-start justify-between gap-4 py-2 first:pt-0 last:pb-0"
                        >
                          <div className="flex min-w-0 items-start gap-2.5">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={pr.user.avatar_url}
                              alt=""
                              className="mt-0.5 h-5 w-5 shrink-0 rounded-full"
                            />
                            <div className="min-w-0">
                              <a
                                href={pr.html_url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm font-medium text-ink hover:text-accent hover:underline"
                              >
                                {pr.title}
                              </a>
                              <div className="mt-1 flex flex-wrap items-center gap-2">
                                <StateBadge
                                  state={pr.state}
                                  mergedAt={pr.merged_at}
                                />
                                <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                                  #{pr.number} &middot; {pr.user.login}
                                </span>
                              </div>
                            </div>
                          </div>

                          <span
                            className="shrink-0 font-mono text-xs tabular-nums text-ink-muted"
                            title={formatDateTime(pr.updated_at)}
                          >
                            {formatRelativeTime(pr.updated_at)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Issues */}
                {showIssues && repo.issues.length > 0 && (
                  <div className="px-5 py-4">
                    <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold tracking-wide text-ink-secondary uppercase">
                      <LuCircleDot
                        className="h-3.5 w-3.5 text-ink-muted"
                        aria-hidden="true"
                      />
                      Issues ({repo.issues.length})
                    </h4>
                    <ul className="divide-y divide-border/70">
                      {repo.issues.map((issue) => (
                        <li
                          key={issue.id}
                          className="flex items-start justify-between gap-4 py-2 first:pt-0 last:pb-0"
                        >
                          <div className="flex min-w-0 items-start gap-2.5">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={issue.user.avatar_url}
                              alt=""
                              className="mt-0.5 h-5 w-5 shrink-0 rounded-full"
                            />
                            <div className="min-w-0">
                              <a
                                href={issue.html_url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm font-medium text-ink hover:text-accent hover:underline"
                              >
                                {issue.title}
                              </a>
                              <div className="mt-1 flex flex-wrap items-center gap-2">
                                <StateBadge state={issue.state} />
                                <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                                  {issue.user.login}
                                </span>
                              </div>
                            </div>
                          </div>

                          <span
                            className="shrink-0 font-mono text-xs tabular-nums text-ink-muted"
                            title={formatDateTime(issue.updated_at)}
                          >
                            {formatRelativeTime(issue.updated_at)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </article>
  );
}

export default function DashboardDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { token, checked, isSignedIn } = useAuthToken();

  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  const initialRange = useMemo(() => makeRangeForDays(7), []);
  const [activePreset, setActivePreset] = useState<PresetKey>("7d");
  const [since, setSince] = useState(initialRange.since);
  const [until, setUntil] = useState(initialRange.until);

  const [activity, setActivity] = useState<ActivityData | null>(null);
  const [selectedContributor, setSelectedContributor] = useState("");
  const [isLoadingActivity, setIsLoadingActivity] = useState(false);
  const [activityError, setActivityError] = useState<string | null>(null);

  const [summary, setSummary] = useState<string | null>(null);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const autoLoadedForDashboardRef = useRef<string | null>(null);
  const activityAbortRef = useRef<AbortController | null>(null);
  const summaryAbortRef = useRef<AbortController | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      activityAbortRef.current?.abort();
      summaryAbortRef.current?.abort();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${dashboard?.name ?? "Dashboard"} | GitHub Repositories Viewer`;
    return () => {
      document.title = previousTitle;
    };
  }, [dashboard?.name]);

  useEffect(() => {
    if (!token || !id) return;
    let active = true;
    const fetchDashboard = async () => {
      setDashboardError(null);
      try {
        const res = await fetch(`/api/dashboards/${id}`, {
          headers: { Authorization: `token ${token}` },
        });
        if (!res.ok) {
          if (res.status === 401 || res.status === 403) {
            throw new Error(
              "Unauthorized. Check your GitHub connection and try again.",
            );
          }
          if (res.status === 404) {
            throw new Error("Dashboard not found.");
          }
          throw new Error(`Failed to load dashboard (${res.status}).`);
        }
        const data = await res.json();
        if (active) setDashboard(data);
      } catch (e) {
        if (active) {
          setDashboardError(e instanceof Error ? e.message : "Unknown error");
        }
      }
    };
    void fetchDashboard();
    return () => {
      active = false;
    };
  }, [token, id]);

  const loadActivity = useCallback(
    async (sinceVal: string, untilVal: string) => {
      if (!token || !id) return;
      const sinceDate = new Date(sinceVal);
      const untilDate = new Date(untilVal);
      if (
        !sinceVal ||
        !untilVal ||
        Number.isNaN(sinceDate.getTime()) ||
        Number.isNaN(untilDate.getTime())
      ) {
        setActivityError("Select both a start and end date and time.");
        return;
      }
      if (sinceDate > untilDate) {
        setActivityError(
          "Start date and time must be before end date and time.",
        );
        return;
      }

      activityAbortRef.current?.abort();
      summaryAbortRef.current?.abort();
      const controller = new AbortController();
      activityAbortRef.current = controller;

      setIsLoadingActivity(true);
      setActivityError(null);
      setSummary(null);
      setSummaryError(null);
      setIsGeneratingSummary(false);
      try {
        const params = new URLSearchParams({
          since: sinceDate.toISOString(),
          until: untilDate.toISOString(),
        });
        const res = await fetch(`/api/dashboards/${id}/activity?${params}`, {
          headers: { Authorization: `token ${token}` },
          signal: controller.signal,
        });
        if (!res.ok) {
          let message = "Failed to load activity.";
          try {
            const errData = await res.json();
            if (errData?.error) message = errData.error;
          } catch {
            // Non-JSON error body
          }
          throw new Error(message);
        }
        const data: ActivityData = await res.json();
        if (!controller.signal.aborted) {
          setActivity(data);
          setSelectedContributor("");
        }
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          setActivityError(e instanceof Error ? e.message : "Unknown error");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingActivity(false);
        }
      }
    },
    [token, id],
  );

  // Auto-load initial 7d activity once dashboard metadata is ready
  useEffect(() => {
    if (!dashboard || !token) return;
    if (autoLoadedForDashboardRef.current === dashboard.id) return;
    autoLoadedForDashboardRef.current = dashboard.id;
    void loadActivity(since, until);
  }, [dashboard, token, loadActivity, since, until]);

  const applyPreset = (preset: Exclude<PresetKey, "custom">, days: number) => {
    const next = makeRangeForDays(days);
    setActivePreset(preset);
    setSince(next.since);
    setUntil(next.until);
    void loadActivity(next.since, next.until);
  };

  const contributorOptions = useMemo(() => {
    if (!activity) return [];
    const contributors = new Set<string>();
    for (const repo of activity.repos) {
      for (const commit of repo.commits) {
        if (commit.author?.login) contributors.add(commit.author.login);
      }
      for (const pr of repo.pulls) {
        if (pr.user.login) contributors.add(pr.user.login);
      }
      for (const issue of repo.issues) {
        if (issue.user.login) contributors.add(issue.user.login);
      }
    }
    return Array.from(contributors).sort((a, b) => a.localeCompare(b));
  }, [activity]);

  const filteredActivity = useMemo(() => {
    if (!activity) return null;
    if (!selectedContributor) return activity;

    const repos = activity.repos
      .map((repo) => {
        const commits = repo.commits.filter(
          (commit) => commit.author?.login === selectedContributor,
        );
        const pulls = repo.pulls.filter(
          (pr) => pr.user.login === selectedContributor,
        );
        const issues = repo.issues.filter(
          (issue) => issue.user.login === selectedContributor,
        );
        return { ...repo, commits, pulls, issues };
      })
      .filter(
        (repo) =>
          repo.commits.length + repo.pulls.length + repo.issues.length > 0,
      );

    return { ...activity, repos };
  }, [activity, selectedContributor]);

  const totals = useMemo(() => {
    if (!filteredActivity) return { commits: 0, pulls: 0, issues: 0 };
    return filteredActivity.repos.reduce(
      (acc, r) => ({
        commits: acc.commits + r.commits.length,
        pulls: acc.pulls + r.pulls.length,
        issues: acc.issues + r.issues.length,
      }),
      { commits: 0, pulls: 0, issues: 0 },
    );
  }, [filteredActivity]);

  const generateSummary = async () => {
    if (!filteredActivity || !token) return;
    summaryAbortRef.current?.abort();
    const controller = new AbortController();
    summaryAbortRef.current = controller;

    setIsGeneratingSummary(true);
    setSummaryError(null);
    try {
      const res = await fetch(`/api/dashboards/${id}/summary`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `token ${token}`,
        },
        body: JSON.stringify({
          activity: filteredActivity,
          since: filteredActivity.since,
          until: filteredActivity.until,
        }),
        signal: controller.signal,
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to generate summary.");
      }
      const data = await res.json();
      if (!controller.signal.aborted) {
        setSummary(data.summary);
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setSummaryError(e instanceof Error ? e.message : "Unknown error");
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsGeneratingSummary(false);
      }
    }
  };

  const copySummary = async () => {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedSummary(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedSummary(false);
        copyTimerRef.current = null;
      }, 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleContributorChange = (contributor: string) => {
    summaryAbortRef.current?.abort();
    setSelectedContributor(contributor);
    setSummary(null);
    setSummaryError(null);
    setIsGeneratingSummary(false);
  };

  const handleSaveEdit = async (payload: {
    name: string;
    repositories: string[];
  }) => {
    if (!token || !id) return;
    const res = await fetch(`/api/dashboards/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `token ${token}`,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to save dashboard.");
    const data = await res.json();
    setDashboard(data);
    setIsEditing(false);
    setSummary(null);
    notifyDashboardsChanged();
    void loadActivity(since, until);
  };

  if (!checked) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="h-8 w-56 animate-pulse rounded bg-border/60" />
      </main>
    );
  }

  if (!isSignedIn || !token) {
    return (
      <main>
        <header className="border-b border-border bg-surface">
          <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
            <Link
              href="/dashboards"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
            >
              <LuArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Dashboards
            </Link>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">
              Dashboard
            </h1>
          </div>
        </header>
        <TokenSetter
          heading="Connect GitHub to view this dashboard"
          description="Sign in with GitHub OAuth or a personal access token to load repository activity and AI summaries."
        />
      </main>
    );
  }

  if (dashboardError) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <p className="text-sm font-semibold text-red-800">{dashboardError}</p>
          <Link
            href="/dashboards"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ink underline"
          >
            <LuArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to dashboards
          </Link>
        </div>
      </main>
    );
  }

  if (!dashboard) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="h-7 w-48 animate-pulse rounded bg-border/60" />
        <div className="mt-4 h-4 w-80 animate-pulse rounded bg-border/50" />
        <div className="mt-8 space-y-3">
          <div className="h-32 animate-pulse rounded-xl border border-border bg-surface" />
          <div className="h-32 animate-pulse rounded-xl border border-border bg-surface" />
        </div>
      </main>
    );
  }

  return (
    <main>
      {/* Page Header */}
      <header className="border-b border-border bg-surface">
        <div className="mx-auto max-w-6xl px-5 py-5 sm:px-8">
          <Link
            href="/dashboards"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
          >
            <LuArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All Dashboards
          </Link>

          <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
                {dashboard.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {dashboard.repositories.map((r) => (
                  <a
                    key={r.id}
                    href={getRepoUrl(r.repoFullName)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[11px] text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
                  >
                    {r.repoFullName}
                  </a>
                ))}
              </div>
            </div>

            {!isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-hover cursor-pointer"
              >
                <LuPencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit Dashboard
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Sticky Activity Controls Bar */}
      <div className="sticky top-14 z-20 border-b border-border bg-surface-subtle lg:top-0">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end gap-3 px-5 py-3 sm:px-8">
          {/* Quick Presets */}
          <div>
            <span className="mb-1 block text-[11px] font-semibold text-ink-muted">
              Quick range
            </span>
            <div className="inline-flex rounded-lg border border-border-strong bg-surface p-0.5">
              {PRESETS.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  aria-pressed={activePreset === preset.key}
                  onClick={() => applyPreset(preset.key, preset.days)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                    activePreset === preset.key
                      ? "bg-accent text-white"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Since / Until Inputs */}
          <div>
            <label
              htmlFor="since"
              className="mb-1 block text-[11px] font-semibold text-ink-muted"
            >
              Since
            </label>
            <input
              id="since"
              type="datetime-local"
              value={since}
              onChange={(e) => {
                setSince(e.target.value);
                setActivePreset("custom");
              }}
              step="900"
              className="rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:border-accent"
            />
          </div>

          <div>
            <label
              htmlFor="until"
              className="mb-1 block text-[11px] font-semibold text-ink-muted"
            >
              Until
            </label>
            <input
              id="until"
              type="datetime-local"
              value={until}
              onChange={(e) => {
                setUntil(e.target.value);
                setActivePreset("custom");
              }}
              step="900"
              className="rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:border-accent"
            />
          </div>

          <button
            type="button"
            onClick={() => void loadActivity(since, until)}
            disabled={isLoadingActivity}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-hover disabled:opacity-50 cursor-pointer"
          >
            <LuRefreshCw
              className={`h-3.5 w-3.5 ${isLoadingActivity ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            {isLoadingActivity ? "Loading..." : "Load"}
          </button>

          {/* Contributor Filter & AI Summary Action */}
          {activity && (
            <div className="flex flex-wrap items-end gap-2.5 lg:ml-auto">
              <div>
                <label
                  htmlFor="contributor"
                  className="mb-1 block text-[11px] font-semibold text-ink-muted"
                >
                  Contributor
                </label>
                <div className="relative">
                  <LuUsers
                    className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
                    aria-hidden="true"
                  />
                  <select
                    id="contributor"
                    value={selectedContributor}
                    onChange={(e) => handleContributorChange(e.target.value)}
                    className="rounded-lg border border-border-strong bg-surface py-1.5 pr-7 pl-8 text-xs font-medium text-ink focus:border-accent"
                  >
                    <option value="">All contributors</option>
                    {contributorOptions.map((contributor) => (
                      <option key={contributor} value={contributor}>
                        {contributor}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void generateSummary()}
                disabled={
                  isGeneratingSummary ||
                  !filteredActivity ||
                  filteredActivity.repos.length === 0
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <LuSparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {isGeneratingSummary ? "Summarizing..." : "AI Summary"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
        {isEditing && (
          <div className="mb-6">
            <DashboardForm
              title="Edit Dashboard"
              submitLabel="Save Changes"
              submittingLabel="Saving..."
              token={token}
              initialName={dashboard.name}
              initialRepos={dashboard.repositories.map((r) => r.repoFullName)}
              onCancel={() => setIsEditing(false)}
              onSubmit={handleSaveEdit}
            />
          </div>
        )}

        {activityError && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <LuCircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{activityError}</span>
          </div>
        )}

        {summaryError && (
          <div
            role="alert"
            className="mb-6 flex items-center justify-between gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <div className="flex items-center gap-2.5">
              <LuCircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{summaryError}</span>
            </div>
            <button
              type="button"
              onClick={() => setSummaryError(null)}
              className="rounded p-1 hover:bg-red-100 cursor-pointer"
              aria-label="Dismiss error"
            >
              <LuX className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* AI Summary Panel (appears prominently at top when generated) */}
        {summary && (
          <section className="mb-6 overflow-hidden rounded-xl border border-accent-border/60 bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-accent-soft/45 px-5 py-3">
              <div className="flex items-center gap-2">
                <LuSparkles
                  className="h-4 w-4 text-accent"
                  aria-hidden="true"
                />
                <h2 className="text-sm font-bold text-ink">
                  AI Activity Summary
                </h2>
                {selectedContributor && (
                  <span className="rounded bg-surface px-2 py-0.5 font-mono text-[11px] text-ink-secondary">
                    @{selectedContributor}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void copySummary()}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-surface px-2.5 py-1 text-xs font-semibold text-ink transition-colors hover:bg-surface-hover cursor-pointer"
                >
                  {copiedSummary ? (
                    <>
                      <LuCheck
                        className="h-3.5 w-3.5 text-emerald-700"
                        aria-hidden="true"
                      />
                      Copied
                    </>
                  ) : (
                    <>
                      <LuCopy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy markdown
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setSummary(null)}
                  className="rounded-md p-1 text-ink-muted hover:bg-surface hover:text-ink cursor-pointer"
                  aria-label="Dismiss summary"
                >
                  <LuX className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="prose prose-sm max-w-[72ch] px-5 py-4 text-ink">
              <Streamdown>{summary}</Streamdown>
            </div>
          </section>
        )}

        {/* Loading Skeletons */}
        {isLoadingActivity && !activity && (
          <div className="space-y-3.5">
            <div className="h-11 animate-pulse rounded-lg border border-border bg-surface" />
            <div className="h-40 animate-pulse rounded-xl border border-border bg-surface" />
            <div className="h-40 animate-pulse rounded-xl border border-border bg-surface" />
          </div>
        )}

        {/* Activity Ledger Bar + Repo Bands */}
        {activity && filteredActivity && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums text-ink-secondary">
                <span>
                  <strong className="text-ink">{totals.commits}</strong> commits
                </span>
                <span>
                  <strong className="text-ink">{totals.pulls}</strong> pull
                  requests
                </span>
                <span>
                  <strong className="text-ink">{totals.issues}</strong> issues
                </span>
              </div>
              <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                {formatDateTime(activity.since)} &rarr;{" "}
                {formatDateTime(activity.until)}
              </span>
            </div>

            {filteredActivity.repos.length === 0 ? (
              <div className="rounded-xl border border-border bg-surface px-6 py-12 text-center">
                <p className="text-sm font-semibold text-ink">
                  {selectedContributor
                    ? `No activity for @${selectedContributor} in this time range`
                    : "No activity found in this time range"}
                </p>
                <p className="mt-1 text-xs text-ink-secondary">
                  Try widening the date range with a preset above or clearing
                  the contributor filter.
                </p>
                {selectedContributor && (
                  <button
                    type="button"
                    onClick={() => handleContributorChange("")}
                    className="mt-4 rounded-lg border border-border-strong bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink hover:bg-surface-hover cursor-pointer"
                  >
                    Show all contributors
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3.5">
                {filteredActivity.repos.map((repo) => (
                  <RepoActivityBand key={repo.repoFullName} repo={repo} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
