# Project rules

TypeScript strict, Zod at boundaries, tests with every change, conventional commits, one PR per task (squash). This repo keeps **npm** (ADR-002) and its original design (ADR-001).
Public repository and public demo. Never commit secrets, personal e-mail addresses or private data.
Definition of done: `npm run typecheck`, `npm run lint`, `npm run test:coverage`, `npm run build`, `npm run test:e2e`, reviewer approved, docs updated, build-log entry.

## Rules learned

- Tests must not depend on the calendar or the machine timezone: derive dates from "now" or fake the clock.
- Reviewers must show every new test can fail.
- Never bypass a red check; fix or stabilise the gate.
