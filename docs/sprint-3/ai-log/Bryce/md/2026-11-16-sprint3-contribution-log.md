# AI Interaction Log

**Author:** Bryce
**Date:** 2026-11-16
**AI Tool:** Claude (Cowork)
**chat url:** <https://claude.ai/code/session_01FY2WCSGZqbibTWpDkqqZN1>

## Task / Prompt
"Can you checkout the contribution branch and add my sprint 3 contributions please?"

## Context / Findings
- Remote branches: `Refactor-Proposal`, `Sprint-3/Contribution`, `feature-application-analytics-and-history`, `main`.
  `Sprint-3/Contribution` (head `a3584e2`) holds Zohair's `docs/ContributionLog/Sprint 3/Zohair-sprint3-contribution.md`
  and is behind `main` (`dd31109`). It has no PR.
- Folder name: the branch uses `Sprint 3/` (with a space). #151 and the README tree (#184) say `Sprint3/`.
  Bryce's log was put next to Zohair's so the branch stays consistent.
- Format taken from `contribution-template.md` and Bryce's Sprint 2 log.
- Sources: the Sprint 3 milestone issues assigned to Bryce (#134, #141, #148, #149), Bryce's PRs since 2026-10-30
  (#162, #163, #172, #179, #181, #183–#187), his reviews, merges and commits on teammates' PRs (#157–#188),
  and his Sprint 3 AI logs in `AI-log/Bryce/md/`, all read with `gh api` (REST).
- Hours are estimates from the AI logs and PR timestamps, not tracked time. Bryce should check them.

## AI Output / Actions
- Cloned the repo and checked out `Sprint-3/Contribution`.
- Added `docs/ContributionLog/Sprint 3/Bryce-sprint3-contribution.md`: summary table (11 tasks, 26.25 h)
  and one section per task with links to issues, PRs, commits and AI logs.
- Added this log on the same branch and pushed. No PR opened, no merge of `main` into the branch.

## Decision
<!-- Draft by Claude (2026-12-02) from this log and the repo history. Rewrite in your own words before the PDF goes on main. -->
**Bryce:** Kept the contribution file (11 tasks, 26.25 h). It reached `main` with the docs restructure in #166.

## Reflection
<!-- Draft by Claude (2026-12-02) from this log and the repo history. Rewrite in your own words before the PDF goes on main. -->
**Bryce:** Linking every task to its issue, PR and commits made the log easy to check, but I should fill it in during the sprint instead of at the end.
