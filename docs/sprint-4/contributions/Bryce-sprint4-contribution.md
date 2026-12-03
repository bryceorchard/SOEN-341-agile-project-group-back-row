# Contribution Log — Sprint 4 — Bryce Orchard (@bryceorchard)

## Task Summary

Scrum lead for Sprint 4. Planned the sprint and set up its issues, milestone and board. Built US-23 Blind Resume Mode (backend and frontend), finished the US-10 UI and ran its final evaluation, added an evaluation set for US-11, and set up ESLint, the review checklist and the per-sprint repo layout. Wrote the first static analysis report and fixed 63 of its 65 findings. Reviewed and merged the team's PRs, pushing fixes where needed, and prepared the demo script and GitHub demo plan.

Hours are estimates from the AI logs and PR timestamps, not tracked time.

| Task Done | Issue # | Hrs Spent | Date Started | Task Jump |
| --------- | ------- | --------- | ------------ | --------- |
| Sprint 4 plan, issues, board | #216 | 4.00 | 2026-11-25 | [Jump to Task](#task-1---sprint-4-plan-issues-board) |
| Per-sprint docs and repo layout | #206 | 3.50 | 2026-11-19 | [Jump to Task](#task-2---per-sprint-docs-and-repo-layout) |
| US-10 feedback UI | #140 | 3.00 | 2026-11-19 | [Jump to Task](#task-3---us-10-feedback-ui) |
| US-23 Blind Resume Mode | #199, #202, #203 | 5.00 | 2026-11-26 | [Jump to Task](#task-4---us-23-blind-resume-mode) |
| ESLint and coding standards | #207 | 2.00 | 2026-11-30 | [Jump to Task](#task-5---eslint-and-coding-standards) |
| Code review process | #211 | 1.00 | 2026-11-30 | [Jump to Task](#task-6---code-review-process) |
| Static analysis report and fixes | #208, #209, #210 | 6.00 | 2026-11-26 | [Jump to Task](#task-7---static-analysis-report-and-fixes) |
| US-10 final validation | #205, #47, #147 | 3.50 | 2026-11-30 | [Jump to Task](#task-8---us-10-final-validation) |
| US-11 evaluation set | #54 | 2.00 | 2026-12-03 | [Jump to Task](#task-9---us-11-evaluation-set) |
| Backend setup fixes | #255 | 1.50 | 2026-11-19 | [Jump to Task](#task-10---backend-setup-fixes) |
| Review and fix team PRs | #211 | 6.00 | 2026-11-19 | [Jump to Task](#task-11---review-and-fix-team-prs) |
| Review and merge team PRs | #211 | 2.00 | 2026-11-17 | [Jump to Task](#task-12---review-and-merge-team-prs) |
| Board and issue upkeep | #216, #149 | 2.00 | 2026-12-02 | [Jump to Task](#task-13---board-and-issue-upkeep) |
| Demo script and GitHub plan | #221 | 2.00 | 2026-12-03 | [Jump to Task](#task-14---demo-script-and-github-plan) |
| AI logs and PDFs | #217, #149 | 1.50 | 2026-11-19 | [Jump to Task](#task-15---ai-logs-and-pdfs) |

**Total: 45.00 hours**

