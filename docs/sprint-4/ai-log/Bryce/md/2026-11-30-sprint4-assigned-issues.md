# AI Interaction Log

**Author:** Bryce
**Date:** 2026-11-30
**AI Tool:** Claude (Cowork)
**chat url:** <https://claude.ai/code/session_01FY2WCThSM6NJ6jCPAwNvQ2>

## Task / Prompt
"can you look the repo and start implementing the issues assigned to me please?"

## Context / Findings
- Open issues assigned to `bryceorchard`: #217 (AI logs + Sprint 4 PDFs), #216 (Sprint 4 plan and
  board), #211 (code review), #207 (coding standards + ESLint), #205 (US-10 final validation),
  #200 and #199 (US-23), #149 (Sprint 3 AI log), #47 (US-10). The rest are process work, so the
  code work was #207, #211, US-23 (#199) and #205.
- #202 (backend) and #203 (frontend) still described Application Version Snapshots. The TA
  rejected that feature on 2026-11-26 and approved Blind Resume Mode instead (#199, minutes of
  2026-11-26). Neither issue had an owner. #213 already had Blind Resume Mode ATs.
- `main` had no linter. Running the generated configs found 3 backend and 176 frontend problems.
  122 of the frontend ones were `prefer-control-flow`, because every template uses `*ngIf`/`*ngFor`.
- Seven of Bryce's static-analysis PRs (#229–#235) were open and touch `prompt.js`, `ci.yml` and
  several templates, so the new changes were kept away from those lines where possible.
- Branch protection on `main`: 1 approval and the `backend` and `frontend` checks, up to date.
  Conversation resolution isn't required.
- Baseline on `main` (`832f93d`): 162 backend tests and 165 frontend tests (33 files), all passing.
- Limits of the AI's sandbox: no Groq key and no network access to Groq, so no real US-10
  evaluation run. Google Fonts is blocked, so the production build was checked with font
  inlining turned off. No browser to click through the UI.

## AI Output / Actions
1. **#207, PR #238** (`chore/207-eslint-coding-standards`, `c61c420`)
   - ESLint flat config for the backend; `angular-eslint` 22.8 for the frontend.
   - `npm run lint` in both projects and a Lint step in both CI jobs.
   - Coding standards section in `docs/CONTRIBUTING.md`; lint added to the DoD and the PR template.
   - Existing problems fixed, or disabled with the reason in the config. Result: backend clean;
     frontend 0 errors and 22 label warnings, which are left until #233 merges.
2. **#211, PR #239** (`docs/211-review-checklist`, `ff2d910`)
   - Six-area reviewer checklist in the PR template.
   - Default reviewers by area in CONTRIBUTING. A test merge with #238 was clean.
3. **US-23**
   - Rewrote #202 and #203 for Blind Resume Mode and assigned both to Bryce.
   - **Backend, PR #240** (`feature/202-blind-resume-mode-backend`, `0b694c3`, `76db857`):
     - `jobs.blind_mode` column and migration, `PATCH /jobs/:id/blind-mode`.
     - `src/blind-mode.js`, which decides who is masked and does the redaction.
     - Masked list and review, new `resume-preview` endpoint, 403 on the resume file, masked
       notification and status response.
     - Seed data for the demo.
     - 183/183 backend tests at `0b694c3` (11 acceptance and 10 unit tests added). The seed test
       added in `76db857` brings the total to 185.
   - **Frontend, PR #241** (`feature/203-blind-resume-mode-frontend`, `2cbe5ad`, stacked on #240):
     - Off / Standard / Strict buttons, masked rows and review panel, redacted resume preview,
       "No extractable text available" notice, and the review reloads after a status change.
     - 177/177 frontend tests (34 files; 9 acceptance and 3 component tests added).
   - Checked the backend end to end against the seed data.
   - Checked that the acceptance tests fail when the masking is broken.
4. **#205, PR #242** (`feature/205-us10-final-validation`, `cbe41a5`)
   - Fixtures 07 (French resume) and 08 (lab report, not a resume), with manifest expectations.
   - Mock run: 8/8 schema-valid, and the new checks fire as expected.
   - `docs/ai/us10-resume-feedback.md` gained Purpose, Failure handling, Demo plan,
     Final evaluation and a guidelines 5.4 checklist.
   - The real Groq run is left for Bryce.
5. CI: `backend` and `frontend` pass on #238–#242. The SonarCloud quality gate fails on #238,
   #240 and #241 on "coverage on new code" (37.5%, 64.2%, 66.6%), although the CI coverage table
   shows 100% for `blind-mode.js` and 99.5–100% for the changed routes. Not investigated further:
   the per-file SonarCloud view needs a login.

## Decision


## Reflection
