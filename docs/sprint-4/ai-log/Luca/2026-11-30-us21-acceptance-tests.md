# AI Interaction Log

**Author:** Luca
**Date:** 2026-11-30
**AI Tool:** Claude (Cowork)

## Task / Prompt
Summary: Pasted the US-21 acceptance-test issue (#144) and asked for automated tests citing each AT.

## Purpose of AI Use
Testing (test design and generation)

## Context / Findings
- #144: job seeker application analytics and status history (#134, #135 now on main).
- The frontend had moved from `frontend/CareerConnect/` to `frontend/`.

## AI Output / Actions
- `backend/test/us21-acceptance.test.js` (5): status breakdown adding up to the total, activity metrics over several weeks, history in date order, empty account, and access control.
- `frontend/src/app/us21-acceptance.spec.ts` (6): status table, metric tiles and weekly chart, expanding a history, empty state, refused history and route guard.
- Commit summary, PR description and citation lines for the issue.

## Validation
- Ran both full suites locally: backend 162 → 167, frontend 165 → 171, all passing; CI ran on the PR.

## Decision
Accepted.

## Reflection
Setting dates directly in the test database made the 7/30-day and weekly-chart checks deterministic.

Files: `us21-acceptance.test.js` (5), `us21-acceptance.spec.ts` (6)
