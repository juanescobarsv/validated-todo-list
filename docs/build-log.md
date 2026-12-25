# Build log

## Baseline (2026-12-02, before any change)

- Stack from `package-lock.json`: React 19.1.0, react-dom 19.1.0, TypeScript 5.8.3, Vite 6.3.5, React Hook Form 7.56.4, Zod 3.25.30, @hookform/resolvers 5.0.1, ESLint 9.27.0, Prettier 3.5.3. Package manager: npm. All lockfile URLs resolve to registry.npmjs.org.
- `npm ci`: ok. `npm run build`: ok (272.8 kB JS, 82.3 kB gzip). `npm run format:check`: ok.
- `npm run lint`: **crashed** ("could not find plugin prettier"): the config enabled `prettier/prettier` without registering the plugin. Fixed in the tests-and-CI PR (#2).
- Tests: none existed.
- README claims checked against code: Vite + TypeScript, React Hook Form, Zod, localStorage persistence are all true. The README did not mention search, the completed filter, or the delete confirmation modal (all present) and gave no run instructions.
- Known bug found while writing tests: a due date of today is rejected in timezones behind UTC (`new Date("YYYY-MM-DD")` is parsed as UTC). Not covered by a test in the tests-and-CI PR (an `it.fails` test would itself depend on the machine timezone); fixed with a timezone-pinned test in the types-and-hygiene PR.

## Decisions

- ADR-001: keep the original design (it follows an external design brief); no restyle.
- ADR-002: keep npm as the package manager (the repo already uses it).
- ADR-003: Vitest 3 + jsdom + Testing Library; one Playwright e2e against the production build (`vite preview`). The app has no network layer, so the e2e aborts any non-local request to prove it.

## PR: types and hygiene (2026-12-02)

- Fixed the due-date bug: the schema now compares local `YYYY-MM-DD` strings, so today is accepted in every timezone (tests pass under UTC, Pacific/Auckland, America/Los_Angeles).
- `localStorage` load no longer crashes the app on corrupt or non-array data.
- Accessibility: invalid fields carry `aria-invalid` and `aria-describedby`; errors use `role="alert"`; the search input has an accessible name; the delete confirmation is a `role="dialog"` with `aria-modal`, focuses Cancel, closes on Escape and returns focus to the opener; the empty state is `role="status"`.
- Removed the commented-out StrictMode wrapper by enabling StrictMode (dev-only double render, no visible change).
- TypeScript was already `strict`; the app has no GraphQL or network layer, so there are no operations to type. Zod infers the form types.
- Not done: using a real button for cards, colour-contrast changes (would alter the original design, ADR-001).

## PR: docs (2026-12-02)

README rewritten (At a glance, measured results, key decisions, trade-offs, run-locally), plus LICENSE (MIT), SECURITY.md, dependabot (npm and github-actions, weekly, grouped), llms.txt, docs/decisions.md (ADR-001 to 004) and CLAUDE.md. The package name was renamed from `react-todo-list-challenge` to `validated-todo-list`.

## PR: demo GIF (2026-12-02)

`npm run demo:gif` builds the app, serves the production build with `vite preview`, drives it with Playwright (all non-local requests aborted, clock fixed to 2030-01-15) and encodes 8 frames with pinned `gifenc` 1.0.3 and `pngjs` 7.0.0. Output: docs/demo.gif (7.5 s, about 163 kB) and two screenshots. No feature was planned, so the UI is final for this run.

## PR: accessibility and SEO polish (2026-12-02)

- Lighthouse mobile on the production build, 3 runs each, measured locally on a plain static server: accessibility 95 to 100, SEO 90 to 100; performance 95, best practices 100 and LCP 2.4 s unchanged.
- One contrast failure: the Add button background `#007bff` became `#0062cc`. This supersedes the earlier "not done: colour-contrast changes" note: it is the only visible change and it is what WCAG AA needs for white text on that button.
- `index.html` gets a meta description.
- Not done: the remaining performance audits (render-blocking CSS, cache lifetime, text compression, unused JavaScript) are mostly artifacts of the plain local server or need larger changes.
- Gates, local only (GitHub Actions is billing-blocked): typecheck, lint, 31 unit tests, build, e2e.

## PR: audit fixes (2026-12-24)

- Validation: task name and assignee are trimmed, so whitespace-only values are rejected; the assignee accepts letters in any script plus spaces, hyphens, apostrophes and periods ("José Núñez" was rejected before).
- Tasks read from `localStorage` are checked one by one with `storedTaskSchema`; malformed items are dropped. An item such as `{}` crashed the app before.
- Zod 3 to 4 clears the only production advisory (GHSA-mrhx-c7xc-m3w5). It adds bundle size: 274 kB (82.7 kB gzip) became 310 kB (96 kB gzip). `@hookform/resolvers` moved to 5.9 for the Zod 4 types.
- React Hook Form stays locked at 7.56.4: with 7.94.0 the unit test that adds two tasks in a row fails on the second one. Not investigated further.
- `npm audit`: 0 in production dependencies; 13 left in dev tooling, which need major upgrades.
- One name everywhere: Validated Todo List. Internal agent protocol files removed. GitHub Actions runs again, so the notes that said otherwise are gone.

## PR: second audit pass, as a visitor (2026-12-24)

- The search ignores spaces around the text. Phone keyboards often add one after a word, and "milk " found nothing. The new test failed before the fix. Tests: 42 unit, 1 e2e.

## Dependency update (2026-12-24)

- In-range updates, TypeScript 5.9, Vitest 3 to 5 and jest-dom 6 to 8. `npm audit`: 13 advisories to 0.
- React Hook Form 7.56 to 7.94. The unit test that adds two tasks in a row failed because recent versions call the native `form.reset()`, and user-event keeps the old text of an input after that call; the same happens on a plain form without React Hook Form. The test helper now clears each input first, and a new e2e test types two tasks with real key presses in Chromium.
- Left for a separate change: Vite 8 with `@vitejs/plugin-react` 6, ESLint 10, `@hookform/resolvers` 7, `eslint-plugin-react-hooks` 7.

## PR: accessibility fixes (2026-12-24)

- The delete dialog said `aria-modal` but Tab went to the form behind it. It is now a native `<dialog>` opened with `showModal()`, which makes the page behind it inert.
- Deleting or completing a task removed the focused control and dropped focus to the page body. Focus now goes to the list heading without scrolling the page, and a `role="status"` line says what happened (also after adding a task).
- Each Delete button and Completed checkbox carries its task's name; the page has a `<main>` landmark.
- Contrast: error text and all four priority labels are darker, and completed tasks use a solid pale green instead of 70% opacity, which had also faded their text.
- New e2e tests run axe on four states at two widths and walk the dialog by keyboard. They failed before the fix. jsdom has no `showModal()`, so the unit tests use a small stand-in from `src/test/setup.ts`.
- Not tested: screen readers, Safari and Firefox.

## PR: code review fixes (2026-12-24)

- Two open tabs deleted each other's tasks, and a stored task that the schema rejects was erased on page load. Both came from saving the whole list on load and after every change. See ADR-005.
- With storage blocked the page was blank, and with storage full adding a task blanked it. Both now show a message and keep working.
- The stored priority is any text, so renaming a priority in the form does not hide old tasks.
- Adding a task clears the search and leaves the completed view; before, the new task could be hidden.
- A year with five digits is rejected.
- Tests: 53 unit, 10 e2e. The new tests failed before the fixes. Also covered now: the `completed` class.

## PR: two small bugs (2026-12-25)

- Confirming a delete after another tab had already deleted the task announced "Task deleted: undefined" to screen readers.
- A long assignee without spaces pushed the Delete button out of its card. The text now wraps.
- Tests: 54 unit, 12 e2e. The new tests failed before the fixes.
