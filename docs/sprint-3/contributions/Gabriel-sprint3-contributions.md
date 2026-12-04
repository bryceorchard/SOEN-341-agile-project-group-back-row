# Contribution Log — Sprint 3 — (Member Name)

## Task Summary

| Task Done | Issue # | Hrs Spent | Date Started | Task Jump |
| :--- | :--- | :--- | :--- | :--- |
| Recruiter Dashboard | #45 | 11.50 Hours | 2026-11-10 | [Jump to Task](#task-1---recruiter-dashboard-part-1) |
| View Job Details | #72 | 4.25 Hours | 2026-10-23 | [Jump to Task](#task-2---view-job-details) |
| AI-Assisted Resume Feedback UI | #47 | 5.50 Hours | 2026-11-19 | [Jump to Task](#task-3---ai-assisted-resume-feedback-ui) |

## Task #1 - Recruiter Dashboard
**Associated Issue:** [#131]([https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/131])

**Summary of Work:**
- Enhanced the recruiter dashboard to display job status (`open`, `closed`, `archived`), application deadline, and application counts broken down by status.
- Added an Active / Archived toggle to switch cleanly between current and archived postings.
- Implemented Archive and Restore actions with a confirmation prompt to prevent accidental status changes.
- Linked each posting to its applicants list, with clickable status counts that open the applicants view pre-filtered by the selected status.
- Wrote acceptance tests for all new dashboard interactions and verified that `npx ng test` and `npx ng build` complete successfully in CI.
- Implemented acceptance tests for all dashboard and permission requirements and verified that CI jobs (`npx ng test` and `npx ng build`) complete successfully.

## Task #2 - View Job Details
**Associated Issue:** [#80]([https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/80])

**Summary of Work:**
- Created the Job Details page to display full information for an individual job posting.
- Linked entries on the Job Listings page directly to their corresponding Job Details page.
- Added acceptance tests covering navigation and rendering, and ensured `npx ng test` and `npx ng build` pass in CI.

## Task #3 - AI-Assisted Resume Feedback UI
**Associated Issue:** [#140]([https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/140])

**Summary of Work:**
- Designed and built the initial UI components for the AI-assisted resume feedback feature.
- Implemented acceptance tests for the UI requirements and confirmed that CI jobs (`npx ng test` and `npx ng build`) pass.
