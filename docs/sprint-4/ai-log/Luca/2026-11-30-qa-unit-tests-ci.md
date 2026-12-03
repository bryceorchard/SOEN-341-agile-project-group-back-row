# AI Interaction Log

**Author:** Luca
**Date:** 2026-11-30
**AI Tool:** Claude (Cowork)

## Task / Prompt
Summary: Pasted my Sprint 4 QA task (unit tests for all code, run automatically in CI) and asked for help with it.

## Purpose of AI Use
QA audit

## Context / Findings
- Requirements: list unit tests per feature, keep coverage visible, no real AI key in CI, fix flaky tests.

## AI Output / Actions
- Listed the unit tests per Sprint 4 feature (US-10, US-21) with counts.
- Coverage per file: backend 98.4% lines, frontend 96.7%; flagged two dev scripts that SonarQube counts as 0%.
- A status comment for the issue and a checklist to use before approving each Sprint 4 PR.

## Validation
- Ran the backend suite 5 times and the frontend suite 4 times: all green, so no flaky tests found.
- Checked that every AI test uses the mock or an injected fake provider.

## Decision
Accepted.

## Reflection
Running the suites several times in a row is a cheap way to check for flaky tests.

Files: None (issue comment)
