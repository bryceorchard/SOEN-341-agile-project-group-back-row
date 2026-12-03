# Contribution Log — Sprint 4 — Luca Mancini (@lucamancini2005-design)

## Task Summary

Integration & QA for Sprint 4:

- Added static analysis (SonarQube Cloud) to the CI pipeline and set up the analysis report (#208).
- Automated the Sprint 4 acceptance tests for US-21 (#144) and US-10 (#147), and reviewed the US-23 acceptance-test draft (#213).
- Checked that every Sprint 4 feature has unit tests running in CI (#214), and ran the regression of the Sprint 1–3 acceptance tests on `main` after the repository move (#215).

All acceptance-test files are new, and each test is named after its AT so it can be cited in the issue. CI never needs a real AI key.

| Task Done | Issue # | Hrs Spent | Date Started | Task Jump |
| --------- | --------- | --------- | ------------ | --------- |
| Static analysis in CI | #208 | 3.00 | 2026-11-26 | [Jump to Task](#task-1---static-analysis-in-ci) |
| US-21 acceptance tests | #144 | 1.50 | 2026-11-30 | [Jump to Task](#task-2---us-21-acceptance-tests) |
| US-10 acceptance tests | #147 | 1.50 | 2026-11-30 | [Jump to Task](#task-3---us-10-acceptance-tests) |
| US-23 acceptance-test review | #213 | 0.75 | 2026-11-30 | [Jump to Task](#task-4---us-23-acceptance-test-review) |
| Unit tests and CI check | #214 | 2.00 | 2026-11-30 | [Jump to Task](#task-5---unit-tests-and-ci-check) |
| AT verification and regression | #215 | 2.00 | 2026-12-03 | [Jump to Task](#task-6---at-verification-and-regression) |
| Sprint 4 AI logs | #217 | 0.75 | 2026-12-03 | [Jump to Task](#task-7---sprint-4-ai-logs) |

## Task #1 - Static analysis in CI
**Associated Links:** [#208](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/208), [report](../../quality/static-analysis.md), [AI log](../ai-log/Luca/2026-11-26-sonarqube-static-analysis.md)

Chose SonarQube Cloud with Bryce: it reports the handout's categories (bugs, vulnerabilities, code smells, maintainability) for both JavaScript and TypeScript, while CodeQL only covers security. Added `sonar-project.properties` and a `sonar` job in `.github/workflows/ci.yml` that scans `backend/` and the frontend with test coverage on every PR and push to `main`; the token is a repository secret. Wrote `docs/quality/static-analysis.md` (setup, first report with counts by type and severity, and a fix / won't-fix decision per finding).

## Task #2 - US-21 acceptance tests
**Associated Links:** [#144](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/144), [AI log](../ai-log/Luca/2026-11-30-us21-acceptance-tests.md)

`backend/test/us21-acceptance.test.js` (5) and `frontend/src/app/us21-acceptance.spec.ts` (6):

- AT-1: counts and percentages by status add up to the total
- AT-2: total, last 7 and 30 days, response rate, open postings, and applications per week
- AT-3: status history in date order
- AT-4: empty state linking to the job search
- AT-5: no access to another user's analytics or history

## Task #3 - US-10 acceptance tests
**Associated Links:** [#147](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/147), [AI log](../ai-log/Luca/2026-11-30-us10-acceptance-tests.md)

`backend/test/us10-feedback-acceptance.test.js` (2) and `frontend/src/app/us10-acceptance.spec.ts` (6), next to the existing `us10-acceptance.test.js`:

- AT-1: structured feedback (summary, strengths, prioritized improvements by section, date)
- AT-2: saved feedback is shown with no new AI request
- AT-3: clear errors when the AI service is down or the resume has no text
- AT-4: no access to someone else's resume feedback
- AT-5: privacy notice before requesting feedback

All use the mock AI provider.

## Task #4 - US-23 acceptance-test review
**Associated Links:** [#213](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/213), [#199](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/199), [AI log](../ai-log/Luca/2026-11-30-us23-at-review.md)

Reviewed Bryce's draft ATs for Blind Resume Mode. Pointed out:

- the missing access-control AT
- other places that leak identity: notifications, resume filenames, the candidate review panel
- unclear edge cases: Rejected without an interview, moving back from Interview
- expected results that needed to be exact

These cases are now covered in `us23-acceptance.test.js`.

## Task #5 - Unit tests and CI check
**Associated Links:** [#214](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/214), [AI log](../ai-log/Luca/2026-11-30-qa-unit-tests-ci.md)

Listed the unit tests for each Sprint 4 feature (US-10, US-21, US-23, US-11 job matching, saved jobs) in #214.

On `main`:

- Coverage is 99% of lines on the backend and 97% on the frontend.
- Lint and SonarQube run next to the tests in CI.
- Every AI test uses the mock or an injected fake provider.
- Ran both suites repeatedly: no flaky tests.

## Task #6 - AT verification and regression
**Associated Links:** [#215](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/215), [#144](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/144), [#147](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/147), [#213](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/213)

After the repository move (#206), ran the full suites on `main`:

- backend 247/247 and frontend 206/206
- lint clean and the production build passes
- every Sprint 1–3 acceptance-test file passes on its own

Cited the automated test for each AT in #144, #147 and #213. Walked through Features 1–5 by hand on `main` using the demo script.

## Task #7 - Sprint 4 AI logs
**Associated Links:** [#217](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/217), [`docs/sprint-4/ai-log/Luca/`](../ai-log/Luca/)

Logged my Sprint 4 AI use (Markdown and PDF): static analysis, the US-21 and US-10 acceptance tests, the US-23 review, and the unit-test/CI check.
