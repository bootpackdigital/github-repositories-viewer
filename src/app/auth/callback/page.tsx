"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LuCircleAlert, LuCheck, LuLoader } from "react-icons/lu";
import {
  OAUTH_STATE_STORAGE_KEY,
  saveOAuthToken,
} from "../../lib/useAuthToken";

export default function AuthCallback() {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading",
  );
  const [errorMessage, setErrorMessage] = useState("");
  const ranRef = useRef(false);

  useEffect(() => {
    if (ranRef.current) return;
    ranRef.current = true;
    const exchangeCode = async () => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      const error = params.get("error");

      if (error) {
        setStatus("error");
        setErrorMessage(
          params.get("error_description") || "Authorization was denied",
        );
        return;
      }

      if (!code) {
        setStatus("error");
        setErrorMessage("No authorization code received from GitHub");
        return;
      }

      const storedState = sessionStorage.getItem(OAUTH_STATE_STORAGE_KEY);
      const returnedState = params.get("state");
      sessionStorage.removeItem(OAUTH_STATE_STORAGE_KEY);

      if (!storedState || storedState !== returnedState) {
        console.error("OAuth state mismatch — possible CSRF attempt");
        setStatus("error");
        setErrorMessage("Authentication failed: invalid state parameter");
        return;
      }

      try {
        const response = await fetch("/api/auth/github", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });

        const data = await response.json();

        if (!response.ok || !data.access_token) {
          setStatus("error");
          setErrorMessage(data.error || "Failed to exchange code for token");
          return;
        }

        saveOAuthToken(data.access_token);
        setStatus("success");
        router.replace("/");
      } catch {
        setStatus("error");
        setErrorMessage("Failed to complete authentication");
      }
    };

    void exchangeCode();
  }, [router]);

  return (
    <main className="mx-auto max-w-lg px-5 py-16 sm:px-8">
      <div className="rounded-xl border border-border bg-surface p-6 sm:p-8">
        <h1 className="text-xl font-bold tracking-tight text-ink">
          GitHub Sign-In
        </h1>

        {status === "loading" && (
          <div className="mt-4 flex items-center gap-3 text-sm text-ink-secondary">
            <LuLoader className="h-4 w-4 animate-spin text-accent" />
            <span>Completing sign-in with GitHub...</span>
          </div>
        )}

        {status === "success" && (
          <div className="mt-4 flex items-center gap-3 text-sm text-emerald-800">
            <LuCheck className="h-4 w-4 text-emerald-700" />
            <span>Signed in. Redirecting to your repositories...</span>
          </div>
        )}

        {status === "error" && (
          <div className="mt-4">
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
              <LuCircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <Link
              href="/"
              className="mt-5 inline-flex items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
            >
              Back to Repositories
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