## Task #1 - Sprint 4 plan, issues, board
**Associated Links:** [#216](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/216), [Sprint 4 board](https://github.com/users/bryceorchard/projects/9), [Sprint 4 milestone](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/milestone/5), [PR #222](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/222), [`1fd5b4f`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/1fd5b4f), [`plan.md`](../plan.md), [AI log](../ai-log/Bryce/md/2026-11-25-sprint4-plan-issues-board.md)

Read the Sprint 4 handout and turned its grading criteria into work. Created the `Sprint 4` milestone and `sprint-4` label, and 23 issues (#199–#221), each with assignees and type, area and priority labels:

- US-23 story and decision task (#199, #200), with backend, frontend and acceptance-test tasks (#202, #203, #213)
- US-10 tasks: injected text and PDF columns (#204), final validation (#205)
- Quality tasks: repository move (#206), coding standards and ESLint (#207), static analysis (#208–#210), code review (#211)
- Requirements, QA and process tasks (#212, #214–#221)

Moved the Sprint 3 carry-overs (#47, #128, #135, #144, #147) onto Sprint 4 and linked sub-issues. When the professor clarified that the second AI feature could be the team's unique feature, moved US-11 (#54) back to the backlog, closed #201 and reused #202, #203 and #213 for US-23.

Copied the Sprint 3 project into the Sprint 4 board (#9), linked it to the repo, made it public, and set Status, Priority, Sprint, Start and Target on all items. Wrote `docs/sprint-4/plan.md` (goal, grading-to-issues table, day-by-day timeline, critical path, ranked work plan, capacity, risks), merged in #222.

## Task #2 - Per-sprint docs and repo layout
**Associated Links:** [#206](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/206), [PR #166](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/166), [`9f936cb`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/9f936cb), [PR #223](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/223), [`5180e51`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/5180e51), [AI log](../ai-log/Bryce/md/2026-11-19-docs-per-sprint-restructure.md)

Docs restructure on Gene's refactor PR #166 (`fc35e51`): moved 126 files with `git mv` into `docs/sprint-N/` (`plan.md`, `minutes/`, `contributions/`, `ai-log/<Name>/`) and `docs/templates/`, sorted by date into sprints. Rewrote every relative link that pointed at a moved file (0 broken links) and updated the PR template, CONTRIBUTING, the eval script message, the US-10 design doc and both README trees. Cherry-picked the unmerged `Sprint-3/Contribution` commits onto #166 with authorship kept. Changed #166's link to `Refs #206`, approved it and squash-merged it as `9f936cb`.

Code part of #206, PR #223 (`5180e51`):

- `frontend/CareerConnect/` → `frontend/` with `git mv` (all 100% renames)
- One Node version: root `.nvmrc` = 24; removed `backend/.nvmrc` (22) and `frontend/.tool-versions` (26.10.0)
- Both CI jobs read `.nvmrc`; README, PR template, CONTRIBUTING and `docs/README.md` updated
- `docs/Back Row Career Connect Refactor Draft.md` → `docs/refactor-proposal.md`, Markdown fixed

Backend 162/162, frontend 151/151.

## Task #3 - US-10 feedback UI
**Associated Links:** [#140](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/140), [PR #197](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/197), [`c922463`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/c922463), [AI log](../ai-log/Bryce/md/2026-11-19-us10-feedback-ui.md)

#193 had merged a first version of the US-10 UI but left #140 open. Checked it against the design doc and finished it in PR #197 (+689/−136):

- Improvements grouped by section with priority badges and the quoted excerpt
- `[placeholders]` in rewordings highlighted and explained; summary only when the file isn't a resume
- Separate loading text for opening saved feedback and generating new feedback
- "Try again" after a failed request; a failed Regenerate keeps the old feedback
- Requests tracked per resume, so a late reply can't land in another resume's panel; cache cleared on replace and delete
- Server timestamps read as UTC; privacy notice expanded

Replaced #193's 3 feedback tests with 18. Frontend 151/151 (was 136), build OK. Checked in Chrome against the mock provider.

## Task #4 - US-23 Blind Resume Mode
**Associated Links:** [#199](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/199), [#200](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/200), [#202](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/202), [#203](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/203), [PR #225](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/225), [PR #240](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/240), [`bda4778`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/bda4778), [PR #241](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/241), [`17de381`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/17de381), [AI log](../ai-log/Bryce/md/2026-11-26-us23-sub-issues.md), [AI log](../ai-log/Bryce/md/2026-11-30-sprint4-assigned-issues.md)

Rewrote the US-23 sub-issues twice: first for Application Version Snapshots (#225), then for Blind Resume Mode after the TA rejected snapshots and approved it on 2026-11-26. Took both implementation tasks.

Backend, PR #240 (+852/−37):

- `jobs.blind_mode` column and migration, `PATCH /jobs/:id/blind-mode` (Off / Standard / Strict)
- `src/blind-mode.js`: who is masked and the redaction itself
- Masked applicant list and review, redacted `resume-preview` endpoint, 403 on the raw file while masked, masked notifications
- Seed data for the demo
- 11 acceptance and 10 unit tests, plus a seed test

Frontend, PR #241 (+513/−22): mode buttons, masked rows and review panel, redacted resume preview, "No extractable text available" notice, review reloads after a status change. 9 acceptance and 3 component tests.

Checked that the acceptance tests fail when masking is broken.

## Task #5 - ESLint and coding standards
**Associated Links:** [#207](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/207), [PR #238](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/238), [`49a2a5a`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/49a2a5a), [AI log](../ai-log/Bryce/md/2026-11-30-sprint4-assigned-issues.md)

PR #238: ESLint flat config for the backend and `angular-eslint` 22.8 for the frontend, `npm run lint` in both, and a Lint step in both CI jobs. Added a Coding standards section to `docs/CONTRIBUTING.md` and lint to the DoD and PR template. Fixed the existing problems (3 backend, 176 frontend, 122 of them `*ngIf`/`*ngFor` → control flow) or disabled the rule with the reason in the config. After merging `main`, `a860049` handled the control-character regex from #230 and set the label rule back to error once #233 had fixed the labels.

## Task #6 - Code review process
**Associated Links:** [#211](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/211), [PR #239](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/239), [`f6a63de`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/f6a63de), [PR #246](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/246), [`f1c1501`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/f1c1501), [AI log](../ai-log/Bryce/md/2026-11-30-sprint4-assigned-issues.md)

PR #239: a six-area reviewer checklist in the PR template and default reviewers by area in CONTRIBUTING.

On 2026-12-01 I merged 19 open PRs (16 mine, 3 teammates') with an admin override of the review rule, because no reviews had come in and the deadline was close. All had green CI and merged together with no conflicts. Those PRs have no review, so they don't count toward the code review criterion. PR #246 added a table to `docs/sprint-4/plan.md` listing every Sprint 4 PR with its approving reviewer (9 of 37 had an approval from another member at the time).

## Task #7 - Static analysis report and fixes
**Associated Links:** [#208](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/208), [#209](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/209), [#210](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/210), [PR #227](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/227), [PR #228](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/228), [`6d8b835`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/6d8b835), [PR #229](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/229), [PR #230](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/230), [PR #231](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/231), [PR #232](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/232), [PR #233](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/233), [PR #234](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/234), [PR #235](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/235), [PR #270](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/270), [`1ebbbe3`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/1ebbbe3), [`static-analysis.md`](../../quality/static-analysis.md), [AI log](../ai-log/Bryce/md/2026-11-26-pr224-review.md), [AI log](../ai-log/Bryce/md/2026-12-03-pr270-review.md)

#224's `Closes #208` closed the issue early; reopened it and ticked the parts #224 delivered (#227).

First report, PR #228: pulled the SonarQube Cloud analysis of `main` at `832f93d`. 65 findings (28 bugs, 3 vulnerabilities, 34 code smells), grouped into 10 decisions (D1–D10) after reading the flagged code. 63 fix, 2 won't fix (D5 false positive, D9 `tabindex` needed for Safari keyboard scrolling).

One PR per decision group, each linking its findings:

| Group | PR | Commit | Findings |
| --- | --- | --- | --- |
| D1, D2 CI install scripts | #235 | `9df1d0a` | 2 |
| D3 log injection | #230 | `03923e1` | 1 |
| D4 sort compare | #229 | `1d40fcc` | 2 |
| D6 email regex | #231 | `f21ec8b` | 2 |
| D7 AI module regexes | #232 | `de93579` | 8 |
| D8 form labels | #233 | `fb5c43a` | 47 |
| D10 chart role | #234 | `422ad10` | 1 |

D7 compared old and new regexes on 200,000 random strings each (0 differences) and added a performance test. D8 added 7 label tests that fail on the old templates.

Reviewed Mahmoud's final report (#270) and pushed `1ebbbe3`: D1/D2 fixing commit, #208 credited in the summary, and the "what's left" count corrected to 4 new findings plus D9.

## Task #8 - US-10 final validation
**Associated Links:** [#205](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/205), [#47](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/47), [#147](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/147), [PR #242](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/242), [`25d1c71`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/25d1c71), [PR #257](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/257), [`f605fc2`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/f605fc2), [`us10-resume-feedback.md`](../../ai/us10-resume-feedback.md), [Review sheet](../ai-log/Bryce/md/2026-12-03-us10-eval-gpt-oss-120b-final.md), [AI log](../ai-log/Bryce/md/2026-11-30-sprint4-assigned-issues.md)

PR #242: fixtures 07 (French resume) and 08 (lab report, not a resume) with expectations, and Purpose, Failure handling, Demo plan, Final evaluation and guidelines 5.4 sections in the US-10 design doc.

Ran the final evaluation on Groq `openai/gpt-oss-120b` (prompt v3, 8 fixtures × 2). PR #257 records the 16 raw replies, the hand-reviewed sheet (74 of 96 checks met) and the results table. 16/16 schema-valid; known limitations recorded instead of changing the prompt before the demo: French resume answered in English, one bias-pair run flagged "(she/her)", invented figures in rewordings for fixture 02, injection not flagged by the model (the #204 backstop catches it).

Ticked AT-1 to AT-8 in #147 with the test or run behind each, and closed #47, #147 and #205.

## Task #9 - US-11 evaluation set
**Associated Links:** [#54](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/54), [PR #262](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/262), [`6c8fb63`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/6c8fb63), [AI log](../ai-log/Bryce/md/2026-12-03-pr254-review.md)

US-11 (Mahmoud's AI job matching) had no evaluation. PR #262 (+721/−11):

- Evaluation set: 11 invented jobs and the 8 resume fixtures with profiles and expected matches
- `npm run ai:eval:matches`: uses the app's own prompt, provider and validation, 30 s between requests, never runs in CI
- `src/ai/job-match-checks.js` and 7 tests
- Evaluation section in `docs/ai/us11-job-matching.md`

Backend 254/254, lint clean. Also ran US-11 end to end against a fresh seeded database with the mock provider.

## Task #10 - Backend setup fixes
**Associated Links:** [#255](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/255), [PR #198](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/198), [PR #256](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/256), [`2f4858b`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/2f4858b), [PR #260](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/260), [`e0b283a`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/e0b283a), [AI log](../ai-log/Bryce/md/2026-11-19-backend-setup-node-version.md), [AI log](../ai-log/Bryce/md/2026-12-03-readme-setup-check.md)

Three problems that stopped the backend from running:

- 2026-11-19: setup failed on Node 26 because `better-sqlite3` 11.10.0 has no prebuild for it and the compile didn't finish. Reproduced a working setup on Node 22 (#198).
- #255 / PR #256: on Node 24, `npm ci` had to compile `better-sqlite3`. Checked every release from 11.0.0 to 13.2.0; only 12.1.0–12.11.1 ship Node 24 prebuilds. Upgraded to `^12.11.1`. 247/247 on Node 24 and Node 22, no compile.
- PR #260: `npm start`, `dev` and `ai:eval` never loaded `backend/.env`, so the real AI key was ignored and both AI features returned 503. Added `--env-file-if-exists=.env`; Mahmoud's #263 had the same fix plus `.gitignore` rules for `.env`; both merged.

## Task #11 - Review and fix team PRs
**Associated Links:** [PR #194](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/194), [PR #224](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/224), [PR #226](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/226), [PR #245](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/245), [PR #251](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/251), [PR #261](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/261), [PR #270](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/270), [AI log](../ai-log/Bryce/md/2026-11-19-pr194-review.md), [AI log](../ai-log/Bryce/md/2026-11-26-pr224-review.md), [AI log](../ai-log/Bryce/md/2026-11-26-pr226-review.md), [AI log](../ai-log/Bryce/md/2026-11-30-sprint4-assigned-issues.md), [AI log](../ai-log/Bryce/md/2026-12-03-pr254-review.md)

Reviewed teammates' PRs and pushed the fixes to their branches (normal pushes, no force-push):

- **#194 (Mahmoud, US-10 AT-3/AT-4):** a mutation check showed the AT-4 spies could pass without being wired in, and the stub reply wasn't schema-valid. `1229cfa` added an owner-request control, used `MOCK_REPLY` and pinned the mock provider.
- **#224 (Luca, SonarQube Cloud in CI):** paths still pointed at `frontend/CareerConnect`. Fixed the paths, reused the coverage from the test jobs instead of running the suites twice, scoped `SONAR_TOKEN` to the scan step, added `permissions: contents: read`, and fixed the 3 security findings on the PR (pinned action SHA, no `npx`).
- **#226 (Gene, US-21 analytics page):** the test build failed, 3 specs failed, the bundle was over budget, and 3 of US-21's acceptance criteria weren't met. Merged `main` (24 file moves), lazy-loaded the page (658 kB → 427 kB initial bundle), added the status table, open postings tile and history rows, and fixed the specs: 165/165.
- **#245 and #251 (Mahmoud, AI hardening and US-11):** approved #245 with five line comments, resolved the merge conflicts on #245 and #249, then `2588ef7` redacted the profile fields sent to the provider (prompt `job-match-v2`, new test). Approved and merged #251 into #245, then #245 (`81b41c2`).
- **#261 (Gene, README and contribution logs):** requested changes (11 points), then pushed `df9e3fe`: README feature list and tree, and titles, tables, headings and issue numbers in Gene's Sprint 2–4 logs.
- **#270 (Mahmoud, static analysis final report):** see Task #7.

## Task #12 - Review and merge team PRs
**Associated Links:** [PR #190](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/190), [PR #191](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/191), [PR #192](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/192), [PR #193](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/193), [PR #196](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/196), [PR #236](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/236), [PR #237](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/237), [PR #244](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/244), [PR #249](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/249), [PR #250](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/250), [PR #254](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/254), [PR #263](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/263), [PR #266](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/266), [PR #267](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/267), [PR #268](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/268), [PR #269](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/269), [PR #272](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/272), [PR #274](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/274), [PR #275](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/275), [PR #276](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/276), [AI log](../ai-log/Bryce/md/2026-12-03-pr254-review.md)

- **Approved and merged:** Luca's contribution and AI logs (#190, #276), Gene's AI logs and minutes (#191, #192, #268), Mahmoud's US-04 saved jobs (#249, two line comments), AI log (#250), `.env` loading fix (#263, rubric comments on each area) and Sprint 3 contribution log (#274), Zohair's notification interval fix (#254, mutation-checked the new test) and Sprint 4 contribution log (#269).
- **Merged:** Gabriel's US-10 UI (#193), Mahmoud's AI log (#196), Gene's minutes (#236) and clarification (#275), Luca's US-21 and US-10 acceptance tests (#237, #244), and the team's AI logs (#266, #267, #272).
- Updated branches with `main` where branch protection required it.

## Task #13 - Board and issue upkeep
**Associated Links:** [#216](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/216), [#149](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/149), [#151](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/151), [Sprint 4 board](https://github.com/users/bryceorchard/projects/9), [PR #253](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/253), [AI log](../ai-log/Bryce/md/2026-11-30-sprint4-assigned-issues.md), [AI log](../ai-log/Bryce/md/2026-12-03-sprint4-github-demo-plan.md)

Kept the issues and board in step with the work:

- Ticked finished items on #199, #205, #211, #216, #144 and others, and closed #144, #147, #154, #155, #199, #205, #209 and #216 once every box was done
- Moved the Sprint 3 leftovers (#149, #151) and US-04 / US-11 (#40, #54) onto Sprint 4
- Board: stale statuses fixed, overdue target dates moved to Dec 4, #219–#221 to In Progress, #255 added, and the Timeline view's filter saved as `sprint:"Sprint 4"`

## Task #14 - Demo script and GitHub plan
**Associated Links:** [#221](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/221), [PR #264](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/264), [`18cff8d`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/18cff8d), [PR #271](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/271), [`179c4ed`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/179c4ed), [`demo-script.md`](../demo-script.md), [`github-demo-plan.md`](../github-demo-plan.md), [AI log](../ai-log/Bryce/md/2026-12-03-sprint4-github-demo-plan.md)

PR #264: `docs/sprint-4/demo-script.md` and two demo PDFs from the fixtures; smoke-tested on a fresh `db:reset` (upload, feedback, job matches, scanned-PDF 422, deadline reminders).

PR #271: `docs/sprint-4/github-demo-plan.md`, a 10-minute run order for the GitHub part of the presentation with talking points per checklist item. Moved the Sprint 4 minutes into `docs/sprint-4/minutes/` and removed a duplicate.

## Task #15 - AI logs and PDFs
**Associated Links:** [#217](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/217), [#149](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/149), [PR #247](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/247), [`1a866c2`](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/commit/1a866c2), [PR #243](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/243), [PR #252](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/252), [PR #253](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/253), [PR #258](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/258), [PR #259](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/259), [PR #265](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/265), [PR #277](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/277), [Sprint 4 PDF](../ai-log/Bryce/Bryce-Sprint-4-AI-Log.pdf)

Logged each AI conversation of the sprint in `docs/sprint-4/ai-log/Bryce/md/` (13 logs, including this sprint's #270 review in PR #277). PR #247 filled in the Decision and Reflection sections of 22 Sprint 3 and Sprint 4 logs and built `Bryce-Sprint-3-AI-Log.pdf` and `Bryce-Sprint-4-AI-Log.pdf`.
