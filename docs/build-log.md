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

| Branch          | PR      | Status      |
| --------------- | ------- | ----------- |
| polish/tests-ci | pending | in progress |
