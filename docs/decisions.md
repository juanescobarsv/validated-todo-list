# Decisions

- **ADR-001: keep the original design.** It follows an external design brief, so the polish work does not restyle it. Rejected: adopting a new design system.
- **ADR-002: keep npm.** The repo already used npm with a lockfile; switching package managers adds churn without benefit.
- **ADR-003: Vitest + Testing Library for logic and components, one Playwright e2e on the production build.** Rejected: Jest (slower setup with Vite) and a wider e2e suite (the app has one flow).
- **ADR-004: validate dates as local `YYYY-MM-DD` strings.** Rejected: `new Date(string)` comparisons, which parse as UTC and rejected today in timezones behind UTC.
