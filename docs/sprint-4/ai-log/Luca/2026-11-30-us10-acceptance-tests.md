# AI Interaction Log

**Author:** Luca
**Date:** 2026-11-30
**AI Tool:** Claude (Cowork)

## Task / Prompt
Summary: Pasted the US-10 acceptance-test issue (#147, AI resume feedback) and asked for automated tests.

## Purpose of AI Use
Testing (test design and generation)

## Context / Findings
- A teammate's `us10-acceptance.test.js` already covered backend AT-3 and AT-4, so it was left unchanged.
- CI must never call the real AI service.

## AI Output / Actions
- `backend/test/us10-feedback-acceptance.test.js` (2): structured feedback (AT-1) and saved feedback with no new AI call (AT-2), using the mock provider and a call-counting fake.
- `frontend/src/app/us10-acceptance.spec.ts` (6): all five ATs on the Profile page, including the privacy notice.

## Validation
- Ran both full suites locally; all passing. All tests use the mock provider, so no API key is needed.

## Decision
Accepted. The real-provider re-run for Sprint 4 (#215) stays a manual demo.

## Reflection
Counting the fake provider's calls was a simple way to prove AT-2 (no new AI request).

Files: `us10-feedback-acceptance.test.js` (2), `us10-acceptance.spec.ts` (6)
