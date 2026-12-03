# AI Interaction Log

**Author:** Bryce
**Date:** 2026-12-03
**AI Tool:** Claude (Cowork)
**chat url:** <https://claude.ai/code/session_01FY2WCTYVZzU2RMkWDTbV1n>

## Task / Prompt
1. Check that everything on the final presentation checklist is up to scratch (repository organization,
workflow and collaboration, PRs/commits/version control, user stories, milestones and sprints, task
management, testing, CI/CD, project demonstration) and write a Sprint 4 GitHub demo plan.
2. Do the issue and board clean-up from the first answer that needs no team communication.
3. Apply the GitHub demo changes and push them.

## Context / Findings
- `main` at `74f1481` (#268). 269 commits on `main`; 125 PRs, 124 merged or closed (#262 open).
- Tests on `main`, run in a fresh clone: backend 247/247 pass, lint clean; frontend 206/206 in 37 files
  pass, lint clean. The frontend build stopped only on Google Fonts inlining (403 from the sandbox
  network); the last CI runs on `main` are green, including the `sonar` job.
- Milestones: Sprint 1–3 have 0 open issues, but `Sprint 3` is still open. `Sprint 4` has 17 open and 18
  closed. The board matches: 17 items In Progress, 18 Done.
- Several In Progress Sprint 4 issues look finished on `main`: #199 (sub-issues #200, #202, #203 closed,
  `us23-acceptance.test.js` present), #144 (#237), #147 (#244), #205 (#242, #257), #208 (#228, `sonar`
  job), #210 (#233, #234), #216 (#222), #221 (#264). Sprint 3 tasks #149 and #151 are also still open.
- Minutes for 2026-11-19, 11-25 and 11-26 were in `docs/minutes/`, not `docs/sprint-4/minutes/` (empty),
  against the layout in `docs/README.md`. `docs/minutes/2026_11_12_Meeting_Minutes.md` was an identical
  copy of the file already in `docs/sprint-3/minutes/`.
- Sprint 4 contribution logs: only Gene's is in `docs/sprint-4/contributions/` (#219 is open). Mahmoud
  and Gabriel have no contribution log in any sprint; Gabriel has no AI log folder in any sprint.
- Branches besides `main`: `Sprint-3/Contribution` and `luca-logs` hold old-layout copies of files already
  on `main`; `docs/sprint-4-demo-prep` (Zohair) adds a second `demo-script.md` that conflicts with the
  one merged in #264; `feature/us11-job-match-eval` is PR #262.
- The 2026-11-26 minutes give the format: a 10-minute feature video and a 10-minute GitHub discussion.
- The session could not get push access to the repo, so the changes were handed over as a patch.

## AI Output / Actions
- Wrote `docs/sprint-4/github-demo-plan.md`: tabs to open, a 10-minute run order by checklist item with
  suggested presenters, talking points with issue/PR numbers and counts, and what to cut if short.
- Moved the Sprint 4 minutes into `docs/sprint-4/minutes/` and removed the duplicate 2026-11-12 file.
- `docs/README.md`: added `ai/us11-job-matching.md`, `ai/eval-runs/`, `quality/` and the Sprint 4 demo
  files to the layout.
- `docs/sprint-4/demo-script.md`: removed the "once #260/#254 is merged" notes (both merged) and pointed
  section 10 and the tab list to the GitHub demo plan.
- Listed the GitHub clean-up that needs Bryce (closing issues and the Sprint 3 milestone, board status,
  stale branches, missing contribution logs).

- Prompt 2: Bryce had already closed the `Sprint 3` milestone and merged #262. Checked each candidate
  issue against its checklist and `main`:
  - #199, #147, #205: every box ticked. Closed.
  - #144: boxes unticked, but `backend/test/us21-acceptance.test.js` (#237) has AT-1 to AT-5 and passes.
    Ticked the five boxes and closed it.
  - #216: plan merged (#222) and the board matched the issues after the closes. Ticked the last two
    boxes and closed it.
  - Left open: #208 and #210 (the "Final report" section of `docs/quality/static-analysis.md` is still a
    `YYYY-MM-DD` placeholder and the fix column is empty for the #210 rows), #221 (dry run, team), #213,
    #214, #215 (Luca), #149 and #151 (missing logs from other members).
  - The board's built-in workflow moved the closed items to Done: In Progress 17 → 13, Done 18 → 22.
    #199 shows 3/4 sub-issues done because #213 is still open.
- Prompt 3: push access to the repo was granted this time. Applied the commit on a fresh clone of
  `main` (`9e0c4a1`, after #269), pushed `docs/sprint-4-github-demo` and opened a PR.

## Decision

## Reflection
