---
name: GitHub Repositories Viewer
description: Studio Kanban Ledger — calm, high-density multi-repository operations workspace with a deep maritime slate rail, cool mist canvas, crisp white ledger sheets, and disciplined Bootpack Blue accents.
colors:
  accent: "#005d8f"
  accent-hover: "#004970"
  accent-soft: "#e6f3f9"
  accent-soft-hover: "#d1e9f5"
  accent-border: "#2787b7"
  accent-ink: "#004970"
  accent-rail: "#38a3d6"
  rail-bg: "#101720"
  rail-surface: "#1a2431"
  rail-surface-hover: "#222f3f"
  rail-border: "#253344"
  rail-fg: "#f1f5f8"
  rail-muted: "#93a3b5"
  canvas: "#f3f6f9"
  surface: "#ffffff"
  surface-subtle: "#f8fafc"
  surface-hover: "#eef3f7"
  border: "#dce4ec"
  border-strong: "#c3d0dc"
  ink: "#0f172a"
  ink-secondary: "#435366"
  ink-muted: "#5c6f84"
  status-open-bg: "#ecfdf5"
  status-open-fg: "#047857"
  status-open-border: "#a7f3d0"
  status-merged-bg: "#f5f3ff"
  status-merged-fg: "#6d28d9"
  status-merged-border: "#ddd6fe"
  status-closed-bg: "#fef2f2"
  status-closed-fg: "#b91c1c"
  status-closed-border: "#fecaca"
typography:
  headline:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "0em"
  mono-meta:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.33
    letterSpacing: "0em"
    fontFeature: "'tnum' 1"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  3xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
    textColor: "{colors.surface}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "8px 14px"
  button-secondary-hover:
    backgroundColor: "{colors.surface-hover}"
    textColor: "{colors.ink}"
  filter-pill:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-secondary}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
  filter-pill-active:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
  input-text:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
  nav-rail-item:
    backgroundColor: "{colors.rail-bg}"
    textColor: "{colors.rail-muted}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "8px 10px"
  nav-rail-item-active:
    backgroundColor: "{colors.rail-surface}"
    textColor: "{colors.surface}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "8px 10px"
  badge-status-open:
    backgroundColor: "{colors.status-open-bg}"
    textColor: "{colors.status-open-fg}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  badge-status-merged:
    backgroundColor: "{colors.status-merged-bg}"
    textColor: "{colors.status-merged-fg}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  badge-status-closed:
    backgroundColor: "{colors.status-closed-bg}"
    textColor: "{colors.status-closed-fg}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  repo-band:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "16px 20px"
---

# Design System: GitHub Repositories Viewer

## Overview

**Creative North Star: "Studio Kanban Ledger"**

GitHub Repositories Viewer treats multi-repository triage like a calm, high-density agency operations desk anchored in Bootpack Digital's brand palette. A persistent deep maritime slate navigation rail anchors the left edge of the viewport, framing a cool mist working canvas where crisp white ledger sheets hold repositories, collaborators, pull requests, commits, and AI activity summaries.

Every visual decision serves rapid scanning during standups, client check-ins, and PR reviews. Surfaces separate through cool tonal contrast and crisp 1px mist hairlines rather than drop shadows or translucent glass effects. Bootpack Cerulean (`#005d8f`) and Sky Blue (`#2787b7` / `#38a3d6`) are held in reserve for primary actions, active filters, and current navigation state, while `JetBrains Mono` aligns every count, commit SHA, PR number, and timestamp into scannable tabular columns.

**Key Characteristics:**
- **Two-zone chromatic split:** Deep maritime slate rail (`--rail-bg`) paired with a cool mist canvas (`--canvas`) and crisp white ledger sheets (`--surface`).
- **Flat, opaque hairline structure:** Zero drop shadows and zero backdrop blur; depth comes strictly from tonal surface steps and 1px cool-mist borders.
- **Disciplined Bootpack Blue accent:** Cerulean (`--accent`) and rail sky (`--accent-rail`) signal only the primary CTA, active filter/preset state, focus rings, and current route.
- **Tabular telemetry:** Every numeric count, SHA, PR number, and timestamp renders in `JetBrains Mono` with `tabular-nums`.

