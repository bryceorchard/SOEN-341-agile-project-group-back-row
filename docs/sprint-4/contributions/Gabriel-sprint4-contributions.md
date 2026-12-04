# Contribution Log — Sprint 4 — (Member Name)

## Task Summary

| Task Done | Issue # | Hrs Spent | Date Started | Task Jump |
| :--- | :--- | :--- | :--- | :--- |
| AI Resume Feedback UI | #47 | 9.25 Hours | 2026-11-19 | [Jump to Task](#task-1---ai-resume-feedback-ui) |
| Save and Favourite Jobs | #40 | 5.50 Hours | 2026-11-29 | [Jump to Task](#task-2---save-and-favourite-jobs) |

## Task #1 - AI Resume Feedback UI
**Associated Issue:** [#140]([https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/140])

**Summary of Work:**
- Added a "Get AI feedback" action to each resume in the profile page's resume list, accompanied by a brief notice informing the user that their resume text is sent to an AI service.
- Implemented full asynchronous request handling, including a loading state (accounting for multi-second response times), an error state, and a "Regenerate" option.
- Built the structured feedback display showing the overall summary, strengths, section-by-section improvements with priority levels, suggested rewordings, and the generation timestamp.
- Added support for reopening previously saved feedback directly without triggering a new API request.
- Implemented acceptance tests for all UI states and feedback display requirements, and verified that CI jobs (`npx ng test` and `npx ng build`) pass.

## Task #2 - Save and Favourite Jobs
**Associated Issue:** [#40]([https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/40])

**Summary of Work:**
- Implemented save and unsave functionality allowing users to bookmark job postings.
- Built the Saved Jobs list UI for viewing and managing favourited postings.
- Connected each saved job entry to open its corresponding Job Details page when clicked.
- Wrote acceptance tests covering saving, unsaving, and navigation, and confirmed that `npx ng test` and `npx ng build` succeed in CI.
