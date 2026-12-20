"use client";

import { useCallback, useEffect, useState } from "react";
import { decrypt } from "./decrypt";
import { encrypt } from "./encrypt";

export const TOKEN_STORAGE_KEY = "githubRepositoriesViewer-accessToken";
export const AUTH_METHOD_STORAGE_KEY = "githubRepositoriesViewer-authMethod";
export const OAUTH_STATE_STORAGE_KEY = "githubRepositoriesViewer-oauthState";
export const AUTH_CHANGE_EVENT = "github-viewer-auth-change";
export const DASHBOARDS_CHANGE_EVENT = "github-viewer-dashboards-change";

export const GITHUB_CLIENT_ID = process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID;

export type AuthMethod = "oauth" | "token" | null;

function readAuthState(): { token: string | null; authMethod: AuthMethod } {
  if (typeof window === "undefined" || typeof localStorage === "undefined") {
    return { token: null, authMethod: null };
  }
  const raw = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!raw) {
    return { token: null, authMethod: null };
  }
  const decrypted = decrypt(raw).trim();
  if (!decrypted) {
    return { token: null, authMethod: null };
  }
  const method = localStorage.getItem(AUTH_METHOD_STORAGE_KEY);
  return {
    token: decrypted,
    authMethod: method === "oauth" ? "oauth" : "token",
  };
}

export function savePersonalAccessToken(token: string) {
  const trimmed = token.trim();
  if (typeof localStorage === "undefined") return;
  if (!trimmed) {
    clearAuthToken();
    return;
  }
  localStorage.setItem(TOKEN_STORAGE_KEY, encrypt(trimmed));
  localStorage.removeItem(AUTH_METHOD_STORAGE_KEY);
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function saveOAuthToken(token: string) {
  const trimmed = token.trim();
  if (typeof localStorage === "undefined" || !trimmed) return;
  localStorage.setItem(TOKEN_STORAGE_KEY, encrypt(trimmed));
  localStorage.setItem(AUTH_METHOD_STORAGE_KEY, "oauth");
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function clearAuthToken() {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(AUTH_METHOD_STORAGE_KEY);
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function notifyDashboardsChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(DASHBOARDS_CHANGE_EVENT));
}

export function startOAuthSignIn() {
  if (!GITHUB_CLIENT_ID || typeof window === "undefined") return;

  const state = crypto.randomUUID();
  sessionStorage.setItem(OAUTH_STATE_STORAGE_KEY, state);

  const params = new URLSearchParams({
    client_id: GITHUB_CLIENT_ID,
    scope: "repo",
    redirect_uri: `${window.location.origin}/auth/callback`,
    state,
  });

  window.location.href = `https://github.com/login/oauth/authorize?${params}`;
}

export function useAuthToken() {
  const [token, setToken] = useState<string | null>(null);
  const [authMethod, setAuthMethod] = useState<AuthMethod>(null);
  const [checked, setChecked] = useState(false);

  const sync = useCallback(() => {
    const state = readAuthState();
    setToken(state.token);
    setAuthMethod(state.authMethod);
    setChecked(true);
  }, []);

  useEffect(() => {
    const id = window.setTimeout(sync, 0);
    const onStorage = (e: StorageEvent) => {
      if (
        e.key === null ||
        e.key === TOKEN_STORAGE_KEY ||
        e.key === AUTH_METHOD_STORAGE_KEY
      ) {
        sync();
      }
    };
    window.addEventListener(AUTH_CHANGE_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener(AUTH_CHANGE_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, [sync]);

  return {
    token,
    authMethod,
    checked,
    isSignedIn: Boolean(token),
    signOut: clearAuthToken,
  };
}