## Colors

A cool maritime-slate and mist neutral foundation paired with Bootpack Digital's cerulean-to-sky blue accent family and three muted semantic status tints for GitHub PR and issue states.

### Primary
- **Bootpack Cerulean** (`--accent`, `#005d8f`): Reserved for primary action buttons (`Refresh`, `New Dashboard`, `Save & Connect`, `AI Summary`), active date-range preset segments, link hover emphasis, caret color, keyboard focus outlines, and the EasyCustomerFeedback widget.
- **Deep Marine** (`--accent-hover` / `--accent-ink`, `#004970`): Hover fill for primary buttons and high-contrast ink inside soft cerulean pills and chips.
- **Sky Mist Wash** (`--accent-soft`, `#e6f3f9`): Background tint for active filter pills (`Open PRs only`, `Include archived`), open PR count badges, selected repository chips, AI summary header bands, and text selection.
- **Sky Mist Hover** (`--accent-soft-hover`, `#d1e9f5`): Hover fill for interactive soft-cerulean pills such as the collapsible open PR counter.
- **Bootpack Sky Blue** (`--accent-border`, `#2787b7`): Accent border for selected repository chips and the AI activity summary panel.
- **Bright Sky Rail** (`--accent-rail`, `#38a3d6`): High-contrast blue for active route icons, active indicator dots, and input focus borders inside the dark maritime rail.

### Neutral
- **Deep Maritime Slate** (`--rail-bg`, `#101720`): Background of the persistent left navigation rail and mobile top bar.
- **Harbor Slate** (`--rail-surface`, `#1a2431`): Active navigation items, brand icon tile, rail hover targets, and the inline GitHub connection settings popover.
- **Lifted Maritime Slate** (`--rail-surface-hover`, `#222f3f`): Hover state for secondary buttons inside the dark rail.
- **Slate Hairline** (`--rail-border`, `#253344`): 1px dividers, brand icon tile border, rail right edge, and input borders inside the dark rail.
- **Ice Mist** (`--rail-fg`, `#f1f5f8`): Primary typography and brand text on the dark rail.
- **Cool Steel** (`--rail-muted`, `#93a3b5`): Inactive navigation links, sidebar counts, disconnected indicator dot, and connection status text on the dark rail.
- **Cool Mist Canvas** (`--canvas`, `#f3f6f9`): Root page background, inline code tags, repository slug chips, `Archived` badges, and loading skeleton fills.
- **Crisp Sheet White** (`--surface`, `#ffffff`): Elevated ledger sheets (repository bands, dashboard rows, forms, auth card), page headers, and form inputs.
- **Frost Sheet** (`--surface-subtle`, `#f8fafc`): Solid sticky filter/control toolbars, PR sub-sections, collaborator pills, and the Bootpack Digital attribution footer.
- **Cool Hover Tint** (`--surface-hover`, `#eef3f7`): Row hover states across PR lists, dashboard lists, repository pickers, and secondary buttons.
- **Mist Hairline** (`--border`, `#dce4ec`): Default 1px border for cards, headers, footers, and row dividers.
- **Steel Rule** (`--border-strong`, `#c3d0dc`): Higher-contrast 1px borders for text inputs, selects, secondary buttons, `Archived` badges, link underlines, and scrollbars.
- **Deep Navy Ink** (`--ink`, `#0f172a`): Primary headings, repository names, and body copy.
- **Slate Ink** (`--ink-secondary`, `#435366`): Supporting descriptions, collaborator names, and secondary button labels.
- **Muted Steel** (`--ink-muted`, `#5c6f84`): Metadata, timestamps, helper copy, and right-aligned counts.

