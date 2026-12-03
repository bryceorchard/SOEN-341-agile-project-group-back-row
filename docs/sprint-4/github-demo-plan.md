# Sprint 4 GitHub demo plan

For the second half of the final presentation (2026-12-03): about 10 minutes on how the project is
run on GitHub. The feature demo is the first half; see [`demo-script.md`](demo-script.md).

Everyone is present with their camera on. One person shares their screen and drives; each section's
presenter talks over it. Presenters below are suggestions by role; confirm them before the call.

Repo: https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row
(`$REPO` below). Board: https://github.com/users/bryceorchard/projects/9

## Tabs to open before the call

Open these in one browser window, in this order, signed in to GitHub:

1. `$REPO` (code tab, README visible)
2. `$REPO/blob/main/docs/README.md` (docs layout)
3. `$REPO/blob/main/docs/CONTRIBUTING.md` (workflow, DoR/DoD, review, coding standards)
4. `$REPO/settings/branches` (branch protection on `main`; only the owner can open it)
5. `$REPO/pulls?q=is%3Apr+is%3Aclosed` (closed PRs)
6. `$REPO/pull/249` (review with inline comments, changes requested, then approved)
7. `$REPO/commits/main` (history: one squash commit per PR, issue numbers in titles)
8. `$REPO/issues?q=is%3Aissue+%22US-%22+in%3Atitle` (user stories)
9. `$REPO/issues/199` (US-23: story, acceptance criteria, sub-issues)
10. `$REPO/milestones?state=all`
11. Board: the **Board**, **Prioritized backlog** and **Timeline** views
12. `$REPO/blob/main/docs/sprint-4/plan.md` (ranked work plan)
13. `$REPO/tree/main/backend/test` and `$REPO/tree/main/frontend/src/app` (tests, `us*-acceptance` files)
14. `$REPO/issues/213` (acceptance tests issue for US-23)
15. `$REPO/actions` (CI runs) and the latest run on `main`
16. `$REPO/blob/main/.github/workflows/ci.yml`
17. SonarQube Cloud project page and `$REPO/blob/main/docs/quality/static-analysis.md`
18. `$REPO/tree/main/docs/sprint-4` (minutes, contributions, AI logs)

Also have a terminal open in a fresh clone of `main` in case someone asks to see tests run
(`cd backend && npm test`, `cd frontend && npm test -- --watch=false`). Do not run them live unless
asked: the backend suite takes about a minute.

## Run order (10 min)

| # | Section | Time | Presenter | Tabs |
|---|---|---|---|---|
| 1 | Repository organization | 1:00 | Gene | 1, 2 |
| 2 | Workflow and collaboration | 1:30 | Bryce | 3, 4 |
| 3 | Pull requests, commits, version control | 1:30 | Bryce / Mahmoud | 5, 6, 7 |
| 4 | User stories | 1:00 | Zohair | 8, 9 |
| 5 | Milestones, sprints, task management | 1:30 | Bryce | 10, 11, 12 |
| 6 | Testing | 1:30 | Luca | 13, 14 |
| 7 | CI/CD pipeline and static analysis | 1:30 | Luca | 15, 16, 17 |
| 8 | Documentation and wrap-up | 0:30 | Gene | 18 |

Gabriel is not assigned a GitHub section above. Give him one (for example the frontend tests in
section 6) or make sure he presents a feature in the first half.

### 1. Repository organization (Gene)

- Top level: `backend/` (Express API, SQLite), `frontend/` (Angular), `docs/`, `.github/`
  (CI workflow and PR template). README: setup, configuration, features, file structure.
- `docs/README.md`: one folder per sprint (`plan.md`, `minutes/`, `contributions/`, `ai-log/<Name>/`),
  plus `ai/` (AI feature design and evaluation), `quality/` (static analysis), `user-stories/`
  (AI- and team-generated kept separate), `templates/`.
- The reorganization was proposed in #166 and done in #206 (one Node version, flattened `frontend/`).

### 2. Workflow and collaboration (Bryce)

- `CONTRIBUTING.md`: issue → branch `<type>/<short-description>` → PR with the template → review → squash
  merge. Definition of Ready and Definition of Done, review checklist (#211), coding standards
  enforced by ESLint in CI (#207).
- Branch protection on `main`: no direct pushes, one approving review, `backend` and `frontend` checks
  must pass on an up-to-date branch.

### 3. Pull requests, commits, version control (Bryce, Mahmoud)

- 125 PRs, all merged or closed. Every change reaches `main` through a PR; 270 commits on `main`.
- #249 (Mahmoud, US-04 save/favourite API): Bryce's review with inline comments, the fix, then
  approval. #254 (Zohair): approved by two reviewers.
- Commit history on `main`: one squash commit per PR, titled with the issue and PR number, so every
  line of code traces back to an issue.

### 4. User stories (Zohair)

- 23 stories, `US-01` to `US-23`, with labels for area, priority and `ai-feature`. AI-generated and
  team-generated sources are kept separate (`docs/user-stories/`).
- #199 (US-23 Blind Resume Mode, the non-AI unique feature): story, acceptance criteria, and
  sub-issues for requirements, backend, frontend and tests (#200, #202, #203, #213).
- Backlog: US-12 to US-19 stay open for later; US-04 has its API but no UI yet.

### 5. Milestones, sprints, task management (Bryce)

- Milestones `Sprint 1` to `Sprint 4`, each with a `sprint-N` label; closed counts 13, 44, 28 and the
  Sprint 4 number shown on the page.
- Board views: **Board** (status), **Prioritized backlog** (P0–P3), **Timeline** (Start/Target dates per
  item, milestone marker).
- `docs/sprint-4/plan.md`: sprint goal, priorities tied to the grading criteria, ranked work plan with
  owner and dates, team capacity.

### 6. Testing (Luca)

- Backend: 247 tests (`node:test`), frontend: 206 tests in 37 files (Vitest). Both pass on `main`.
- Acceptance tests are automated per story: `backend/test/us*-acceptance.test.js` and
  `frontend/src/app/us*-acceptance.spec.ts`, each linked to an `Acceptance tests: US-NN` issue (#213 for
  US-23, #147 for US-10, #144 for US-21).
- AI features are tested against a mock provider; the US-10 evaluation set (#141, #205) uses real
  replies saved under `docs/ai/eval-runs/`.

### 7. CI/CD pipeline and static analysis (Luca)

- `ci.yml` runs on every PR to `main` and every push to `main`: `backend` (install, tests with
  coverage, lint), `frontend` (install, tests with coverage, lint, build), then `sonar` (SonarQube Cloud
  scan with both coverage reports). CI never calls a real AI provider.
- Open the latest run on `main`: all three jobs green.
- Static analysis report: findings by severity, which were fixed (linked PRs, e.g. #233, #234) and which
  were accepted with a reason.
- CD: there is no deployment target; the app runs locally from the README. Say so if asked.

### 8. Documentation and wrap-up (Gene)

- `docs/sprint-4/`: plan, minutes, contribution logs, AI usage logs per member, demo script.
- One line to close: every requirement went issue → branch → reviewed PR → green CI → `main`.

## If time is short

Cut in this order: section 8, the Timeline view in section 5, the docs index in section 1.
Keep sections 3, 6 and 7: they are the ones the checklist names most directly.
