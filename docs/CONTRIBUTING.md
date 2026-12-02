# Contributing to CareerConnect

This is the team's working agreement. It defines how we branch, review, and merge
work so every pull request follows the same rules. All contributors are expected
to follow it. (Issue #23)

## Team and roles

| Member  | GitHub                  | Role                 |
| ------- | ----------------------- | -------------------- |
| Bryce   | @bryceorchard           | Scrum lead / process |
| Gene    | @GeneFeng1              | Documentation        |
| Zohair  | @ZA-Error               | Requirements         |
| Mahmoud | @MahmoudAbdalla28       | Backend              |
| Gabriel | @gabibdods              | Frontend / UI        |
| Luca    | @lucamancini2005-design | Integration & QA     |

## Workflow

We use a feature-branch workflow with `main` as the single integration branch.

1. `main` is always protected and always deployable/testable. Never commit directly to `main`.
2. Pick up (or open) a GitHub Issue and assign yourself. Work is tracked on the
   **Sprint 1** project board (Backlog → To Do → In Progress → Review → Done).
3. Create a feature branch off the latest `main`.
4. Commit small, focused changes with clear messages.
5. Open a Pull Request into `main` early (draft PR is fine) and link the issue.
6. Get the required review(s), pass CI, then squash-and-merge.
7. Delete the branch after merge and move the issue card to **Done**.

## Branching strategy

- Branch off the latest `main`: `git switch main && git pull && git switch -c <branch>`.
- **Naming:** `<type>/<short-description>` (kebab-case), optionally suffixed with the issue number.
  - `feature/` – new functionality (`feature/resume-upload-ui`, `feature/38-profile-api`)
  - `fix/` – bug fixes (`fix/login-401-handling`)
  - `docs/` – documentation (`docs/team-process`)
  - `chore/` – tooling, config, CI (`chore/ci-node-pin`)
  - `test/` – tests only (`test/auth-flow-coverage`)
- One branch per issue where practical. Keep branches short-lived; rebase or merge
  `main` in frequently to avoid large conflicts.
- Never force-push a shared branch that others are working on.

## Pull request process

- Every change reaches `main` through a PR — no direct pushes.
- Fill in the PR template (`.github/PULL_REQUEST_TEMPLATE.md`) completely, including
  the linked issue (`Closes #NN`) and the Definition of Done checklist.
- **Required reviews:** at least **one** approving review from someone other than the
  author before merge. For changes that cross areas (e.g. backend + frontend), request
  a reviewer from each affected area.
- **CI must be green.** The GitHub Actions `CI` workflow must pass before merge: the
  `backend` job (`npm ci`, tests with coverage in `backend/`) and the `frontend` job
  (`npm ci`, tests with coverage and a build in `frontend/`), both on the Node version in
  the root `.nvmrc`.
- Resolve all review conversations before merging.
- **Merge method:** squash and merge, so `main` keeps a clean, linear history. The
  squash commit message should summarize the change and reference the issue.
- The **author** merges once approved and green (or asks the reviewer to). Delete the
  branch on merge.

## Code review process

- Review within ~24h of being requested so work doesn't stall near sprint end.
- Every PR is reviewed by at least one member who isn't its author, through GitHub's review
  feature (#211). Default reviewers by area:

  | Area | Reviewer |
  | --- | --- |
  | Backend (`backend/`) | Mahmoud or Bryce |
  | Frontend (`frontend/`) | Gabriel or Gene |
  | AI feature (`backend/src/ai/`, `docs/ai/`) | Bryce |
  | CI, tests, tooling (`.github/`, acceptance tests) | Luca |
  | Docs and process (`docs/`) | Gene or Bryce |

  If the default reviewer is the author, pick the other one or anyone outside the area. A PR
  that touches two areas gets a reviewer from each.
- The reviewer works through the **Reviewer checklist** in the PR template, which covers six
  areas: correctness, maintainability, security, performance, testing and documentation.
- Leave written comments on the diff, not only an approval: specific, actionable, and tied to a
  line where possible. Use "Request changes" for blockers and "Approve" (optionally with nits)
  otherwise. Mark nits as `nit:` so the author knows they're optional.
- Authors respond to every comment — fix it or explain why not — and resolve the conversation.
  Don't merge over an unresolved "Request changes" or an open conversation.
- Be kind and direct; review the code, not the person.

## Definition of Ready (DoR)

An issue is **ready** to be pulled into a sprint when:

- [ ] It has a clear title and description (user story format for stories: *As a … I want … so that …*).
- [ ] Acceptance criteria are written and testable.
- [ ] It is broken into tasks where useful.
- [ ] It is labelled (type, area, priority) and has a sprint/milestone.
- [ ] It has an owner (or is explicitly ready for anyone to pick up).
- [ ] Dependencies are known and not blocking (or are called out).
- [ ] It is small enough to finish within the sprint (split it otherwise).

## Definition of Done (DoD)

An issue/PR is **done** when:

- [ ] Acceptance criteria are all met.
- [ ] Code is merged into `main` via a reviewed PR.
- [ ] At least one approving review, all conversations resolved.
- [ ] CI is green (build + tests + lint pass).
- [ ] `npm run lint` passes in `backend/` and `frontend/`.
- [ ] Tests exist for new behaviour where applicable.
- [ ] Documentation updated (README / docs / code comments) where relevant.
- [ ] Any AI assistance used is logged in `docs/sprint-N/ai-log/<Name>/` per the AI Usage Log format.
- [ ] The issue is closed and its board card moved to **Done**.

## Coding standards

These describe how the code on `main` is already written, so new code reads the same way.
ESLint enforces what it can (#207): run `npm run lint` in `backend/` and in `frontend/` before
pushing. CI runs the same command in both jobs and fails on any error.

### Linting

- Backend: `backend/eslint.config.js` (ESLint recommended rules, Node globals, `eqeqeq`,
  `prefer-const`, `no-var`, `no-throw-literal`; `console.log` only in CLI scripts).
- Frontend: `frontend/eslint.config.js` (`angular-eslint` with TypeScript, template and
  accessibility rules). `npm run lint` runs `ng lint`.
- Don't add `eslint-disable` to get a PR through. When a rule really doesn't apply, disable it on
  that one line and say why: `// eslint-disable-next-line <rule> -- <reason>`.
- Rules switched off or lowered for existing code are listed, with the reason, in each config.

### Naming

- Files and folders: kebab-case (`resume-feedback.js`, `posting-applicants.component.ts`).
- Variables and functions: camelCase. Module-level constants: UPPER_SNAKE_CASE
  (`MAX_RESUME_BYTES`). Classes, interfaces and Angular components: PascalCase.
- Database tables and columns: snake_case. API JSON: camelCase. Each route file maps rows to JSON
  in one `toApi()` function instead of building objects inline in every handler.
- Some older frontend fields are snake_case (`active_status`). Leave them, but use camelCase in new code.
- New Angular components use the `app-` selector prefix (`app-application-history`).

### File layout

- Backend: one router per resource in `src/routes/<resource>.js`, exported as
  `export default function <resource>Routes(db)` and mounted in `src/app.js`. Logic shared by
  routes goes in `src/<name>.js`; AI code in `src/ai/`. Schema in `db/schema.sql`, with an
  idempotent `ALTER TABLE` in `db/migrate.js` for any column added to an existing table.
- Frontend: standalone components in `src/app/`, one folder or file group per component
  (`.ts`, `.html`, `.css`, `.spec.ts`). Shared types live next to the component that owns them
  and are exported from there.
- ES modules everywhere (`import`/`export`). No CommonJS in the backend.

### Error handling

- Backend: validate input at the start of the handler and `throw new HttpError(status, message)`
  for anything the client got wrong. The error handler in `src/middleware.js` turns it into
  `{ "error": message }`; a 500 never sends the internal message to the client.
- Someone else's resource is a 404, not a 403, so the API doesn't reveal that it exists. 403 is
  for a role that can never use the route (e.g. a job seeker on a recruiter route).
- SQL is always parameterized (`?` or `@name`). Never put request values into the SQL string.
  Writes that must happen together go in `db.transaction(...)`.
- Frontend: show the API's `err.error.error` message when there is one, with a fallback, in the
  component's error signal. Never leave a failed request silent unless a comment says why.

### async/await

- Use `async`/`await`, not callbacks or `.then()` chains. Express 5 passes a rejected promise
  from a route handler to the error handler, so don't wrap handlers in try/catch just to call
  `next(err)`.
- Only catch an error where you handle it (retry, fallback, or a clearer `HttpError`).
- Frontend HTTP calls use `HttpClient` observables with `subscribe({ next, error })`.

### Comments

- Explain why, not what. A comment is for a rule, a constraint or a decision the code can't show
  (e.g. why a file is copied rather than referenced).
- Reference the issue for non-obvious decisions: `(#134)`.
- No commented-out code and no TODOs without an issue number.

### Tests

- Every feature or fix comes with its tests in the same PR, next to the code they cover:
  - Backend: `backend/test/<feature>.test.js`, using `node:test` and Supertest against an
    in-memory database (see any `usNN-acceptance.test.js`).
  - Frontend: `<component>.spec.ts` next to the component, using `HttpTestingController`.
  - Acceptance tests for a user story: `usNN-acceptance.test.js` / `usNN-acceptance.spec.ts`.
- Tests and CI never call the real AI provider: tests set `AI_PROVIDER=mock` themselves.