### Semantic Status
- **Open Emerald** (`--status-open-bg` `#ecfdf5` / `--status-open-fg` `#047857` / `--status-open-border` `#a7f3d0`): Open pull request and issue badges, connected status indicators, and copy/save confirmations.
- **Merged Violet** (`--status-merged-bg` `#f5f3ff` / `--status-merged-fg` `#6d28d9` / `--status-merged-border` `#ddd6fe`): Merged pull request badges.
- **Closed & Danger Crimson** (`--status-closed-bg` `#fef2f2` / `--status-closed-fg` `#b91c1c` / `--status-closed-border` `#fecaca`): Closed pull request/issue badges, error alert banners, inline validation messages, and destructive delete confirmations.

### Named Rules
**The One-Accent Ledger Rule.** Bootpack Cerulean (`#005d8f`) and its sky ramp (`#2787b7`, `#38a3d6`) are reserved strictly for primary actions, active filters/presets, active navigation indicators, and focus states. Never use blue as a decorative fill for non-interactive containers; keep status meaning strictly in emerald, violet, and crimson.

**The Dark-Rail / Cool-Canvas Contract.** Global navigation and connection controls live on the deep maritime slate rail (`#101720`); all operational workspace data lives on the cool mist canvas (`#f3f6f9`) and white sheets (`#ffffff`). Do not invert this pairing on sub-routes.

## Typography

**Display & UI Font:** `Public Sans` (with `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` fallback)
**Telemetry / Mono Font:** `JetBrains Mono` (with `ui-monospace, SFMono-Regular, Menlo, monospace` fallback)

**Character:** Utilitarian, geometric, and calm. `Public Sans` provides crisp legibility at dense 12px–14px operational sizes without ornament, while `JetBrains Mono` gives counts, commit hashes, PR numbers, and timestamps the disciplined rhythm of an engineering ledger.

### Hierarchy
- **Headline** (`700`, `1.5rem` mobile / `1.75rem` desktop, line-height `1.2`, tracking `-0.025em`): Page-level `<h1>` titles in the white top header (`Repositories`, `Dashboards`, and individual dashboard names).
- **Title** (`700`, `1rem`–`1.25rem`, line-height `1.35`, tracking `-0.015em`): Repository band titles (`owner / repo`), dashboard row names, form headers, and auth/error card headings.
- **Body** (`400`–`500`, `0.875rem`, line-height `1.5`): Repository descriptions, PR and commit titles, empty-state explanations, and AI summary markdown prose (constrained to `72ch` max line length).
- **Label** (`600`, `0.75rem`–`0.875rem`, line-height `1.33`): Button labels, filter pills, form labels, and section group headers (`11px`–`12px` uppercase with `0.05em` tracking for sidebar/activity section headers).
- **Mono Meta** (`500`, `0.6875rem`–`0.75rem`, line-height `1.33`, `font-variant-numeric: tabular-nums`): All counts (`12 of 48 repos`, `3 open PRs`), commit SHAs (`7` chars), PR numbers (`#142`), repo slug chips, and relative/formatted timestamps.

### Named Rules
**The Tabular Telemetry Rule.** Every numeric count, date/time range, commit SHA, and PR number must use `JetBrains Mono` with `tabular-nums` so columns align vertically across stacked bands.

## Layout

The application uses a two-zone operational shell (`min-h-screen flex-col lg:flex-row`) built around a persistent left rail and a scrolling main workspace column:

- **Desktop rail (`>= 1024px`):** Fixed `248px` width, sticky full-viewport height (`h-screen`), right-bordered by a 1px `--rail-border` rule. Contains the brand lockup, primary route links (`Repositories`, `Dashboards`), a quick-access list of up to 8 saved dashboards when signed in, and a pinned footer displaying GitHub connection status and inline token/OAuth controls.
- **Mobile & tablet navigation (`< 1024px`):** Collapses into a `56px` sticky dark top bar with brand lockup, compact `Repos` and `Dashboards` links, and a hamburger trigger opening a `288px` (`max-w-[85vw]`) slide-over drawer over a `50%` black scrim.
- **Workspace column:** Opens with a full-bleed white page header (`border-b border-border`), followed directly by a full-bleed solid sticky filter or activity-control toolbar (`sticky top-14 lg:top-0 z-20 bg-surface-subtle`). All inner content aligns to a centered `1152px` (`max-w-6xl`) container with `20px` mobile / `32px` desktop horizontal padding (`px-5 sm:px-8`).
- **Vertical rhythm:** Stacked ledger bands use `14px` (`space-y-3.5`) separation; internal rows use 1px hairline dividers (`divide-y divide-border`). Open pull requests inside repository bands expand into a 2-column hairline-divided grid on `lg` screens (`1024px+`).
- **Footer:** A compact `surface-subtle` footer separated by a top hairline carries the Bootpack Digital horizontal logo (`56px` height mobile / `64px` desktop, `h-14 sm:h-16`), attribution copy, and copyright range, with right padding on `sm+` (`sm:pr-20`) to clear the EasyCustomerFeedback widget.

