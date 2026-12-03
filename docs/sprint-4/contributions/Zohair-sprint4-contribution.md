# Contribution Log — Sprint 4 — Zohair Ameeri

## Task Summary

| Task Done | Issue # | Hrs Spent | Date Started | Task Jump |
| --------- | ------- | --------- | ------------ | --------- |
| Fix Notification Interval | N/A (PR #254) | 0.75 Hours | 2026-12-03 | [Jump to Task](#task-1---fix-notification-interval) |
| Pick Non-AI Feature | #200 | 1.00 Hours | 2026-11-25 | [Jump to Task](#task-2---pick-non-ai-feature) |
| Finalize Sprint 4 Requirements | #212 | 1.50 Hours | 2026-11-26 | [Jump to Task](#task-3---finalize-sprint-4-requirements) |
| Write US-23 Acceptance Tests | #213 | 1.50 Hours | 2026-11-26 | [Jump to Task](#task-4---write-us-23-acceptance-tests) |
| Define Blind Resume Mode | #199 | 1.25 Hours | 2026-11-26 | [Jump to Task](#task-5---define-blind-resume-mode) |

**Total: 6.00 Hours**

## Task #1 - Fix Notification Interval

**Issue:** N/A. The PR does not close an issue; it is related to #145 and #146 (both already closed), and supports US-07 and US-22.
**Hours Spent:** 0.75 Hours
**Date Started:** 2026-12-03
**Associated Links:**
- Pull request: #254 (Fix notification time interval (shorter)), merged into `main` from `fix/notification-polling-interval`: https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/254
- Commits (3): https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/pull/254/commits

I fixed the notification time interval so new notifications appear sooner. In PR #254, I reduced the notification-bell unread-count polling interval from 60 seconds to 15 seconds (2 files changed, +35/−1 lines across 3 commits). I also added a test that verifies the refresh happens at 15 seconds and not before. I ran `npm test -- --watch=false --include=src/app/app.spec.ts` from `frontend/`, and all 5 tests passed. The change only affects the navigation badge refresh. The notifications list still loads when the page is opened and does not auto-refresh while the page stays open. The PR was merged into `main` by Bryce after review. I used AI (GitHub Copilot) for guidance on the interval and to help draft the PR description, which is logged in the AI log.

## Task #2 - Pick Non-AI Feature

**Issue:** #200 (parent: US-23 #199)
**Hours Spent:** 1.00 Hours
**Date Started:** 2026-11-25
**Associated Links:** #200

Together with Bryce (Scrum lead), I helped pick and write up the team's unique non-AI feature for Sprint 4, Blind Resume Mode (US-23). The team chose it on the Wednesday 2026-11-25 call. I wrote it up as a user story with acceptance criteria so it could be taken to the TA for approval before implementation.

## Task #3 - Finalize Sprint 4 Requirements

**Issue:** #212
**Hours Spent:** 1.50 Hours
**Date Started:** 2026-11-25
**Associated Links:** #212

As the Requirements owner, I finalized the Sprint 4 user stories, tasks, and acceptance tests. This covered the US-23 acceptance criteria and tests, checking that the carry-over acceptance tests for US-21 (#144) and US-10 (#147) still match what is built, and making sure each open story has its tasks and acceptance-test issue linked as sub-issues. The goal was at least two Given/When/Then acceptance tests per Sprint 4 story, agreed with the task owners.

## Task #4 - Write US-23 Acceptance Tests

**Issue:** #213 (parent: US-23 #199)
**Hours Spent:** 1.50 Hours
**Date Started:** 2026-11-26
**Associated Links:** #213

Bryce gave me a rough draft of the acceptance tests for Blind Resume Mode, and I revised it to fit what the task required. I reworded each test as a Given/When/Then test and checked each one against the acceptance criteria in #199. The five tests cover the Standard preset, the Strict preset, the no-extractable-text case, revealing a candidate when they advance to Interview, and disabling Blind Resume Mode for the whole applicant pool.

## Task #5 - Define Blind Resume Mode

**Issue:** #199 (US-23)
**Hours Spent:** 1.25 Hours
**Date Started:** 2026-11-26
**Associated Links:** #199

I worked on the requirements for US-23: Blind Resume Mode, which lets recruiters anonymize pre-interview applicants so candidates are judged on skills and experience. I used AI to help come up with the two privacy presets, Standard and Strict, and adapted them to fit our project. This was logged in the AI log.
