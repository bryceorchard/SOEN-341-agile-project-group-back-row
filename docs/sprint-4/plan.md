# Sprint 4 Plan — CareerConnect

**Sprint window:** 2026-11-25 → 2026-11-30 · **Evaluation:** Mon 2026-11-30, in the lab, directly from the GitHub repository · **Prepared by:** Bryce (Scrum lead) · **As of:** 2026-11-25

The per-issue work plan (Issue #, Title, Type, Responsible, Start, Target, Priority, Status) is the
[ranked backlog](#ranked-backlog-work-plan) below. The same items, fields and dates are on the
[Sprint 4 project](https://github.com/users/bryceorchard/projects/9): **Timeline** shows every Sprint 4 item
between its Start and Target date with the milestone as a marker, **Prioritized backlog** groups open items by
priority, and **Board** is the status board. Every Sprint 4 issue is on the
[`Sprint 4` milestone](https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/milestone/5) and has
the `sprint-4` label.

## Sprint goal

Finish and validate everything for the final evaluation, as the Sprint 4 handout asks:

1. **All core features finalized, integrated and tested** (handout Features 1–5). The only gap is the US-21
   analytics and history page (#135).
2. **Feature 6, two features that make CareerConnect unique:** finish and validate US-10 AI resume feedback
   (#47), and build one team-proposed feature that is not AI (US-23, #199). The handout asks for "at least two
   innovative AI-enhanced features"; on 2026-11-25 the prof clarified that the second one is this non-AI unique
   feature. The team picks it on the call today, and the TA must approve it before anyone builds it (#200).
3. **Quality and maintenance:** reorganized repository (#206), coding standards and lint in CI (#207), static
   analysis in CI with a findings report and fixes linked to it (#208–#210), and a review on every PR (#211).

Alongside: acceptance and unit tests for all Sprint 4 work, a green CI pipeline, minutes, contribution logs,
the AI usage log, a Sprint 4 PDF per member, the summary report and the final demo.

## Where we are (2026-11-25)

- **`main` is at `3e079fa`.** Backend 162/162 and frontend 151/151 (26 files) pass locally; both CI jobs passed
  on the last push to `main`.
- **Features 1–4 are done** (Sprints 1–3). **Feature 5:** notifications and reminders are merged (#158, #164);
  the analytics backend is merged (#179) but there is no analytics or history page yet (#135, not started).
- **US-10 works end to end:** backend (#165), UI (#193, #197), prompt and evaluation (#162, #181). Left:
  acceptance tests #147 (AT-3 and AT-4 automated in #194), the open items from the evaluation, and the
  validation write-up the handout now asks for (section 5.4).
- **The unique feature isn't picked yet.** The 2026-11-12 meeting had tentatively chosen AI job recommendation
  (US-11, #54) as a second AI feature. The prof has since said the second Feature 6 slot is the non-AI unique
  feature, so US-11 stays in the backlog.
- **Quality:** no linter and no static analysis on `main`. Coverage already shows in both CI jobs (#187). The
  repository reorganization proposal is PR #166 (docs part pushed, waiting for a review).
- **Sprint 3 leftovers:** five process issues are still open (see
  [Carried over from Sprint 3](#carried-over-from-sprint-3)).

## How the backlog is prioritized

The Sprint 4 handout grades the sprint as follows. Priority follows the points at stake and what blocks them.

| Criterion (weight)                    | What earns it                                                           | Issues                                    |
| ------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------- |
| Features implementation (20)          | Features 1–6 on `main`: US-10 validated; US-23 approved and built       | #47, #128, #135, #199, #200, #202–#205    |
| Contribution by team members (10)     | Every member owns feature or quality work with visible commits and PRs | See [Team capacity](#team-capacity)       |
| Acceptance/unit tests (10)            | ATs for every Sprint 4 story, verified on `main`; unit tests for all code | #144, #147, #212–#215                   |
| Continuous integration pipeline (10)  | Tests, lint and static analysis in CI, green on `main`; no real AI calls | #207, #208, #214                         |
| Repository organization (5)           | Code, tests, docs, minutes, AI logs, config and workflows separated     | #206                                      |
| Code review (10)                      | Every Sprint 4 PR reviewed by someone else, with written comments       | #211                                      |
| Coding standards (5)                  | Written standard plus a linter that enforces it                         | #207                                      |
| Meeting minutes (5)                   | All Sprint 4 minutes in the repo                                        | #218                                      |
| Static analysis and maintenance (10)  | Tool in CI, findings documented, fixes linked to the report             | #208, #209, #210                          |
| Detailed contribution/AI logs (5)     | One contribution log and one Sprint 4 AI-log PDF per member             | #217, #219                                |
| Project management (10)               | Board, backlog, plan and assignments kept current                       | #216                                      |

Not graded directly but required for the evaluation: the summary report (#220) and the demo (#221).

**Priority levels** (board field):

- **P0:** needed for the Sprint 4 evaluation on Mon 2026-11-30.
- **P1:** Sprint 3 carry-overs to close out.
- **P2:** Sprint 4 improvements, cut first if time runs out (#204).
- **P3:** backlog, not planned.

## Timeline

Five days from planning to the lab. Backend and frontend overlap: frontend tasks build against the API contract
in their backend issue and stub it until it merges.

| Date       | Milestone                                                                                                   |
| ---------- | ----------------------------------------------------------------------------------------------------------- |
| Wed Nov 25 | Plan, issues and board (#216); AI-log reminder (#217); team call picks the unique feature (#200)            |
| Thu Nov 26 | TA approval for US-23 (#200); US-23 API contract in #202; repository move merged (#206); lint in CI (#207); first static-analysis report (#208) |
| Fri Nov 27 | US-23 backend merged (#202); US-23 ATs final (#212, #213); US-10 hardening if time allows (#204); contribution-log reminder (#219) |
| Sat Nov 28 | **Feature freeze:** US-23 frontend (#203), analytics page (#135); static-analysis fixes merged (#209, #210) |
| Sun Nov 29 | ATs verified on `main` plus a regression pass (#215); CI green (#214); final static-analysis report (#208); US-10 validation (#205); logs, PDFs, summary report (#217, #219, #220); demo dry run (#221) |
| Mon Nov 30 | Lab evaluation                                                                                              |

The `Sprint 4` milestone shows as "due by November 29" in GitHub's UI (it stores midnight UTC on the 30th),
which matches the plan: everything is merged by the end of Sunday.

## Critical path

1. **US-23 needs TA approval before any code.** Pick it on today's call, send it to the TA in writing tonight,
   and confirm on Thursday at the latest (#200). Then approval → backend (#202, contract first) → frontend
   (#203), with the ATs (#213) written alongside.
2. **Repository move first** (#206, Thu). It moves `frontend/CareerConnect/` to `frontend/`, so every frontend
   branch rebases once. It has to land before the feature PRs open, not after.
3. **Lint before static-analysis fixes.** #207 sets the rules and fixes or disables existing violations; #208
   runs the analysis; #209 and #210 fix what's left, so nothing is fixed twice.
4. **Review every PR** (#211). No merge without an approving review from someone else.
5. **Verify on `main`, not on branches** (#215), then the demo (#221). CI must never call the real AI
   service (#214).

## Ranked backlog (work plan)

Open Sprint 4 issues in priority order, then by target date.

| Rank | Issue | Title | Type | Responsible | Start | Target | Priority | Status |
| :--: | :---: | ----- | ---- | ----------- | ----- | ------ | :------: | ------ |
| 1 | #200 | [Task] Requirements: Pick the unique non-AI feature, write it up and get TA approval (US-23) | Task | Zohair + Bryce | Wed Nov 25 | Thu Nov 26 | P0 | Todo |
| 2 | #206 | [Task] Repo: Reorganize the repository structure (#166) | Task | Gene + Bryce | Wed Nov 25 | Thu Nov 26 | P0 | Todo |
| 3 | #207 | [Task] Process: Coding standards + ESLint in CI | Task | Bryce | Wed Nov 25 | Thu Nov 26 | P0 | Todo |
| 4 | #212 | [Task] Requirements: Finalize Sprint 4 user stories, tasks and acceptance tests | Task | Zohair | Wed Nov 25 | Fri Nov 27 | P0 | Todo |
| 5 | #202 | [Task] Backend: Team-proposed unique feature (US-23) | Task | Set on the call | Thu Nov 26 | Fri Nov 27 | P0 | Todo |
| 6 | #199 | US-23: Team-proposed unique feature (non-AI, to be picked 2026-11-25) | User Story | Zohair + Bryce | Wed Nov 25 | Sat Nov 28 | P0 | Todo |
| 7 | #128 | US-21: Application analytics and history dashboard | User Story | Bryce + Gene | Wed Nov 25 | Sat Nov 28 | P0 | Todo |
| 8 | #135 | [Task] Frontend: Application analytics + history dashboard (US-21) | Task | Gene | Wed Nov 25 | Sat Nov 28 | P0 | Todo |
| 9 | #203 | [Task] Frontend: Team-proposed unique feature (US-23) | Task | Set on the call | Thu Nov 26 | Sat Nov 28 | P0 | Todo |
| 10 | #209 | [Task] Quality: Fix static-analysis findings — backend | Task | Mahmoud | Fri Nov 27 | Sat Nov 28 | P0 | Todo |
| 11 | #210 | [Task] Quality: Fix static-analysis findings — frontend | Task | Gabriel | Fri Nov 27 | Sat Nov 28 | P0 | Todo |
| 12 | #205 | [Task] AI: Final validation of AI resume feedback (US-10) | Task | Bryce | Thu Nov 26 | Sun Nov 29 | P0 | Todo |
| 13 | #47 | US-10 [AI-Generated]: AI-assisted resume feedback | User Story | Gabriel + Bryce + Mahmoud + Zohair | Wed Nov 25 | Sun Nov 29 | P0 | In Progress |
| 14 | #208 | [Task] DevOps: Static analysis in CI + analysis report | Task | Luca | Wed Nov 25 | Sun Nov 29 | P0 | Todo |
| 15 | #213 | Acceptance tests: US-23 team-proposed unique feature | Acceptance Test | Zohair + Luca | Wed Nov 25 | Sun Nov 29 | P0 | Todo |
| 16 | #144 | Acceptance tests: US-21 Application analytics and history dashboard | Acceptance Test | Zohair + Luca | Wed Nov 25 | Sun Nov 29 | P0 | Todo |
| 17 | #147 | Acceptance tests: US-10 AI resume feedback (Sprint 3 slice) | Acceptance Test | Zohair + Luca | Wed Nov 25 | Sun Nov 29 | P0 | Todo |
| 18 | #214 | [Task] QA: Unit tests for all Sprint 4 code + CI upkeep | Task | Luca | Wed Nov 25 | Sun Nov 29 | P0 | Todo |
| 19 | #215 | [Task] QA: Automate and verify Sprint 4 acceptance tests + regression of Features 1–5 | Task | Luca | Fri Nov 27 | Sun Nov 29 | P0 | Todo |
| 20 | #217 | [Task] AI Usage Log + Sprint 4 PDF reports (all members) | Task | Bryce | Wed Nov 25 | Sun Nov 29 | P0 | Todo |
| 21 | #219 | [Task] Detailed contribution log (Sprint 4) | Task | Gene | Fri Nov 27 | Sun Nov 29 | P0 | Todo |
| 22 | #220 | [Task] Sprint 4 summary report | Task | Gene | Sat Nov 28 | Sun Nov 29 | P0 | Todo |
| 23 | #221 | [Task] Sprint 4 final demo preparation | Task | Luca | Sat Nov 28 | Sun Nov 29 | P0 | Todo |
| 24 | #211 | [Task] Process: Code review on every Sprint 4 PR | Task | Bryce | Wed Nov 25 | Mon Nov 30 | P0 | Todo |
| 25 | #216 | [Task] Sprint 4 planning + work plan + board | Task | Bryce | Wed Nov 25 | Mon Nov 30 | P0 | In Progress |
| 26 | #218 | [Task] Meeting minutes for Sprint 4 | Task | Gene | Wed Nov 25 | Mon Nov 30 | P0 | Todo |
| 27 | #204 | [Task] Backend: Harden AI resume feedback — injected text and PDF columns (US-10) | Task | Mahmoud | Thu Nov 26 | Fri Nov 27 | P2 | Todo |

The US-23 issues #202, #203 and #213 are placeholders (first created for US-11). They get renamed, filled in and
assigned after the TA approves the feature (#200).

Every task and AT issue is linked as a sub-issue of its story:

| Story | Sub-issues |
| ----- | ---------- |
| #47 US-10 | #139, #140, #141 (closed in Sprint 3), #147, #204, #205 |
| #128 US-21 | #134 (closed in Sprint 3), #135, #144 |
| #199 US-23 | #200, #202, #203, #213 |

### Carried over from Sprint 3

- **Moved to Sprint 4** (milestone and `sprint-4` label; the `sprint-3` label stays): #47 and #147 (US-10 was
  always planned to finish in Sprint 4), #128, #135 and #144 (the analytics page is part of Feature 5).
- **Still on the Sprint 3 milestone:** #149 (AI-log PDFs), #151 (contribution logs), #154 (unit tests + CI),
  #155 (AT verification) and #156 (demo). They were Sprint 3 deliverables. They are on the board with
  Sprint = "Sprint 3" and Priority P1, to be closed out as part of #216.
- **Backlog:** #40 and #54–#62 are on the board with Sprint = "Backlog" and Priority P3. That includes US-11 AI job
  matching (#54), which is not in Sprint 4 (see [Sprint goal](#sprint-goal)).

## Unique feature shortlist

For the team call on Wed 2026-11-25. US-23 is one of the two Feature 6 features, so it carries the same weight
as US-10 and should be what makes CareerConnect stand out. The handout requires TA approval before it is built,
and the sprint leaves Friday and Saturday to build it. What makes a candidate fit:

- **Not AI**, and different from Features 1–5 in the handout.
- **Sized for two days:** one backend task (#202) and one frontend task (#203), no new external service. With
  US-11 out of the sprint, Mahmoud and Gabriel have room for an M–L feature.
- **Reuses what's on `main`:** applications, status history, notifications, postings.
- **Easy to demo** in a minute and to cover with two or three acceptance tests.

| Candidate | What it is | Builds on | Size | Notes |
| --------- | ---------- | --------- | :--: | ----- |
| US-18 Application goal and streak tracker (#61) | Job seeker sets a weekly application goal; progress bar and streak | Applications, analytics stats (#134) | S–M | Fits next to the analytics page (#135) |
| US-14 Skill trend tracker (#57) | Most-requested skills, counted from open postings with a fixed keyword list | Postings | M | Non-AI by design (keyword counts); no seed data needed beyond postings |
| US-17 Company profile card (#60) | Recruiter adds company name, logo URL, website and "About us"; shown on postings | Profiles, postings | M | Schema change on profiles |
| US-13 Offer comparison (#56) | Compare base pay, bonus and equity for two or more offers | Nothing (stand-alone) | S | Mostly frontend; weak link to the rest of the app |
| US-04 Save and favourite postings (#40) | Bookmark postings and list them | Postings | S | Common in job sites, so less "unique" |
| New: follow-up notes and reminders | Private notes on an application plus a follow-up date that creates a reminder | Applications, notifications, reminders (#137) | S–M | Reuses the reminder job from Sprint 3 |

US-15 (message templates, #58) and US-19 (interview hours, #62) depend on messaging or interview scheduling,
which the app doesn't have, so they need more than two days.

## Team capacity

Six members, one meeting a week plus Discord, over a five-day window. Sprint 4 is graded individually, so every
member owns at least one feature or quality task with its tests, on top of their role.

| Member  | Role                 | Feature work                                              | Quality work                                     | Role work                                                    |
| ------- | -------------------- | --------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------ |
| Bryce   | Scrum lead / process | US-10 validation (#205)                                   | Coding standards + lint (#207); repo move with Gene (#206) | Plan + board (#216), AI logs + PDFs (#217), code review (#211), US-23 approval with Zohair (#200) |
| Mahmoud | Backend              | US-23 backend (#202, proposed); US-10 hardening (#204, P2) | Backend static-analysis fixes (#209)             | Backend reviews                                              |
| Gabriel | Frontend / UI        | US-23 frontend (#203, proposed)                           | Frontend static-analysis fixes (#210)            | Frontend reviews, UI consistency                             |
| Luca    | Integration & QA     | —                                                         | Static analysis in CI (#208), unit tests + CI (#214) | AT verification + regression (#215), demo (#221)         |
| Gene    | Documentation        | Analytics and history page (#135)                         | Repository move (#206)                           | Minutes (#218), contribution logs (#219), summary report (#220) |
| Zohair  | Requirements         | US-23 backend with Mahmoud (#202, proposed)               | —                                                | Pick + TA approval (#200), finalize ATs (#212), ATs with Luca (#213, #144, #147) |

US-23 owners are set on the call; the split above is a proposal. #202 and #203 are unassigned until then.

## Effort estimation

T-shirt sizing (S ≈ ≤ 2 h, M ≈ half a day, L ≈ a full day or more):

| Item                                                                  | Size |
| --------------------------------------------------------------------- | :--: |
| #200 Pick US-23, write it up, TA approval                             |  S   |
| #202 US-23 backend (after approval)                                   | M–L  |
| #203 US-23 frontend (after approval)                                  |  M   |
| #204 US-10 injected text + PDF columns                                |  M   |
| #205 US-10 final validation                                           |  M   |
| #135 Analytics and history page                                       |  L   |
| #206 Repository move                                                  |  L   |
| #207 Coding standards + ESLint in CI                                  |  M   |
| #208 Static analysis in CI + report                                   |  M   |
| #209, #210 Static-analysis fixes                                      |  M   |
| #212, #213 Finalize stories and US-23 ATs                             |  S   |
| #214, #215 Unit tests, AT verification, regression                    |  M   |
| #211, #216–#221 Reviews, plan, logs, minutes, report, demo            |  M   |

## Risks and mitigations

| Risk                                                                  | Impact                                     | Mitigation                                                                                          |
| --------------------------------------------------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| Five-day sprint                                                       | Features unfinished at the lab             | Feature freeze Sat Nov 28; P2 (#204) is cut first; frontend builds against the contract              |
| TA approval for US-23 arrives late                                    | Feature can't be built in time             | Send it in writing tonight; pick a small feature; confirm by Thu Nov 26                             |
| Repository move conflicts with open branches                          | Lost work, broken CI                       | Merge it first (Thu); one `git mv` PR; announce it; everyone rebases once                           |
| Static analysis reports many findings                                 | Fixes break features, or run out of time   | Bugs and vulnerabilities first; "won't fix" with a reason is allowed; tests run on every fix         |
| AI provider rate limit (free Groq plan, about 2 requests a minute for the team) | Demo or evaluation runs fail      | Mock provider as fallback; saved results shown without new calls; plan the demo order (#205, #221)  |
| US-23 is too small to stand as a Feature 6 feature                    | Features implementation points lost        | Pick one that uses the app's own data and has a visible result; confirm the scope with the TA (#200) |
| Resume text sent to an external AI service (US-10)                    | Privacy question at the evaluation         | Notice before every request; contact details removed; documented in #205                            |
| Reviews become rubber stamps                                          | Code Review points lost                    | Reviewer checklist in the PR template; written comments required (#211)                             |
| Logs, PDFs and the report left to Sunday                              | Up to 10 points                            | Reminders on Wed Nov 25 and Fri Nov 27; per-member checklists in #217 and #219                      |
| Admins can bypass branch protection                                   | PRs merged without review                  | Every PR gets one approval before merge, including the Scrum lead's                                 |

## Definition of Ready / Done

See [CONTRIBUTING.md](../CONTRIBUTING.md) for the DoR and DoD the team works to. #207 adds "lint passes" and #211
adds the reviewer checklist. Each Sprint 4 task issue lists its own Definition of Done (unit tests, CI green,
reviewed PR).

## Sprint 4 pull requests and reviews (#211)

Every PR opened since the Sprint 3 evaluation (2026-11-17 onward), with the member who approved it. Closed
without merging: #189, #195. Taken from the GitHub API on 2026-12-02.

**9 of 37 merged PRs have an approving review from another member.** The other
28 were merged by the repository owner without an approval: the Sprint 3 wrap-up
on 2026-11-17, Bryce's own PRs during the sprint, and on 2026-12-01 (Toronto time; 2026-12-02 UTC) the 19 PRs that were still open
(#222, #227–#244, including teammates' #236, #237 and #244), squash-merged with an admin override because
of the presentation deadline. Before any of those 19 was merged, all of them were merged together locally
and the full test suites, lint and build passed (see
`docs/sprint-4/ai-log/Bryce/md/2026-11-30-sprint4-assigned-issues.md`). Teammates can still review them
after the merge.

| PR | Title | Author | Merged (UTC) | Approved by |
| --- | --- | --- | --- | --- |
| #183 | AI log: review of remaining Sprint 3 work | Bryce | 2026-11-17 | — |
| #184 | Docs: README features for Sprint 3, fix minutes file name | Bryce | 2026-11-17 | — |
| #185 | Docs: Sprint 3 plan | Bryce | 2026-11-17 | — |
| #186 | AI log: Gene's Sprint 2 and Sprint 3 PDFs | Bryce | 2026-11-17 | — |
| #187 | CI: show test coverage in the backend and frontend jobs (#154) | Bryce | 2026-11-17 | — |
| #188 | 12-11-2026 Minutes | Gene | 2026-11-17 | Bryce |
| #190 | Add Luca's contribution logs (Sprints 1–3) and AI logs | Luca | 2026-11-17 | Bryce |
| #191 | Gene ai logs | Gene | 2026-11-17 | Bryce |
| #192 | 12-11-2026 Minutes | Gene | 2026-11-17 | Bryce |
| #193 | us-10 \| issue #140: ai resume feedback working end to end with the mo… | Gabriel | 2026-11-19 | Mahmoud |
| #194 | Backend acceptance tests: US-10 AT-3 and AT-4 (#147) | Mahmoud | 2026-11-19 | Bryce |
| #196 | AI log: entries for the #193 pairing fix and #194 acceptance tests | Mahmoud | 2026-11-20 | Zohair |
| #197 | Frontend: finish AI resume feedback UI (#140) | Bryce | 2026-11-20 | — |
| #198 | AI log: backend setup failing on Node 26 | Bryce | 2026-11-20 | — |
| #222 | Docs: Sprint 4 plan and AI log (#216) | Bryce | 2026-12-02 | — |
| #223 | Chore: flatten frontend/ and use one Node version (#206) | Bryce | 2026-11-26 | — |
| #224 | Add SonarQube Cloud static analysis to CI and report template | Luca | 2026-11-27 | Bryce |
| #225 | AI log: US-23 sub-issue rewrites (#199) | Bryce | 2026-11-27 | — |
| #226 | Feature application analytics and history | Gene | 2026-11-27 | Bryce |
| #227 | AI log: #208 reopened after #224 closed it | Bryce | 2026-12-02 | — |
| #228 | Docs: first static analysis report (#208) | Bryce | 2026-12-02 | — |
| #229 | Fix: explicit sort compare functions (S2871, static analysis D4) | Bryce | 2026-12-02 | — |
| #230 | Fix: one-line logging of AI errors (S5145, static analysis D3) | Bryce | 2026-12-02 | — |
| #231 | Fix: linear-time email regex (S8786, static analysis D6) | Bryce | 2026-12-02 | — |
| #232 | Fix: linear-time regexes in the AI module (S8786, static analysis D7) | Bryce | 2026-12-02 | — |
| #233 | Fix: label every form control (InputWithoutLabelCheck, S6853, static analysis D8) | Bryce | 2026-12-02 | — |
| #234 | Fix: image role on the chart wrapper, not the canvas (S6843, static analysis D10) | Bryce | 2026-12-02 | — |
| #235 | CI: npm ci --ignore-scripts (S6505, static analysis D1/D2) | Bryce | 2026-12-02 | — |
| #236 | Docs minutes updates | Gene | 2026-12-02 | — |
| #237 | US-21 acceptance tests (#144) | Luca | 2026-12-02 | — |
| #238 | Chore: ESLint in backend and frontend, coding standards, lint in CI (#207) | Bryce | 2026-12-02 | — |
| #239 | Docs: reviewer checklist and reviewers by area (#211) | Bryce | 2026-12-02 | — |
| #240 | US-23 Blind Resume Mode: backend (#202) | Bryce | 2026-12-02 | — |
| #241 | US-23 Blind Resume Mode: frontend (#203) | Bryce | 2026-12-02 | — |
| #242 | US-10 final validation: French and not-a-resume fixtures, 5.4 docs (#205) | Bryce | 2026-12-02 | — |
| #243 | AI log: Sprint 4 assigned issues and the 2026-12-01 merge | Bryce | 2026-12-02 | — |
| #244 | US-10 acceptance tests (#147) | Luca | 2026-12-02 | — |
| #245 | Backend: harden AI resume feedback, AI job-matching, link #209's fixes | Mahmoud | open | — |
| #246 | AI log: 2026-12-02 remaining-work check | Bryce | open | — |