## Elevation & Depth

This system is **flat and opaque by default — zero drop shadows and zero backdrop blur**. Depth and hierarchy are established entirely through tonal surface stepping and 1px hairline borders:

- **Layer 0 (Canvas):** `--canvas` (`#f3f6f9`) recedes behind all workspace content.
- **Layer 1 (Sheets & Headers):** `--surface` (`#ffffff`) bounded by 1px `--border` (`#dce4ec`) lifts primary operational bands, forms, and cards off the canvas.
- **Layer 2 (Sub-surfaces & Solid Sticky Bars):** `--surface-subtle` (`#f8fafc`) differentiates nested PR rows, tab strips, and solid opaque sticky toolbars separated by a crisp 1px bottom hairline.
- **Layer 3 (Modal Scrim):** Mobile navigation drawer overlays the workspace with a flat `rgba(0, 0, 0, 0.5)` scrim.

### Named Rules
**The Zero-Shadow Sheet Rule.** Never add `box-shadow` or `backdrop-filter` blur to cards, buttons, inputs, sticky bars, or bands. When an element needs more separation from the canvas, step its border from `--border` (`#dce4ec`) to `--border-strong` (`#c3d0dc`) or shift its fill between `--surface-subtle` and `--surface`.

## Shapes

Controlled, utilitarian rounding that scales proportionally with container size:

- **Micro tags & inline code (`4px` / `sm`):** GitHub PR labels, commit SHA pills, repo slug chips, inline `<code>` spans.
- **Compact controls (`6px` / `md`):** Rail navigation items, brand icon tile, segmented date-preset buttons, `Private`/`Archived` badges, and compact disclosure toggles.
- **Interactive controls (`8px` / `lg`):** Primary and secondary buttons, filter pills, text/datetime inputs, select dropdowns, and the activity summary ledger bar.
- **Elevated sheets (`12px` / `xl`):** Repository bands, dashboard list containers, `DashboardForm`, `TokenSetter`, AI summary panel, and alert banners.
- **Pills & indicators (`9999px` / `full`):** Collaborator avatar chips, open PR count pills, PR/issue state badges, connection status dots, and user avatars.

## Components

Every component is crisp, tactile, and restrained — relying on 1px borders, 150ms color transitions, and clear hover/focus feedback rather than heavy chrome.

### Buttons
- **Shape:** Gently rounded corners (`8px` radius).
- **Primary:** Solid Bootpack Cerulean (`--accent`, `#005d8f`) with crisp white semibold text (`14px` standard / `12px` compact toolbar), `8px 16px` padding. Hover shifts to `--accent-hover` (`#004970`); disabled drops to `50%`–`60%` opacity.
- **Secondary:** Crisp white (`--surface`) with 1px `--border-strong` border and `--ink` semibold text, `8px 14px` padding. Hover shifts to `--surface-hover` (`#eef3f7`).
- **Destructive / Confirm:** Inline two-step confirmation bar inside a crimson-tinted container (`#fef2f2` bg, `#fecaca` border) with a solid `#b91c1c` `Confirm` button and white `Cancel` button — avoiding modal dialog interruptions.
- **Focus:** Global `2px solid var(--accent)` outline with `2px` offset on `:focus-visible`.

