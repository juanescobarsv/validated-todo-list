# Pull request history

This repository was rebuilt from a cleaned copy of its Git history. The original pull request pages live in a private archive, so this file keeps the written trail: one entry per merged pull request, in order, with the stated reason for the change.

Merged pull requests: 7. Dependabot updates are left out.

## #2 test: Vitest, Testing Library, Playwright e2e and CI workflow (2026-12-02)

The repo had no tests and `npm run lint` crashed (the ESLint config enabled `prettier/prettier` without registering the plugin).

## #3 fix: timezone-safe due date, safe storage load, dialog and form accessibility (2026-12-02)

Tests from the previous PR exposed a real bug (today's date rejected in timezones behind UTC), and a corrupt `localStorage` value would crash the app on load. The form and delete dialog also lacked basic accessibility semantics.

## #4 docs: README to template, licence, security policy, dependabot, llms.txt, ADRs (2026-12-02)

The README had no run instructions, measured results or decisions, and the repo lacked licence, security policy and dependency automation.

## #6 docs: demo GIF, screenshots and npm run demo:gif (2026-12-02)

The README had no visual demo. The repo is private and nothing is hosted, so a GIF plus screenshots are the demo.

## #8 chore(infra): add docker-compose (2026-12-02)

Adds `docker-compose.yml` serving the production build (vite build, nginx), plus `.dockerignore` and a README "Run locally" entry. - No secrets or env vars. - Verified: `docker compose config`, `up -d --build`, curl on :8080 returned 200 with the app title, `down`.

## #9 docs(readme): version 1.0.0 and CI note (2026-12-02)

Why: record the v1.0.0 release and that GitHub Actions was unavailable (free-plan minutes used), so the release was gated by local checks. Verification: README-only change.

## #10 fix(a11y): raise add-button contrast and add meta description (2026-12-03)

Lighthouse mobile showed accessibility 95 (color-contrast) and SEO 90 (meta-description).
