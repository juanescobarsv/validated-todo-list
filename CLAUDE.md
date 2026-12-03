# Project rules (copied from the portfolio factory)

Follow the factory rules: TypeScript strict, Zod at boundaries, tests with every change, conventional commits, one PR per task (squash). This adopted repo keeps **npm** (ADR-002) and its original design (ADR-001).
Public repository and public demo. Never commit secrets, personal e-mail addresses or private data; the demo deployment stays read-only (PUBLIC_DEMO) where applicable. Never commit secrets; use `.env` (gitignored) and `.env.example`.
Definition of done: `npm run typecheck`, `npm run lint`, `npm run test:coverage`, `npm run build`, `npm run test:e2e`, reviewer approved, docs updated, build-log entry.

## Operating protocol (always on)

@docs/operating-protocol.md
Token efficiency: keep reports short (at most 15 lines), delegate heavy reading to subagents, test the affected scope per task and the full suite once per wave, do not re-plan on resume (rebuild state from the branch ledger and docs/decision-log.tsv).

## Rules learned

- Tests must not depend on the calendar or the machine timezone: derive dates from "now" or fake the clock.
- Reviewers must show every new test can fail.
- Never bypass a red check; fix or stabilise the gate.
