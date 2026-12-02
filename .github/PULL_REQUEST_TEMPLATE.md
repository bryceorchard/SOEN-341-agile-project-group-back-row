## Summary

<!-- What does this PR do and why? -->

## Linked issue

Closes #

## Type of change

- [ ] Feature
- [ ] Fix
- [ ] Docs
- [ ] Chore / tooling / CI
- [ ] Tests

## How to test

<!-- Steps for a reviewer to verify this locally. -->

## Definition of Done

- [ ] Acceptance criteria in the linked issue are met
- [ ] At least one approving review; all conversations resolved
- [ ] CI is green (`backend` and `frontend` jobs)
- [ ] `npm run lint` passes in `backend/` and `frontend/`
- [ ] Tests added/updated for new behaviour (where applicable)
- [ ] Docs updated (README / docs / comments) where relevant
- [ ] AI assistance (if any) logged under `docs/sprint-N/ai-log/<Name>/`

## Notes for reviewers

<!-- Anything reviewers should focus on, or known limitations. -->

## Reviewer checklist

<!-- For the reviewer, not the author (#211). Check each area, then leave written comments on the
diff: at least one per area that needs a change, or a short note on what you checked. An approval
with no comments doesn't count as a review. -->

- [ ] **Correctness:** does what the linked issue's acceptance criteria say; edge cases and error paths are handled
- [ ] **Maintainability:** readable, follows the coding standards in `docs/CONTRIBUTING.md`, no duplicated or dead code
- [ ] **Security:** new routes check auth and ownership, input is validated, SQL is parameterized, no secrets or personal data in code or logs
- [ ] **Performance:** no query or request per list item, no unbounded loops, reads or result sets
- [ ] **Testing:** new behaviour has tests that would fail without the change; CI is green
- [ ] **Documentation:** README, API docs and comments match the change; AI use is logged
