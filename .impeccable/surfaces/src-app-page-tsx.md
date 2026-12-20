---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/app/dashboards/page.tsx","src/app/dashboards/[id]/page.tsx","src/app/layout.tsx"]
---

# Surface Brief: GitHub Repositories Viewer

- **Scope:** Full application overhaul (`/`, `/dashboards`, `/dashboards/[id]`, `/auth/callback`, `not-found.tsx`, `error.tsx`)
- **Visitor mode:** Operate
- **Audience:** Engineering leads and agency teams managing multiple client and internal GitHub repositories
- **Primary jobs:**
  1. Connect once via GitHub OAuth or Personal Access Token (tucked cleanly into workspace connection settings once connected)
  2. Auto-load, search, filter, and triage repositories, collaborators, and open pull requests
  3. Create, edit, and inspect named multi-repo dashboards with quick date-range presets, contributor filtering, and AI activity summaries
- **Constraints:** Preserve existing API routes, PostgreSQL schema, encrypted `localStorage` auth flow, both OAuth + PAT support, Bootpack Digital footer attribution, and EasyCustomerFeedback embed widget.

## Direction contract

- **THESIS:** Studio Kanban Ledger turns multi-repo GitHub triage into a calm, high-density agency operations desk, refusing GitHub's flat grey-and-blue list view and generic dark neon developer dashboards.
- **OWN-WORLD:** Persistent matte espresso-charcoal left rail (`#14161A`, `#262930` rules, `#F4F3EF` ink) paired with warm stone-neutral working canvas (`#F4F3EF`), crisp white elevated sheets (`#FFFFFF`) bounded by 1px warm-stone hairlines (`#E2E0D8`), and warm amber-ochre (`#B45309`) reserved strictly for the active route, active filter state, and primary action. Workhorse UI sans (`Public Sans`) with `JetBrains Mono` strictly for tabular counts, SHAs, PR numbers, and timestamps.
- **STORY:** Engineering leads open the app, immediately see their connection state and repositories or dashboards without manual "Load" friction, filter by open PRs, archived status, date preset, or contributor in one click, and generate shareable AI summaries.
- **FIRST VIEWPORT:** Left 248px dark navigation rail (brand lockup, Repositories & Dashboards links, pinned dashboards shortcut list when signed in, compact connection status & account controls at the bottom; collapses to a responsive top bar + slide-over drawer on mobile). Main column opens with a crisp white page header (title, live sync status, and primary action button at top right), a warm-tinted sticky filter toolbar directly beneath (search input, filter pills, right-aligned tabular count), and auto-loaded repository bands with right-aligned PR/collaborator metrics and hairline-divided PR rows.
- **FORM:** Studio Kanban Ledger (position 6 of 7 on grounded list; `seed:e0f7d86adde49069`). Signature interaction: instant filter/preset switching and collapsible repo/activity bands with right-aligned tabular metrics and zero-friction auto-sync on sign-in.
- **FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
