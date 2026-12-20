# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Engineering leads and agency teams managing multiple client or internal GitHub repositories. They switch frequently between auditing repositories (collaborators, open pull requests, archived status) and reviewing cross-repository team activity over specific time windows.

## Product Purpose

GitHub Repositories Viewer gives engineering teams a single workspace to inspect all accessible GitHub repositories, see who has access and what pull requests are open, and group repositories into named dashboards to track commits, pull requests, issues, contributor activity, and AI-generated activity summaries across a date range.

Success means a user can connect once, scan repositories or open a dashboard with minimal manual friction, filter or slice activity immediately, and generate a clear summary without fighting fragmented forms or unformatted lists.

## Positioning

Unlike GitHub's repository-by-repository interface, GitHub Repositories Viewer pulls collaborators, open pull requests, and multi-repository activity (commits, PRs, issues, contributor filtering, and AI summaries) into a single cross-repo operational view backed by the user's own GitHub token or OAuth session.

## Operating Context

- Used in a desktop or mobile web browser during daily standups, client check-ins, PR triage, collaborator/access audits, and weekly/sprint reporting.
- Connects directly to the GitHub REST API using a user-supplied Personal Access Token (encrypted in `localStorage`) or GitHub OAuth (`/auth/callback`).
- Persists named dashboards and their repository lists in PostgreSQL via Next.js API routes (`/api/dashboards`, `/api/dashboards/[id]`, `/api/dashboards/[id]/activity`, `/api/dashboards/[id]/summary`).
- Generates markdown activity summaries via Ollama rendered with `streamdown`.

## Capabilities and Constraints

- **Authentication**: Must support both GitHub OAuth (when `NEXT_PUBLIC_GITHUB_CLIENT_ID` is configured) and Personal Access Token entry, preserving the existing encrypted `localStorage` storage and `/auth/callback` flow.
- **Repositories view (`/`)**: List accessible repositories sorted by recent update; filter by name, archived status, and open pull requests; display collaborators and open pull requests per repository.
- **Dashboards (`/dashboards` and `/dashboards/[id]`)**: Create, edit, and delete named dashboards grouping repositories (from the user's GitHub repos or manual `owner/repo` entry); load multi-repo activity (commits, PRs, issues) for a configurable date/time window; filter by contributor; generate AI markdown summaries.
- **Error & empty handling**: Preserve dedicated 404 (`not-found.tsx`), route error (`error.tsx`), and global error (`global-error.tsx`) handling.
- **Existing backend**: Keep existing Next.js API routes and database schema intact.

## Brand Commitments

- **Product name**: GitHub Repositories Viewer
- **Attribution**: Keep the Bootpack Digital footer attribution (`https://bootpackdigital.com/?utm_source=github-repository-viewer` and copyright notice) and the EasyCustomerFeedback embed widget intact.

## Evidence on Hand

- Live Next.js App Router application (`src/app/`) with GitHub API integration, Drizzle/PostgreSQL dashboard persistence, and Ollama summary endpoint.
- Bootpack Digital horizontal logo SVG (`https://bootpackdigital.com/bpd-color-horizontal.svg`).
- No user testimonials, pricing, or marketing claims; do not fabricate any.

## Product Principles

- **Eliminate manual friction**: Auto-load data when signed in, provide sensible quick presets (e.g., date ranges), and keep authentication/token controls out of the way once connected.
- **Scannable at high density**: Repositories, collaborators, pull requests, commits, and issues should be structured for fast visual scanning and triage rather than flat, unstyled stacks.
- **Cohesive workspace navigation**: Home (Repositories), Dashboards, Dashboard Detail, and Create/Edit flows should feel like one unified operational tool.
- **Clear, helpful states**: Loading, empty, error, and signed-out states should explain what is happening and offer a direct next step.
