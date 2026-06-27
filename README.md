# GitHub Status Terminal

A retro CRT-styled dashboard that checks GitHub's live system status. Built as a Tier 1 portfolio project, intentionally over-engineered slightly (React + TypeScript instead of plain JS) to demonstrate typed API integration and error-handling patterns rather than just to fetch some JSON.

## Features

- Fetches live status from GitHub's public Statuspage API (`https://www.githubstatus.com/api/v2/summary.json`), no scraping, no deprecated `request` package
- Boot-sequence loading animation instead of a generic spinner
- Status rows color-coded by severity (green/amber/red), with a pulse animation on major outages
- Explicit handling of three distinct failure modes: network failure, bad HTTP status, malformed payload
- Cancels stale in-flight requests on rapid refresh (`AbortController`), so an old response can't overwrite a newer one
- Top-level error boundary so an unexpected render bug shows a fallback screen instead of going blank
- Retry on failure without reloading the page
- Unit tests covering the fetch/error-normalization logic

## Architecture

```
src/
  api/
    types.ts          # TypeScript interfaces matching the Statuspage API response
    githubStatus.ts    # Pure fetch logic, no React dependency, fully testable in isolation
  hooks/
    useGithubStatus.ts  # Encapsulates fetch state machine (idle/booting/success/error)
  components/
    BootSequence.tsx    # Typewriter-style fake terminal boot log shown while fetching
    StatusList.tsx        # Sorts and renders components by API-defined position
    StatusItem.tsx          # Single status row, maps API status to label/color
    ErrorBanner.tsx          # Failure state with retry button
    RefreshButton.tsx        # Manual fetch trigger
  App.tsx
  index.css            # Retro CRT styling: scanlines, flicker, phosphor palette
```

The split between `api/` and everything else is deliberate: `githubStatus.ts` has zero React imports, so the fetch and error-normalization logic can be unit tested without rendering anything. The hook is the only place React state lives; components stay presentational.

## Design decisions

- **Dynamic component list over hardcoding.** GitHub's status page components change over time (they've added/removed services since this spec was written). Rendering whatever the API returns, sorted by its own `position` field, means the app doesn't silently go stale if GitHub adds a component.
- **One normalized error type.** Network failure, non-2xx response, and malformed JSON all throw a `GithubStatusError`, so the UI layer only ever handles one error shape instead of three.
- **No backend proxy.** Confirmed the Statuspage API allows browser-origin requests (public status pages are open by design), so this stays a pure frontend app with no server component.
- **Manual refresh only, not polling.** The original spec calls for a button-triggered fetch. Considered auto-polling but decided against it. A status page that auto-refreshes adds complexity (interval cleanup, tab-visibility handling) for a Tier 1 project, where the manual trigger already demonstrates the same fetch/state logic.

## Bugs encountered and fixed

**`erasableSyntaxOnly` rejects constructor parameter properties.** The Vite React+TS template now scaffolds with `erasableSyntaxOnly` enabled, which forbids TypeScript syntax that can't be stripped without an actual transform (enums with values, parameter-property shorthand like `constructor(message: string, public readonly cause?: unknown)`). The initial `GithubStatusError` class used that shorthand and failed `tsc` at build time. Fixed by declaring `cause` as a plain class field and assigning it in the constructor body instead.

**Stale-response race on rapid refresh.** If a user clicked refresh again before the first request resolved, the slower response could overwrite a newer one depending on network timing. Fixed with `AbortController`: each call to `refresh()` aborts the previous in-flight request before starting a new one, and the hook ignores results from an aborted request.

## Setup

```bash
npm install
npm run dev
```

Type-check, test, and production build:

```bash
npx tsc --noEmit
npm test
npm run build
```