### Chips & Pills
- **Filter Pills:** `8px` radius, `1px` border, `12px` semibold text with a `14px` leading icon. Inactive uses `--surface` + `--border-strong` + `--ink-secondary`; active (`aria-pressed="true"`) shifts to `--accent-soft` fill, `--accent` border, and `--accent-ink` text.
- **State Badges:** Full pill (`9999px`), `11px` semibold capitalized label with 1px semantic border (`open` emerald, `merged` violet, `closed` crimson).
- **Collaborator Chips:** Full pill (`9999px`) on `--surface-subtle` with 1px `--border`, `16px` circular avatar, and `12px` username; shifts to `--canvas` and `--border-strong` on hover.

### Cards / Ledger Bands (Signature Component)
- **Corner Style:** `12px` radius (`rounded-xl`), `overflow-hidden`.
- **Background & Border:** Crisp white (`--surface`) with 1px `--border` (`#dce4ec`), zero shadow.
- **Anatomy:** Top band (`16px 20px` padding) holds repository identity on the left and right-aligned `JetBrains Mono` metrics (`open PRs` toggle pill in `--accent-soft` hovering to `--accent-soft-hover`, collaborator count, relative timestamp) on the right, followed by collaborator pills. When pull requests or activity items are expanded, they render directly inside the same sheet separated by a 1px `--border` top rule on a `--surface-subtle` tint — never as nested cards.

### Inputs & Controls
- **Text & Datetime Inputs:** Crisp white (`--surface`), 1px `--border-strong` border, `8px` radius, `8px 12px` padding (with `36px` left padding when paired with a `16px` leading icon). Focus transitions border color to `--accent`.
- **Quick Range Segmented Control:** Grouped inline container (`8px` radius, 1px `--border-strong`, `2px` internal padding) housing monospace `24h`, `7d`, `14d`, `30d` buttons (`6px` radius). Active segment fills with `--accent` and white text.

### Navigation
- **Desktop Rail:** `248px` deep maritime slate sidebar (`--rail-bg`). Brand lockup uses a bordered `--rail-surface` icon tile (`LuGitBranch`). Primary links (`Repositories`, `Dashboards`) use `14px` medium text (`8px 10px` padding, `6px` radius). Active route fills with `--rail-surface`, white text, and a `6px` `--accent-rail` (`#38a3d6`) indicator dot.
- **Saved Dashboards List:** Separated by a 1px `--rail-border` rule; lists up to 8 dashboards with truncated names and right-aligned monospace repo counts.
- **Connection Footer:** Compact status dot (emerald when connected, `--rail-muted` when disconnected), auth method label (`GitHub OAuth` or `Access Token`), and icon buttons to toggle the inline connection settings card or sign out.

## Do's and Don'ts

### Do:
- **Do** separate workspace surfaces with `--canvas` (`#f3f6f9`), `--surface` (`#ffffff`), and 1px `--border` (`#dce4ec`) hairlines instead of drop shadows.
- **Do** keep sticky filter and activity toolbars solid and opaque (`--surface-subtle`, `#f8fafc`) without backdrop blur.
- **Do** use `JetBrains Mono` with `tabular-nums` for every repository count, PR number, commit SHA, and timestamp.
- **Do** keep pull requests, commits, and issues inside hairline-divided sections of their parent repository band rather than nesting cards inside cards.
- **Do** reserve `--accent` (`#005d8f`) and `--accent-rail` (`#38a3d6`) strictly for primary actions, active filters/presets, active route markers, and focus outlines.
- **Do** auto-load repositories and initial dashboard activity on sign-in, keeping connection/token management tucked inside the rail footer once authenticated.

### Don't:
- **Don't** add drop shadows (`box-shadow`) or `backdrop-filter` blur to bands, cards, sticky bars, inputs, or buttons.
- **Don't** nest bordered cards inside repository or activity bands; use 1px hairline dividers (`divide-y`) and `--surface-subtle` tinting.
- **Don't** use Bootpack Blue for generic decorative fills or status badges (use emerald for open, violet for merged, crimson for closed/error).
- **Don't** remove the Bootpack Digital footer attribution (`h-14 sm:h-16` logo) or EasyCustomerFeedback embed widget.
