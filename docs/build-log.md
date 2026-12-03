# Build log

## Baseline (2026-12-02, before any change)

- Stack from `package-lock.json`: React 19.1.0, react-dom 19.1.0, TypeScript 5.8.3, Vite 6.3.5, React Hook Form 7.56.4, Zod 3.25.30, @hookform/resolvers 5.0.1, ESLint 9.27.0, Prettier 3.5.3. Package manager: npm. All lockfile URLs resolve to registry.npmjs.org.
- `npm ci`: ok. `npm run build`: ok (272.8 kB JS, 82.3 kB gzip). `npm run format:check`: ok.
- `npm run lint`: **crashed** ("could not find plugin prettier"): the config enabled `prettier/prettier` without registering the plugin. Fixed in the tests-and-CI PR (#2).
- Tests: none existed.
- README claims checked against code: Vite + TypeScript, React Hook Form, Zod, localStorage persistence are all true. The README did not mention search, the completed filter, or the delete confirmation modal (all present) and gave no run instructions.
- Known bug found while writing tests: a due date of today is rejected in timezones behind UTC (`new Date("YYYY-MM-DD")` is parsed as UTC). Not covered by a test in the tests-and-CI PR (an `it.fails` test would itself depend on the machine timezone); fixed with a timezone-pinned test in the types-and-hygiene PR.
- The registry entry for this slug listed Apollo Client, GraphQL and a live demo URL; none of these exist in this repo (copied from another project). Corrected in the registry.

## Decisions

- ADR-001: keep the original design (it follows an external design brief); no restyle.
- ADR-002: keep npm as the package manager (the repo already uses it).
- ADR-003: Vitest 3 + jsdom + Testing Library; one Playwright e2e against the production build (`vite preview`). The app has no network layer, so the e2e aborts any non-local request to prove it.

## Branch ledger

| Branch               | PR      | Status      |
| -------------------- | ------- | ----------- |
| polish/tests-ci      | #2      | merged      |
| polish/types-hygiene | #3      | merged      |
| polish/docs          | pending | in progress |

## PR: types and hygiene (2026-12-02)

- Fixed the due-date bug: the schema now compares local `YYYY-MM-DD` strings, so today is accepted in every timezone (tests pass under UTC, Pacific/Auckland, America/Los_Angeles).
- `localStorage` load no longer crashes the app on corrupt or non-array data.
- Accessibility: invalid fields carry `aria-invalid` and `aria-describedby`; errors use `role="alert"`; the search input has an accessible name; the delete confirmation is a `role="dialog"` with `aria-modal`, focuses Cancel, closes on Escape and returns focus to the opener; the empty state is `role="status"`.
- Removed the commented-out StrictMode wrapper by enabling StrictMode (dev-only double render, no visible change).
- TypeScript was already `strict`; the app has no GraphQL or network layer, so there are no operations to type. Zod infers the form types.
- Not done: using a real button for cards, colour-contrast changes (would alter the original design, ADR-001).

## PR: docs (2026-12-02)

README rewritten to the factory template (At a glance, measured results, key decisions, trade-offs, run-locally), plus LICENSE (MIT), SECURITY.md, dependabot (npm and github-actions, weekly, grouped), llms.txt, docs/decisions.md (ADR-001 to 004), CLAUDE.md, docs/operating-protocol.md and an empty docs/decision-log.tsv. The registry has no `live_url` for this repo, so no homepage is set in package.json. The package name was renamed from `react-todo-list-challenge` to `validated-todo-list`. The "Poteto-mode" section named in the scope does not exist in the factory CLAUDE.md; the operating protocol file was copied instead.

## PR: demo GIF (2026-12-02)

`npm run demo:gif` builds the app, serves the production build with `vite preview`, drives it with Playwright (all non-local requests aborted, clock fixed to 2030-01-15) and encodes 8 frames with pinned `gifenc` 1.0.3 and `pngjs` 7.0.0. Output: docs/demo.gif (7.5 s, about 163 kB) and two screenshots. No feature was planned, so the UI is final for this run.

## PR: accessibility and SEO polish (2026-12-02)

- Lighthouse mobile on the production build, 3 runs each, measured locally on a plain static server: accessibility 95 to 100, SEO 90 to 100; performance 95, best practices 100 and LCP 2.4 s unchanged.
- One contrast failure: the Add button background `#007bff` became `#0062cc`. This supersedes the earlier "not done: colour-contrast changes" note: it is the only visible change and it is what WCAG AA needs for white text on that button.
- `index.html` gets a meta description.
- Not done: the remaining performance audits (render-blocking CSS, cache lifetime, text compression, unused JavaScript) are mostly artifacts of the plain local server or need larger changes.
- Gates, local only (GitHub Actions is billing-blocked): typecheck, lint, 31 unit tests, build, e2e.
