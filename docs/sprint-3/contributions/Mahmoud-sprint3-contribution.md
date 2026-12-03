# Contribution Log — Sprint 3 — Mahmoud Abdalla (@MahmoudAbdalla28)

## Task Summary

Backend for Sprint 3. Built posting archive/unarchive with per-posting application-status counts for the recruiter dashboard (#130), the notifications table and API with triggers on apply and status change (#136), and the backend half of the team's mandatory Generative-AI feature — AI resume feedback (#139), built against Bryce's prompt/schema/evaluation contract (#141) with real PDF/DOCX/DOC fixtures and a deterministic mock so CI never calls a real provider. Paired with Gabriel on the feedback UI (#140), finding and fixing a response-shape bug the PR's own test had missed. Wrote the backend acceptance tests for US-10 (#147). Logged every AI interaction of the sprint.

| Task Done | Issue # | Hrs Spent | Date Started | Task Jump |
| --------- | --------- | --------- | ------------ | --------- |
| Posting archive + dashboard summary | #130 | 2.00 | 2026-11-05 | [Jump to Task](#task-1---posting-archive--recruiter-dashboard-summary) |
| Recruiter and applicant notifications | #136 | 2.50 | 2026-11-05 | [Jump to Task](#task-2---recruiter-and-applicant-notifications) |
| AI resume feedback backend | #139 | 5.00 | 2026-11-12 | [Jump to Task](#task-3---ai-resume-feedback-backend) |
| Pair on AI resume feedback UI | #140 | 1.50 | 2026-11-18 | [Jump to Task](#task-4---pair-on-ai-resume-feedback-ui) |
| US-10 acceptance tests, AT-3 and AT-4 | #147 | 1.25 | 2026-11-19 | [Jump to Task](#task-5---us-10-acceptance-tests-at-3-and-at-4) |
| AI logs | #149 | 0.75 | 2026-11-16 | [Jump to Task](#task-6---ai-logs) |

## Task #1 - Posting archive + recruiter dashboard summary
**Associated Links:** [#130](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/130), [PR #157](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/157), [`342523e`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/342523e)

Let a recruiter archive and unarchive a posting independently of its open/closed status (archived postings drop out of search the same way a closed one does), and added per-posting application-status counts to the recruiter's "my postings" view so the dashboard doesn't need a separate query per posting. Added an `archived_at` column on `jobs` (`backend/db/schema.sql`) plus a guarded `ALTER TABLE` in `backend/db/migrate.js`; `GET /jobs` and `GET /jobs/categories` now also exclude archived postings; `GET /jobs/mine` gained `?view=active|archived` (400 on an invalid value) and a `statusCounts` object per posting; `PATCH /jobs/:id/archive` and `:id/unarchive` with ownership checks; `POST /applications` now rejects applying to an archived posting. Updated `backend/README.md`.

Ran `npm test` locally (30/30 passing on the branch). CI passed; merged into `main`.

## Task #2 - Recruiter and applicant notifications
**Associated Links:** [#136](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/136), [PR #158](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/158), [`6cb3181`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/6cb3181)

Added in-app notifications triggered when a job seeker applies (to the recruiter) and when a recruiter changes an application's status (to the applicant, using an interview-invite type when the new status is "Interview"), through one shared code path so every future trigger goes through the same place. Added a `notifications` table (`backend/db/schema.sql`) and a single `notify(db, {...})` helper (`backend/src/notify.js`); `backend/src/routes/notifications.js` with `GET /`, `GET /unread-count`, `PATCH /read-all`, and `PATCH /:id/read` (recipient-only, 404 otherwise); the two triggers wired into `backend/src/routes/applications.js`. Flagged in the PR description that #134 (application analytics/status history) may want to extend the status-change trigger once it lands — it did, and Bryce's #134 later built on the shared `changeStatus()` path. Updated `backend/README.md`.

Ran `npm test` locally (34/34 passing on the branch). CI passed; merged into `main`. (Bryce later found and fixed two real bugs during PR review — see his Sprint 3 log, Task #2 — the frontend CI job calling out for real in a spec file, and notification ordering/no-op-status-change issues; fixes landed on this same branch before merge.)

## Task #3 - AI resume feedback backend
**Associated Links:** [#139](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/139), [US-10 #47](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/47), [#141](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/141), [PR #165](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/165), [`27d348e`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/27d348e)

The team's mandatory Generative-AI feature (US-10), backend half, built against Bryce's prompt/schema/evaluation contract (#141): extract text from the uploaded resume, send it to an AI provider, validate the structured reply, and store/return it, entirely on a deterministic mock when no API key is configured so CI never calls out to a real provider.

- `backend/src/ai/extract-text.js` (pdf-parse, mammoth, word-extractor for PDF/DOCX/legacy DOC, falling back to empty text rather than throwing on a corrupt file)
- `backend/src/ai/provider.js` (a Groq-compatible call plus the deterministic mock)
- `backend/src/ai/rate-limit.js` (5 requests/minute per user)
- `backend/src/routes/resume-feedback.js`: `POST`/`GET /resumes/:id/feedback`, owner-only, replacing rather than accumulating feedback per resume, returning 404/422/429/502/503 for each failure case
- Three real test fixtures (a hand-built minimal PDF with correct xref offsets, and a DOCX/DOC pair produced from an existing text fixture via macOS's `textutil`) so extraction is tested against real files, not only mocks
- 19 new tests (extraction, route behaviour via injected dependencies for every error path, an isolated rate-limit test) and documented the new env vars in `backend/README.md` and `backend/.env.example`

Caught and fixed two of my own issues before opening the PR: a hand-built PDF fixture that was too short to clear the service's own minimum-readable-text check, and a rate-limit test that flaked because two separate in-memory test databases reused the same small user id and shared one process-wide rate-limit bucket (fixed with a test-only `resetRateLimitForTests()` export — the same helper `job-matches.test.js` still reuses in Sprint 4).

Ran `npm test` locally (74/74 passing). CI passed (backend + frontend). Merged into `main`.

## Task #4 - Pair on AI resume feedback UI
**Associated Links:** [#140](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/140), [PR #193](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/193) (Gabriel's), [`686ca20`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/686ca20)

Bryce asked me to pair with Gabriel on #140 since I'd built the backend API it consumes. Reviewed Gabriel's `profile.component` changes against the real response contract in `backend/src/ai/feedback-schema.js` (#141) before the PR got a reviewer, and found that the `Feedback` interface and template treated `strengths` as `string[]` when the schema is actually `{point, evidence}[]`, so every strength rendered as `[object Object]` in the browser; `improvements`/`rewordings` also referenced fields that don't exist (`details`, `rewording`) and silently dropped required ones (`issue`, `excerpt`, `reason`). The PR's own unit test mocked strengths as plain strings too, so CI never caught it.

Fixed the interface, the template bindings in `profile.component.html`, and the spec's mock data (added an `[object Object]` regression assertion) to match the real schema. Ran `ng test` locally (136/136 passing) before pushing directly to Gabriel's branch (`ai-resume-feedback-ui`, commit `686ca20`), and left a PR comment explaining the bug and the fix. Also reviewed and approved PR #193 itself, flagging one small non-blocking follow-up (the error state had no retry button for a first-attempt failure). CI green; approved; merged by Gabriel.

## Task #5 - US-10 acceptance tests, AT-3 and AT-4
**Associated Links:** [#147](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/147), [PR #194](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/194), [`044043f`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/044043f)

Assigned by Bryce alongside the #140 pairing. Wrote `backend/test/us10-acceptance.test.js` with three tests demonstrating AT-3 (no extractable text, or the AI service unavailable, both give a clear error and save nothing — via the real app for the no-text case and an injected provider for the outage case) and AT-4 (a non-owner is refused, and no resume data ever reaches the AI service — using spies on `extractText`/`getFeedbackReply` to assert they're never called for an unauthorized request), citable from #147 the same way the other `usXX-acceptance.test.js` files are cited from their issues.

Ran `npm test` locally (162/162 passing). Opened as PR #194; CI passed. Bryce reviewed it and found two real gaps with a mutation-testing check — the AT-4 spy assertions still passed even when the route's overrides weren't wired in at all (nothing proved the spies were actually connected), and the stub reply failed `parseFeedback`, so an owner's request would have 502'd instead of succeeding. He pushed a fix (`1229cfa`) adding a positive-control assertion (the owner's request does reach both spies) and swapping the stub for the real `MOCK_REPLY`, matching `resume-feedback.test.js`. Approved and merged into `main`.

## Task #6 - AI logs
**Associated Links:** [#149](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/149), [PR #182](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/182), [`bb505b1`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/bb505b1), [AI log PDF](../ai-log/Mahmoud/Mahmoud%20Sprint%203%20AI%20Log.pdf)

Logged every AI interaction of the sprint (Tasks #1–#5 above) in `docs/sprint-3/ai-log/Mahmoud/`, with the task, purpose, what was AI-generated, and how each was validated, plus the rebuilt Sprint 3 AI log PDF.
