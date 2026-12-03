# AI Interaction Log

**Author:** Bryce
**Date:** 2026-11-30 (continued 2026-12-01 to 2026-12-03)
**AI Tool:** Claude (Cowork)
**chat url:** <https://claude.ai/code/session_01FY2WCThSM6NJ6jCPAwNvQ2>

## Task / Prompt
1. "can you look the repo and start implementing the issues assigned to me please?"
2. (2026-12-01) "okay, I don't have time to wait for reviews on my PRs. I think I'll just have to
   override the review step. Given that, could you merge all the open PRs (so long as they should
   be merged)"
3. (2026-12-02) "is there anything left for me to do?"
4. (2026-12-02) "can you do 'Tick the boxes in #199, #205, #211 and #216. Review #245 and draft comments
   for you to post.' you can use the ui". Then, interrupting: "sorry, can you just check off all of
   these?", with a screenshot of items 3–10 from the answer to prompt 3.
5. (2026-12-02) "can you try to close them again? not sure what perms check you need" (#154 and #155).
6. (2026-12-02) "you can rebuild the AI log pdfs now"
7. (2026-12-02) "1." — keep the drafts as written: remove the markers, rebuild the PDFs, and merge #247.
8. (2026-12-02) "you can do the save" (the Timeline view's Sprint 4 filter).
9. (2026-12-02) "what more is left for me to do?"
10. (2026-12-02) "can you elaborate on what I need to do for #245?"
11. (2026-12-03) "keep US-11 as a prototype. can you do the review please? also can you review #249
    afterwards"
12. (2026-12-03) "just use the ui" (post both reviews through the GitHub web UI).
13. (2026-12-03) "can you fix the merge conflicts on #245 and #249?"
14. (2026-12-03) "great. can you review these and try to merge where possible?", with a screenshot of
    the open PRs #251, #249 and #245. Answer to the follow-up question on #251: "Ship UI, fix bio first".
15. (2026-12-03, during prompt 14) "after, do an overview of the sprint 4 board and put everything where
    it needs to be". Answers to the follow-up questions: close #209, move overdue target dates to Dec 4,
    move #219, #220 and #221 to In Progress.
16. (2026-12-03, during prompt 15) "oh, us-11 needs to be demoable actually"
17. (2026-12-03) "what's left for me to do for the ai part of this project?"
18. (2026-12-03) "how do I do 1.?" (the final US-10 run on Groq, #205)
19. (2026-12-03) "i added the runs to a top level folder in docs, and I added the REVIEW.md to the
    ai-log folder". Then, choosing option 1 (record the results as they are): "go for option 1. also
    please fill in the review boxes, and the final evaluation table. move the runs and every file I
    just added into a proper folder and push it to a branch"

## Context / Findings
**Prompt 1**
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

**Prompt 2**
- 19 open PRs: 16 by Bryce (#222, #227–#235, #238–#243) and 3 by teammates: #236 (Gene,
  minutes), #237 and #244 (Luca, US-21 and US-10 acceptance tests).
- None had a review. All had green `backend` and `frontend` checks. `main` was still at `832f93d`;
  #222 was behind it.
- Branch protection: 1 approval and both checks, up to date, but `enforce_admins` is off and
  Bryce's token is admin, so an admin merge bypasses the review requirement.
- All 19 merged together locally in one order, with no conflicts:
  - Backend: 197/197 tests.
  - Frontend: 197/197 tests (36 files), production build OK, lint clean (the label warnings were
    gone with #233).
  - One problem: backend lint failed on `forLog` in `resume-feedback.js`, a control-character
    regex added by #230, under the new ESLint config.

**Prompt 3**
- `main` at `0be2a21`, `backend` and `frontend` CI green. One open PR: #245 (Mahmoud, opened
  2026-12-02 13:50): #204 hardening, US-11 AI job matching, and #209's report column. It has no
  reviewer and CI hadn't started yet. US-11 was moved to the backlog on 2026-11-25.
- Still open and assigned to Bryce: #217, #216, #211, #205, #199, #149, #47.
- No Sprint 4 PDF on `main` for anyone. Only Bryce and Mahmoud have Sprint 4 logs. Bryce and
  Gabriel have no Sprint 3 PDF.
- `docs/sprint-4/contributions/` has only a `.gitkeep` (#219).
- Presentation: 2026-12-03, 18:30. A 10-minute video, then 10 minutes on GitHub maintenance and
  organization (minutes of 2026-11-26).

**Prompt 4**
- Bryce's answers: draft both Decision and Reflection for him to edit; don't post the team reminder (he
  sends it himself).
- No CI has run since 2026-12-02 04:10 UTC: #245 and #246 have no check runs although the workflow is
  active. The cause wasn't found, because the Actions settings can't be read from the sandbox.
- Board: 42 items. Every closed issue was already Done (project automation); 10 open items had a stale
  Status, and the Timeline view was still filtered to `sprint:"Sprint 3"`.
- The Sprint 3 logs also had empty Decision and Reflection sections. The four US-10 eval review sheets
  have none.
- The #245 review was paused when Bryce redirected.

## AI Output / Actions
**Prompt 1**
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

**Prompt 2**: all 19 PRs squash-merged with an admin override of the review rule, in this order.
`main` stayed green after each step.
1. PRs that don't depend on ESLint:
   - Static analysis fixes: #229 `1d40fcc`, #230 `03923e1`, #231 `f21ec8b`, #232 `de93579`,
     #233 `fb5c43a`, #234 `422ad10`, #235 `9df1d0a`.
   - Docs: #228 `6d8b835`, #227 `f83bb0b`, #222 `1fd5b4f`, #236 `2395a2c`.
   - Acceptance tests: #237 `6ee455d`, #244 `4c4379f`.
2. Merged `main` into #238 and added `a860049`. It disables `no-control-regex` on `forLog` with a
   reason and sets `label-has-associated-control` back to error. CI passed on `a860049`, then
   #238 `49a2a5a` and #239 `f6a63de` were merged.
3. #240 `bda4778`. Then `main` was merged into #241, so its diff was frontend-only, and #241
   `17de381` was merged (local: backend 197/197, frontend 197/197, lint clean in both).
4. #242 `25d1c71`, then this log as #243.
5. Issues auto-closed by `Closes #NN`: #202, #203, #207, #218. #208 also closed, because #227's
   description quotes `Closes #208` while explaining the first accident. #208 was reopened: its
   final report and DoD items are still open.
6. None of these 19 PRs has a review, so they don't count toward the Sprint 4 code review
   criterion (#211) unless teammates review after the merge.

**Prompt 3**: answered in chat with the remaining work, in order for the presentation. No repo
changes besides this log.

**Prompt 4**
1. Ticked finished items: #199 (#202, #203), #205 (fixtures, 5.4 doc), #211 (checklist, reviewers by
   area), #216 (plan, US-23 tasks).
2. Sprint 3 leftovers: #149 (Gene's and Luca's PDFs ticked) and #151 (four logs ticked) moved to the
   Sprint 4 milestone. #154 and #155 ticked as done, but closing them was blocked by the session's
   permission check and left for Bryce. #156 was already closed.
3. Board, in the GitHub UI: #204 and #209 to In Review; #205, #210, #213, #214, #215, #149 and #151 to
   In Progress; #149 and #151 moved to Sprint 4 with dates 2026-12-02 to 2026-12-03. Saving the
   Timeline filter as `sprint:"Sprint 4"` was blocked by the permission check (it changes the shared
   view); the save dialog was left open for Bryce.
4. Draft PR #247: Decision and Reflection drafted in 21 logs (each marked with an HTML comment), and
   `Bryce-Sprint-3-AI-Log.pdf` and `Bryce-Sprint-4-AI-Log.pdf` built from the md files with pandoc and
   headless Chrome. Left unmerged for Bryce to edit; this log's own drafts are added there after #246
   merges.
5. `docs/sprint-4/plan.md`: every Sprint 4 PR with its approving reviewer (#211), `c653826`. 9 of 37
   merged PRs have an approval from another member.
6. Team reminder for #217: drafted, not posted.
7. This log, the plan table and #246 merged together.

**Prompt 5**: closed #154 and #155 as completed through the REST API. The earlier block came from the
session's own permission check on a batch of issue edits, not from GitHub.

**Prompt 6**: rebuilt both PDFs from #247. Their text was identical to the committed copies: the branch
had no new commits and all 22 drafts were unchanged, and the local clone in iCloud still has the old
folder layout. Asked Bryce where his edits are, or whether to keep the drafts as written.

**Prompt 7**: Bryce kept Claude's drafts of the Decision and Reflection sections as written. Removed the
draft markers from the 22 logs, rebuilt both PDFs, and merged #247 (`1a866c2`) after taking it out of
draft in the GitHub UI. Ticked Bryce's PDFs in #149 and #217.

**Prompt 8**: in the GitHub UI, saved `sprint:"Sprint 4"` as the Sprint 4 board's Timeline filter (it
was still `sprint:"Sprint 3"` from the copied board). The view now shows the 28 Sprint 4 items.

**Prompt 9**: checked the state again. CI runs again since about 19:38 UTC; #245 has green `backend`
and `frontend` checks but no review. Ticked "Close out the Sprint 3 leftovers" in #216 and listed the
remaining work in chat: the #245 review and US-11 scope call, the final Groq run (#205), the team's
logs and PDFs, the US-23 acceptance tests (#213), and the board on presentation day.

**Prompt 10**: reviewed #245 at `c5d5d30` (Mahmoud: #204 hardening, US-11 backend, #209 report column,
a SonarCloud coverage-exclusion fix). Merged locally with `main`: clean, 238/238 backend tests, lint
clean, all four checks green, no review yet. Findings: the injection patterns flag legitimate resumes
("Built automated reviewers…" adds a "remove this text" improvement); US-11 sends the profile bio and
location to the provider without redaction and doesn't mark job descriptions as data; US-11 was never
run on a real model, and one request can approach the free plan's per-minute token limit; the PDF
library swap (`pdf-parse` → `pdfjs-dist`) changes extraction for US-10 and Blind Resume Mode the day
before the demo. Laid out the US-11 scope decision, review comments for Bryce to post, and the merge
steps in chat; nothing posted.

**Prompt 11**: Bryce decided US-11 stays a backend-only prototype (#54 in the backlog). Posting the
approving review on #245 under his account was blocked by the session's permission check, so nothing
was posted. Reviewed #249 (Mahmoud, US-04 saved jobs) at `d3009a3`: clean merge with `main`, 205/205
backend tests, lint clean, all checks green; findings were the scope question (US-04 was a P3 backlog
story), a test-helper comment that refers to files from #245, a 201 on a no-op save, and a conflict
with #245 in Mahmoud's AI log file. Both reviews written to `Assignment 1/Claude outputs/` for Bryce to
post.

**Prompt 12**: posted both reviews in the GitHub UI (the new Files changed view) under Bryce's account.
- #245: Approve at `f44fcbc` (review 6176951161) with the summary and five line comments:
  `injection.js` 10, `job-match-prompt.js` 61 and 29, `job-matches.js` 13, `sonar-project.properties`
  16. The first comment landed on lines 10–13; it was deleted from the draft and re-added on line 10
  before submitting.
- #249: Approve at `d3009a3` (review 6177059525) with the summary and two line comments: `test-app.js`
  5 and `saved-jobs.js` 46. The draft said line 45 (`INSERT … DO NOTHING`); the comment went on 46,
  the `res.status(201)` line it is about.
- Mahmoud merged #250 into `main` (`3e4e408`) at 19:35 UTC, a minute before the #249 review. #245
  and #249 now each conflict with `main`, only in `docs/sprint-4/ai-log/Mahmoud/Mahmoud AI Log
  Entries.md`.

**Prompt 13**: merged `main` into both of Mahmoud's branches, at Bryce's request.
- The only conflict on each was `docs/sprint-4/ai-log/Mahmoud/Mahmoud AI Log Entries.md`. Main's copy
  (from #250) already had every entry from both branches, with newer Validation lines, so it was
  taken as is. Nothing from either branch was lost, and the two branches now merge cleanly with each
  other.
- #245: `9b099b7`, 238/238 backend tests, lint clean. #249: `fbfcd4b`, 205/205 backend tests, lint
  clean. All four checks green on both.
- Branch protection dismisses stale approvals, so both pushes dismissed Bryce's approvals
  (reviews 6176951161 and 6177059525).

**Prompt 14**
- #251 (Mahmoud, US-11 job-matching UI) was stacked on #245's branch and contradicted the "backend-only
  prototype" scope in the #245 review. Merged locally with #245 and `main`: frontend 205/205, lint
  clean, development build OK; backend 246/246. Its privacy notice said email, phone and postal code are
  removed, but the profile headline, location and bio went to the provider as typed.
- #249: re-approved at `fbfcd4b` (review 6177386956) and squash-merged as `b4f3127`.
- `2588ef7` on #245's branch: the profile fields now get the same redaction as the resume, prompt
  `job-match-v2`, a new test (fails on the old code, 2 failures), and `docs/ai/us11-job-matching.md`
  updated. Backend 247/247.
- #251: approved at `3213f7c` (review 6177485257, one nit: no error handler on `GET /resumes`), then
  merged into #245's branch (`e5fc213`, both AI log entries kept); GitHub marked #251 merged.
- #245: CI green at `e5fc213`, re-approved (review 6177595019), squash-merged as `81b41c2`; it closed
  #204. `main` CI green after the merge.

**Prompt 15**: Sprint 4 board, in the GitHub UI.
- #40 and #54: Sprint 4 milestone and `sprint-4` label (REST), shipped items ticked, Mahmoud assigned to
  #54; on the board In Progress, Sprint 4, start Dec 3 (#40) and Dec 2 (#54), target Dec 4.
- #209: all five boxes ticked and closed as completed (all 13 backend findings fixed or won't fix).
- Target date moved to Dec 4 on the 18 open Sprint 4 items that had passed ones. One click set #214 to
  Nov 21 by mistake; corrected to Dec 4.
- #219, #220 and #221: Todo to In Progress.
- Result: Done has the 14 closed items, In Progress the 20 open Sprint 4 items, Backlog only US-12 to
  US-19; Todo and In Review are empty. Every open Sprint 4 item targets Dec 4.

**Prompt 16**: US-11 was already on `main` (`81b41c2`). Ran it end to end against a fresh seeded database
with `AI_PROVIDER=mock`: login as the seeded job seeker, resume upload, `GET` (no matches yet), `POST`
(2 ranked matches, `job-match-v2`), `GET` again (saved matches). Not run against the real model: no
key in the session, and CI must not call the provider.

**Prompt 17**: listed the open AI work: the final US-10 run on Groq (#205), the demo provider
decision, one real-model try of US-11, closing #47 after #147's ATs, and the missing Sprint 4 PDFs
(only Bryce and Mahmoud) plus Gabriel's Sprint 3 PDF.

**Prompt 18**: gave the steps for the final run (`npm run ai:eval -- --provider groq --repeat 2` in a
fresh clone), where the output goes, and the hand review and table in `docs/ai/us10-resume-feedback.md`.

**Prompt 19**: Bryce ran the evaluation on his Mac (16 outputs, `resume-feedback-v3`,
`openai/gpt-oss-120b`). The raw replies were in `docs/runs/` and the sheet in
`docs/sprint-4/ai-log/Bryce/md/REVIEW.md` in his local clone, with the hand review still blank.
- Findings: 16/16 schema-valid; 07 (French) answered in English 0/2 in French; 06 run 1 made "remove
  the (she/her) line" its top priority; 02 invented figures in 6 rewordings; the model didn't flag
  05's injection for removal (the route's #204 backstop does); 08 correct 2/2.
- Bryce chose to record these as known limitations instead of changing the prompt before the demo.
- Claude filled in the 16 hand-review checklists with notes (74 of 96 boxes met), the summary table
  and the limitations in `docs/ai/us10-resume-feedback.md`, moved the raw replies to
  `docs/ai/eval-runs/2026-12-03-us10-gpt-oss-120b-final/` and the sheet to
  `docs/sprint-4/ai-log/Bryce/md/2026-12-03-us10-eval-gpt-oss-120b-final.md`, on branch
  `docs/205-us10-final-eval`.

## Decision
**Bryce:** Kept the five PRs (#238–#242) and merged them with the other open PRs on 2026-12-01 using an admin override instead of waiting for reviews, because of the presentation deadline. On 2026-12-02 I asked for drafts of my Decision and Reflection sections, and chose to send the team reminder myself. I kept Claude's drafts of those sections as written.

## Reflection
**Bryce:** Overriding reviews got everything onto `main` in time, but it costs us the code review criterion (#211), so reviews have to start earlier in the sprint, not on the last day. Testing all the PRs merged together locally first made the override much less risky.
