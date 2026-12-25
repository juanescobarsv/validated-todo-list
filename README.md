# Validated Todo List

[![CI](https://github.com/juanescobarsv/validated-todo-list/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/juanescobarsv/validated-todo-list/actions/workflows/ci.yml)

> Public repository. Live demo: https://react-todo-list-challenge-ashy.vercel.app (public). The GIF and screenshots below, captured from the production build, show the same flow.

![Demo: submitting the empty form shows inline validation errors, then two tasks are added, searched by assignee, and the delete confirmation dialog is opened and cancelled](docs/demo.gif)

> **Portfolio:** this is one of ten projects. Case studies, architecture diagrams and proof for all of them: https://juanescobar.vercel.app

Static fallback: [docs/screenshots/task-list.png](docs/screenshots/task-list.png)

## At a glance

- **What it is:** A client-side to-do list where every new task is validated by a schema before it is saved.
- **Problem it solves:** Shows how to keep form validation rules in one declarative schema, with clear inline errors, instead of scattered conditionals.
- **Key capabilities:** schema-validated task form, pending and completed views, search by name or assignee, delete confirmation dialog, persistence in the browser.
- **Tech stack:** React 19, TypeScript (strict), Vite 6, React Hook Form 7, Zod 4, plain CSS, Vitest 5, Testing Library, Playwright, ESLint, Prettier, npm.
- **Results (measured, 2026-12-25):** 54 unit and component tests passing; 100% statement/line/function and 96.15% branch coverage; 12 Playwright end-to-end tests on the production build; production bundle 364 kB JS (113 kB gzip). Reproduce with `npm run test:coverage`, `npm run test:e2e` and `npm run build`.
- **Status and version:** 1.0.0, 2026-12-02.
- **CI:** GitHub Actions runs format, lint, types, coverage, build and e2e on every push to `main` and every pull request.
- **Data:** Local only. Tasks live in the browser's `localStorage`; nothing is sent anywhere.
- **Where to look:** [Decisions](docs/decisions.md) · [Build log](docs/build-log.md)

## Contents

[Why this exists](#why-this-exists) · [Features](#features) · [Screenshots](#screenshots) · [Architecture](#architecture) · [Key decisions](#key-decisions-why-x-over-y) · [Tech stack](#tech-stack) · [Quality](#quality) · [Built with agents](#built-with-agents) · [Run locally](#run-locally-in-under-5-minutes) · [Trade-offs](#trade-offs-and-what-i-would-do-next) · [Author](#author)

## Why this exists

A small task manager is a good place to practise form handling: five fields with different rules (length, enum, integer range, name characters, future date) validated consistently and reported next to the field that failed.

## Features

- Add tasks with name (5-30 characters), priority (Urgent, High, Normal, Low), story points (whole number 1-20), assignee (letters in any script, spaces, hyphens, apostrophes and periods) and a due date that is today or later.
- Task name and assignee are trimmed, so whitespace alone is rejected.
- Inline error messages linked to their fields for assistive technology.
- Separate pending and completed views with a toggle.
- Search by task name or assignee, case-insensitive.
- Confirmation dialog before deleting; Tab stays inside it, Escape cancels and focus returns to where it was.
- Tasks survive page reloads (stored in `localStorage`) and stay in step between open tabs.
- Stored tasks are checked against a schema. Unreadable ones are not shown, but they stay in storage and the page says so.
- If the browser blocks storage or it is full, the page keeps working and says that the latest changes are not saved.

## Screenshots

![The Validated Todo List page with the empty Add New Task form above a Task List: Pending section holding two tasks, Write the report (Urgent) and Deploy the service (Normal)](docs/screenshots/task-list.png)

![The Add New Task form after submitting it empty, with a red inline error under each of the task name, priority, story points and assignee fields](docs/screenshots/validation-errors.png)

Regenerate the GIF and screenshots with `npm run demo:gif` (builds the app, serves it, blocks all non-local requests, fixes the clock to 2030-01-15, uses a pinned `gifenc` and `pngjs`).

## Architecture

```mermaid
flowchart LR
  Form[TaskForm: React Hook Form] -->|values| Schema[Zod tasksSchema]
  Schema -->|valid Task| App[App state]
  Schema -->|errors| Form
  App -->|apply each change to the stored list| LS[(localStorage)]
  LS -->|read on load and on changes in other tabs| Stored[Zod storedTaskSchema]
  Stored -->|valid tasks| App
  App --> List[TaskList / TaskItem]
  List -->|delete| Modal[DeleteModal]
  Modal -->|confirm| App
```

`useStoredTasks` holds the list and its storage, `App` the rest of the state; there is no backend. See [docs/decisions.md](docs/decisions.md).

## Key decisions: why X over Y

- **Zod schema with React Hook Form's resolver instead of hand-written checks:** one declarative source of truth for the rules and their messages.
- **Local date-string comparison instead of `Date` parsing for the due date:** `new Date("YYYY-MM-DD")` is UTC and rejected today in timezones behind UTC ([ADR-004](docs/decisions.md)).
- **Keep the original design instead of restyling:** it follows an external brief ([ADR-001](docs/decisions.md)).
- **Keep npm instead of switching package manager:** no benefit for a repo this size ([ADR-002](docs/decisions.md)).

## Tech stack

- **App:** React 19, TypeScript strict, Vite 6, React Hook Form, Zod, `@hookform/resolvers`, plain CSS files per component.
- **Quality:** Vitest, Testing Library, Playwright, ESLint, Prettier, GitHub Actions workflow (`.github/workflows/ci.yml`).

## Quality

| Metric                | Value (from real runs, 2026-12-25)                                                                                                        |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Tests / coverage      | 54 tests; 100% statements, lines and functions; 96.15% branches (80% floor enforced)                                                      |
| End-to-end            | 12 Playwright tests against the production build: 2 task flows, 3 storage tests, 2 axe checks, 3 focus tests and 2 long-name layout tests |
| Lint / types / format | ESLint, `tsc -b` strict and Prettier clean                                                                                                |
| Timezones             | Test suite passes under UTC, Pacific/Auckland and America/Los_Angeles                                                                     |
| Accessibility         | axe-core finds no violation in the list, form errors, dialog and completed view at 1440 and 390 px (part of the e2e run)                  |

## Built with agents

Polish work was done by an automated coding agent in four small pull requests (tests and CI, types and accessibility, docs, demo assets), each reviewed by a separate reviewer agent before merge: the tests PR went through 2 review rounds, the hygiene PR through 2. Details in [docs/build-log.md](docs/build-log.md).

## Run locally in under 5 minutes

Requires Node 22 and npm.

```bash
git clone https://github.com/juanescobarsv/validated-todo-list.git
cd validated-todo-list
docker compose up --build   # production build on http://localhost:8080, no Node or secrets needed
```

Or run the dev server:

```bash
npm ci
npm run dev        # http://localhost:5173
```

Checks:

```bash
npm run typecheck && npm run lint && npm run test:coverage && npm run build
npx playwright install chromium && npm run test:e2e
npm run demo:gif   # regenerate docs/demo.gif and docs/screenshots
```

## Trade-offs and what I would do next

- No backend: data lives in one browser and ids come from `Date.now()`, so two tasks created in the same millisecond would collide.
- Task cards are plain list items; only their delete button and completed checkbox are interactive.
- No manual screen-reader audit has been done.
- Major dependency upgrades (Vite, React tooling) are left for a separate reviewed change.

## Pull request history

The written trail of every merged pull request is in [docs/pr-history.md](docs/pr-history.md).

## Author

**Juan Escobar**

- Portfolio: https://juanescobar.vercel.app
- GitHub: https://github.com/juanescobarSV
- LinkedIn: https://www.linkedin.com/in/juanescobarsv/
- Other projects (all public):
  - https://github.com/juanescobarsv/agent-orchestrator
  - https://github.com/juanescobarsv/pr-review-copilot
  - https://github.com/juanescobarsv/churn-radar
  - https://github.com/juanescobarsv/field-copilot-mobile
  - https://github.com/juanescobarsv/mcp-gateway
  - https://github.com/juanescobarsv/teamboard-saas
  - https://github.com/juanescobarsv/storefront-fake-checkout
  - https://github.com/juanescobarsv/rick-and-morty-registry
  - https://github.com/juanescobarsv/kanban-graphql-board
