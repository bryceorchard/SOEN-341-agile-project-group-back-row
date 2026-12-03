# Sprint 4 final demo script

For #221. Covers Features 1–6 from the handout: register and profile, resume upload and AI
feedback (US-10), job search and details, apply, the recruiter side (postings, applicants, filters,
candidate review, status change), notifications, analytics and history, and Blind Resume Mode
(US-23). AI job matching (US-11) is an optional extra at the end.

All accounts below come from `npm run db:seed` and use the password `Password123!`.

| Account | Role | Used for |
|---|---|---|
| `seeker@example.com` (Sam Seeker) | Job seeker | Main seeker flow; 6 seeded applications for the analytics page |
| `alex.tremblay@example.com` | Job seeker | Has a real resume (`Alex_Tremblay_Resume.docx`); feedback generated before the demo |
| `blake.gagnon@example.com` | Job seeker | Has a scanned PDF with no text (AT-3) |
| `recruiter@example.com` (Riley Recruiter) | Recruiter | Owns "Junior Software Developer" (job 1), with Alex and Blake as applicants |

Files to upload during the demo are in `docs/sprint-4/demo/`:

- `demo-resume-jordan-lee.pdf`: a short first-year student resume (from the US-10 fixture 03).
- `demo-not-a-resume-lab-report.pdf`: a lab report, for AT-7.

## Before the demo

1. `git pull` on `main`. Node 24 (`nvm use`).
2. `backend/.env` has `AI_API_KEY`, `AI_PROVIDER=groq` and the Groq model and base URL (see
   `backend/.env.example`). `npm start` loads it once #260 is merged. `# AI_PROVIDER=mock` stays commented out unless Groq is down.
3. Reset the data: `cd backend && npm ci && npm run db:reset`. This also moves "Junior QA Automation Tester"
   (job 15) to two days from today, so the deadline reminder fires.
4. Start both: `npm start` in `backend/`, `npm start` in `frontend/`. Open http://localhost:4200.
5. **Pre-generate AI feedback** (Groq free plan: about two requests a minute for the whole team):
   log in as `alex.tremblay@example.com` → Profile → his resume → **AI feedback** → read the
   privacy notice → **Get AI feedback**. Check it rendered, then log out.
6. Nobody on the team requests AI feedback, job matches or runs `npm run ai:eval` in the 10 minutes
   before recording.
7. Have a second browser window (or a private window) ready for the recruiter.
8. Open in tabs, for the end: the GitHub Actions page for `main`, the SonarCloud report, the project
   board, the acceptance-test issues and `docs/sprint-4/ai-log/`.

## Script

Times are a guide. Each step says what to show and which acceptance test it covers.

### 1. Register and profile (Feature 1) — 1 min

1. Register a new job seeker (any new email). Type a password under 8 characters first to show the validation message.
2. Log out, log back in with the new account.
3. Profile: fill in name, headline, location; **Save**.

### 2. Resume upload and AI feedback (Feature 4, US-10) — 3 min

1. Log in as `seeker@example.com`. Profile → upload `demo-resume-jordan-lee.pdf`.
2. **AI feedback** → point at the privacy notice (AT-5) → **Get AI feedback** (one live Groq
   request, AT-1). Walk through summary, strengths, improvements by priority and section,
   rewordings and the generated date.
3. Collapse and reopen it: it loads the saved feedback with no new request (AT-2).
4. Upload `demo-not-a-resume-lab-report.pdf` → **Get AI feedback**: the app says "This file doesn't look
   like a resume" and saves nothing (AT-7). This is a second Groq request, so wait about a minute after step 2.
5. Switch to `blake.gagnon@example.com` → his scanned PDF → **Get AI feedback**: "This resume doesn't contain any
   readable text", nothing saved, and nothing sent to the AI service (AT-3).
6. Switch to `alex.tremblay@example.com`: his feedback, generated before the demo, opens instantly
   (AT-2 again). Mention the hidden-instruction and two-column handling (AT-8) and the known
   limitations: English replies to French resumes, and rewordings that sometimes add figures.

If a request fails with the "AI service is unavailable" message, that is AT-3's other case; wait a
minute and retry. If Groq stays down, switch `backend/.env` to `AI_PROVIDER=mock`, restart the
backend, and say on camera that it is the fixed sample reply, not real AI output.

### 3. Job search and details (Feature 2) — 1 min

1. As `seeker@example.com`: Jobs → search "developer", then filter by location and category.
2. Open "Junior Software Developer" for its details page.

### 4. Apply (Feature 3) — 1 min

1. On "Frontend Developer" (job 13), **Apply** with the uploaded resume attached.
2. Applications: the new application shows as Applied, next to the seeded ones; use the status filter.

### 5. Recruiter side (Feature 3) — 2 min

1. Recruiter window: log in as `recruiter@example.com` → Postings. Show the application counts per
   status, then create a posting and close/reopen it.
2. "Frontend Developer" → Applicants: Sam's new application. Use the status and date filters.
3. Open the candidate review panel and change the status to **Interview**.

### 6. Notifications (Feature 5) — 1 min

1. Seeker window: the bell's unread count goes up on the next page change, or within
   15 seconds once #254 is merged (60 before).
   Open Notifications: the interview invite.
2. The deadline reminders, including "Junior QA Automation Tester" (job 15), which `db:reset` always sets to close in two days.
3. Recruiter window: the bell shows "New application" for Sam's application from step 4.

### 7. Analytics and history (Feature 5, US-21) — 1 min

1. Seeker: Applications → **Analytics**: counts and percentages by status, the charts, open postings.
2. Expand an application for its status history (the seeded "Offered" one has four steps).

### 8. Blind Resume Mode (Feature 6, US-23) — 2 min

1. Recruiter: "Junior Software Developer" → Applicants. Alex and Blake are visible by name.
2. Turn Blind Resume Mode to **Standard**: names, email, phone, links and resume files are hidden;
   applicants show as candidate labels, and Alex's resume shows as redacted text.
3. Switch to **Strict**: location, schools and years are hidden too.
4. Move one candidate to **Interview**: that candidate's identity and full resume unlock.

### 9. Optional: AI job matching (US-11) — 1 min

Only if at least a minute has passed since the last AI request. As `seeker@example.com`: Job
matches → choose the resume → privacy notice → **Find matching jobs**. US-11 is not part of
Feature 6 (US-23 fills the second slot), so skip it if time is short.

### 10. Process and quality — 2 min

1. GitHub Actions on `main`: `backend`, `frontend` and SonarCloud green; the static-analysis report.
2. A reviewed PR (the reviewer checklist from #211), the project board, the acceptance-test issues
   with their evidence (#147, #213), and the AI usage logs.

## Who presents what

Fill in at the dry run; each member presents their own work.

| Part | Presenter |
|---|---|
| 1. Register and profile | |
| 2. Resume upload and AI feedback | |
| 3–4. Search, details, apply | |
| 5. Recruiter side | |
| 6. Notifications | |
| 7. Analytics and history | |
| 8. Blind Resume Mode | |
| 9. AI job matching (optional) | |
| 10. Process and quality | |
