# Contribution Log — Sprint 2 — (Member Name)

## Task Summary

| Task Done | Issue # | Hrs Spent | Date Started | Task Jump |
| :--- | :--- | :--- | :--- | :--- |
| Register and Manage Profile | #38 | 12.50 Hours | 2026-10-20 | [Jump to Task](#task-1---register-and-manage-profile) |
| Search and Filter Job Postings | #X39 | 6.75 Hours | 2026-10-20 | [Jump to Task](#task-2---search-and-filter-job-postings) |
| Upload and Manage Resumes | #42 | 14.25 Hours | 2026-10-20 | [Jump to Task](#task-3---upload-and-manage-resumes) |

## Task #1 - Register and Manage Profile
**Associated Issue:** [#73]([https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/73])
**Associated Issue:** [#74]([https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/74])
**Associated Issue:** [#75]([https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/75])

**Development Context & Onboarding:**
Although AI usage was permitted for this project, I chose not to use AI tools in my development process. At the start of Sprint 2, I dedicated additional time to learning TypeScript from scratch and familiarizing myself with the architecture, routing, and component patterns of the Angular 22 framework before and during implementation.

**Summary of Work:**
- Implemented mock API routing for login and registration workflows to enable independent frontend development.
- Built the core application shell, including top-level navigation, route guards for protected views, and logout functionality.
- Added user type selection (e.g., job seeker vs. recruiter) and client-side form validation to the registration flow.
- Created the Profile View and Profile Edit pages for managing user account information.
- Wrote and verified acceptance tests covering all requirements and confirmed that CI jobs (`npx ng test` and `npx ng build`) pass without errors.

## Task #2 - Search and Filter Job Postings
**Associated Issue:** [#79]([https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/79])

**Summary of Work:**
- Built the Job Listings page displaying each posting's title, location, category, and application deadline.
- Implemented keyword search functionality across job listings.
- Added additive filtering by keyword, location, and category so users can combine multiple criteria simultaneously.
- Implemented acceptance tests for search and filter behaviors and verified that `npx ng test` and `npx ng build` succeed in CI.

## Task #3 - Upload and Manage Resumes
**Associated Issue:** [#52]([https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/52])
**Associated Issue:** [#77]([https://github.com/bryceorchard/SOEN-341-agile-project-group-back-row/issues/77])

**Summary of Work:**
- Built the registration and login user interfaces and integrated JWT-based authentication for user login.
- Replaced mock endpoints by linking the frontend to the backend via real API calls.
- Developed the profile/resume upload UI, restricting accepted file extensions to `.pdf`, `.doc`, and `.docx`, and displaying each file's extension and upload date.
- Implemented security controls to ensure users can only access and manage their own resumes and cannot view other users' resumes.
- Created dedicated pages and workflows to view, inspect details of, and replace uploaded resumes.
- Implemented acceptance tests for all upload, security, and management requirements and ensured CI jobs (`npx ng test` and `npx ng build`) pass cleanly.
