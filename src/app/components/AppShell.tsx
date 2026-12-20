"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  LuCheck,
  LuFolderGit2,
  LuGitBranch,
  LuKeyRound,
  LuLayoutDashboard,
  LuLogOut,
  LuMenu,
  LuPlus,
  LuSettings2,
  LuX,
} from "react-icons/lu";
import {
  DASHBOARDS_CHANGE_EVENT,
  GITHUB_CLIENT_ID,
  savePersonalAccessToken,
  startOAuthSignIn,
  useAuthToken,
} from "../lib/useAuthToken";

type SidebarDashboard = {
  id: string;
  name: string;
  repositories: { id: string; repoFullName: string }[];
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { token, authMethod, checked, isSignedIn, signOut } = useAuthToken();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dashboards, setDashboards] = useState<SidebarDashboard[]>([]);
  const [showConnectionPanel, setShowConnectionPanel] = useState(false);
  const [tokenDraft, setTokenDraft] = useState("");
  const [tokenSaved, setTokenSaved] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeDrawerButtonRef = useRef<HTMLButtonElement | null>(null);
  const tokenSavedTimerRef = useRef<number | null>(null);
  const dashboardsAbortRef = useRef<AbortController | null>(null);

  const loadDashboards = useCallback(async () => {
    dashboardsAbortRef.current?.abort();
    if (!token) {
      setDashboards([]);
      return;
    }
    const controller = new AbortController();
    dashboardsAbortRef.current = controller;
    try {
      const res = await fetch("/api/dashboards", {
        headers: { Authorization: `token ${token}` },
        signal: controller.signal,
      });
      if (res.ok && !controller.signal.aborted) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setDashboards(data);
        }
      }
    } catch {
      // Non-critical sidebar shortcut list
    }
  }, [token]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadDashboards();
    }, 0);
    const onDashboardsChange = () => void loadDashboards();
    window.addEventListener(DASHBOARDS_CHANGE_EVENT, onDashboardsChange);
    return () => {
      window.clearTimeout(id);
      dashboardsAbortRef.current?.abort();
      window.removeEventListener(DASHBOARDS_CHANGE_EVENT, onDashboardsChange);
    };
  }, [loadDashboards]);

  useEffect(() => {
    return () => {
      if (tokenSavedTimerRef.current !== null) {
        window.clearTimeout(tokenSavedTimerRef.current);
      }
    };
  }, []);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
    window.requestAnimationFrame(() => {
      menuButtonRef.current?.focus();
    });
  }, []);

  // Lock body scroll, focus close button, and handle Escape while mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeDrawerButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMobileMenu();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen, closeMobileMenu]);

  const handleSaveTokenDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenDraft.trim()) return;
    savePersonalAccessToken(tokenDraft);
    setTokenDraft("");
    setTokenSaved(true);
    if (tokenSavedTimerRef.current !== null) {
      window.clearTimeout(tokenSavedTimerRef.current);
    }
    tokenSavedTimerRef.current = window.setTimeout(() => {
      setTokenSaved(false);
      setShowConnectionPanel(false);
      tokenSavedTimerRef.current = null;
    }, 900);
  };

  const isReposActive = pathname === "/";
  const isDashboardsIndexActive = pathname === "/dashboards";

  const renderRailContent = (isDrawer: boolean) => (
    <div className="flex h-full flex-col justify-between bg-rail-bg text-rail-fg">
      <div className="flex flex-col overflow-y-auto px-3.5 pt-5 pb-4">
        {/* Brand Lockup (+ dedicated drawer close button slot) */}
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            onClick={() => isDrawer && closeMobileMenu()}
            className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-md px-2.5 py-2 transition-colors hover:bg-rail-surface"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-rail-border bg-rail-surface text-rail-fg">
              <LuGitBranch className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold tracking-tight text-rail-fg">
                GitHub Viewer
              </div>
              <div className="truncate text-[11px] text-rail-muted">
                Bootpack Operations
              </div>
            </div>
          </Link>

          {isDrawer && (
            <button
              ref={closeDrawerButtonRef}
              type="button"
              onClick={closeMobileMenu}
              className="shrink-0 rounded-md p-1.5 text-rail-muted hover:bg-rail-surface hover:text-rail-fg"
              aria-label="Close navigation menu"
            >
              <LuX className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Primary Navigation */}
        <nav aria-label="Main navigation" className="mt-5 flex flex-col gap-1">
          <Link
            href="/"
            onClick={() => isDrawer && closeMobileMenu()}
            className={`flex items-center justify-between rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-150 ${
              isReposActive
                ? "bg-rail-surface text-white"
                : "text-rail-muted hover:bg-rail-surface/70 hover:text-rail-fg"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <LuFolderGit2
                className={`h-4 w-4 shrink-0 ${
                  isReposActive ? "text-accent-rail" : "text-rail-muted"
                }`}
                aria-hidden="true"
              />
              Repositories
            </span>
            {isReposActive && (
              <span
                className="h-1.5 w-1.5 rounded-full bg-accent-rail"
                aria-hidden="true"
              />
            )}
          </Link>

          <Link
            href="/dashboards"
            onClick={() => isDrawer && closeMobileMenu()}
            className={`flex items-center justify-between rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-150 ${
              isDashboardsIndexActive
                ? "bg-rail-surface text-white"
                : "text-rail-muted hover:bg-rail-surface/70 hover:text-rail-fg"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <LuLayoutDashboard
                className={`h-4 w-4 shrink-0 ${
                  isDashboardsIndexActive
                    ? "text-accent-rail"
                    : "text-rail-muted"
                }`}
                aria-hidden="true"
              />
              Dashboards
            </span>
            {dashboards.length > 0 && (
              <span className="font-mono text-xs tabular-nums text-rail-muted">
                {dashboards.length}
              </span>
            )}
          </Link>
        </nav>

        {/* Quick Dashboards List */}
        {isSignedIn && (
          <div className="mt-6 border-t border-rail-border pt-4">
            <div className="flex items-center justify-between px-2.5 pb-2">
              <span className="text-[11px] font-semibold tracking-wider text-rail-muted uppercase">
                Saved Dashboards
              </span>
              <Link
                href="/dashboards?new=1"
                onClick={() => isDrawer && closeMobileMenu()}
                className="rounded p-1 text-rail-muted transition-colors hover:bg-rail-surface hover:text-rail-fg"
                aria-label="Create new dashboard"
                title="Create new dashboard"
              >
                <LuPlus className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            {dashboards.length === 0 ? (
              <p className="px-2.5 py-1.5 text-xs text-rail-muted/80">
                No dashboards yet
              </p>
            ) : (
              <ul className="flex flex-col gap-0.5">
                {dashboards.slice(0, 8).map((dash) => {
                  const active = pathname === `/dashboards/${dash.id}`;
                  return (
                    <li key={dash.id}>
                      <Link
                        href={`/dashboards/${dash.id}`}
                        onClick={() => isDrawer && closeMobileMenu()}
                        className={`flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-[13px] transition-colors duration-150 ${
                          active
                            ? "bg-rail-surface font-medium text-white"
                            : "text-rail-muted hover:bg-rail-surface/70 hover:text-rail-fg"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              active ? "bg-accent-rail" : "bg-rail-border"
                            }`}
                            aria-hidden="true"
                          />
                          <span className="truncate">{dash.name}</span>
                        </span>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-rail-muted">
                          {dash.repositories.length}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Rail Footer: Connection Status & Settings */}
      <div className="border-t border-rail-border px-3.5 py-3.5">
        {showConnectionPanel && (
          <div className="mb-3 rounded-lg border border-rail-border bg-rail-surface p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-rail-fg">
                GitHub Connection
              </span>
              <button
                type="button"
                onClick={() => setShowConnectionPanel(false)}
                className="rounded p-0.5 text-rail-muted hover:text-rail-fg"
                aria-label="Close connection settings"
              >
                <LuX className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {GITHUB_CLIENT_ID && (
              <button
                type="button"
                onClick={startOAuthSignIn}
                className="mb-2.5 w-full rounded-md bg-accent px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover cursor-pointer"
              >
                Reconnect GitHub OAuth
              </button>
            )}

            <form onSubmit={handleSaveTokenDraft} className="space-y-2">
              <label
                htmlFor={isDrawer ? "drawer-token-input" : "rail-token-input"}
                className="block text-[11px] text-rail-muted"
              >
                Replace personal access token
              </label>
              <input
                id={isDrawer ? "drawer-token-input" : "rail-token-input"}
                type="password"
                data-1p-ignore
                value={tokenDraft}
                onChange={(e) => setTokenDraft(e.target.value)}
                placeholder="ghp_..."
                className="w-full rounded-md border border-rail-border bg-rail-bg px-2.5 py-1.5 font-mono text-xs text-rail-fg placeholder:text-rail-muted focus:border-accent-rail"
              />
              <button
                type="submit"
                disabled={!tokenDraft.trim()}
                className="flex w-full items-center justify-center gap-1.5 rounded-md border border-rail-border bg-rail-bg px-2.5 py-1.5 text-xs font-medium text-rail-fg transition-colors hover:bg-rail-surface-hover disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                {tokenSaved ? (
                  <>
                    <LuCheck className="h-3.5 w-3.5 text-emerald-400" />
                    Token updated
                  </>
                ) : (
                  <>
                    <LuKeyRound className="h-3.5 w-3.5" />
                    Save token
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                !checked
                  ? "bg-rail-muted"
                  : isSignedIn
                    ? "bg-emerald-400"
                    : "bg-rail-muted"
              }`}
              aria-hidden="true"
            />
            <span className="truncate text-xs text-rail-muted">
              {!checked
                ? "Checking..."
                : isSignedIn
                  ? authMethod === "oauth"
                    ? "GitHub OAuth"
                    : "Access Token"
                  : "Not connected"}
            </span>
          </div>

          {isSignedIn && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowConnectionPanel((v) => !v)}
                className="rounded-md p-1.5 text-rail-muted transition-colors hover:bg-rail-surface hover:text-rail-fg cursor-pointer"
                title="Manage connection"
                aria-label="Manage connection"
              >
                <LuSettings2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConnectionPanel(false);
                  if (isDrawer) closeMobileMenu();
                  signOut();
                }}
                className={`inline-flex items-center gap-1 rounded-md text-xs text-rail-muted transition-colors hover:bg-rail-surface hover:text-red-400 cursor-pointer ${
                  isDrawer ? "px-2 py-1" : "p-1.5"
                }`}
                title="Sign out"
                aria-label="Sign out"
              >
                <LuLogOut className="h-3.5 w-3.5" aria-hidden="true" />
                {isDrawer && <span>Sign out</span>}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-canvas lg:flex-row">
      {/* Desktop Persistent Dark Rail */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[248px] lg:shrink-0 lg:flex-col lg:border-r lg:border-rail-border">
        {renderRailContent(false)}
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-rail-border bg-rail-bg px-4 text-rail-fg lg:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md border border-rail-border bg-rail-surface text-rail-fg">
            <LuGitBranch className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold tracking-tight">
            GitHub Viewer
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${
              isReposActive
                ? "bg-rail-surface text-white"
                : "text-rail-muted hover:text-rail-fg"
            }`}
          >
            Repos
          </Link>
          <Link
            href="/dashboards"
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${
              pathname.startsWith("/dashboards")
                ? "bg-rail-surface text-white"
                : "text-rail-muted hover:text-rail-fg"
            }`}
          >
            Dashboards
          </Link>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-md p-1.5 text-rail-muted hover:bg-rail-surface hover:text-rail-fg"
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <LuMenu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/50"
            onClick={closeMobileMenu}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col">
            {renderRailContent(true)}
          </div>
        </div>
      )}

      {/* Main Workspace Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex-1">{children}</div>

        {/* Bootpack Digital Attribution Footer */}
        <footer className="mt-12 border-t border-border bg-surface-subtle">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-6 text-xs text-ink-muted sm:flex-row sm:px-8 sm:pr-20">
            <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-4">
              <a
                href="https://bootpackdigital.com/?utm_source=github-repository-viewer"
                className="shrink-0 opacity-95 transition-opacity hover:opacity-100"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt="Bootpack Digital"
                  loading="lazy"
                  width="220"
                  height="66"
                  className="h-14 w-auto sm:h-16"
                  src="https://bootpackdigital.com/bpd-color-horizontal.svg"
                />
              </a>
              <p className="text-center sm:text-left">
                Custom web design, web development, software, and mobile apps by{" "}
                <a
                  className="font-medium text-ink underline decoration-border-strong hover:text-accent hover:decoration-accent"
                  href="https://bootpackdigital.com/?utm_source=github-repository-viewer"
                >
                  Bootpack Digital
                </a>
                .
              </p>
            </div>
            <p
              suppressHydrationWarning
              className="shrink-0 text-xs tabular-nums text-ink-muted"
            >
              &copy; 2023&ndash;{new Date().getFullYear()} Bootpack Digital, LLC
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
