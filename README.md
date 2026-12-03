# CareerConnect

**SOEN 341 - Agile Project (Group: back-row)**

CareerConnect is a web-based platform that streamlines job seeking and recruiting in one place. Job seekers can build a profile, upload and manage resumes, search and filter jobs, and track their applications through each stage. Recruiters can post and manage job listings and review candidates. The goal is to replace the scattered, multi-channel job hunt with a single organized workflow for both sides of the market.

## Table of Contents

- [CareerConnect](#careerconnect)
  - [Table of Contents](#table-of-contents)
  - [Team](#team)
  - [Project Overview](#project-overview)
    - [Problem](#problem)
    - [Solution](#solution)
  - [Tech Stack](#tech-stack)
  - [Getting Started](#getting-started)
    - [Prerequisites](#prerequisites)
    - [Backend setup and start](#backend-setup-and-start)
    - [Frontend setup and start](#frontend-setup-and-start)
    - [Configuration](#configuration)
  - [Features](#features)
  - [File Structure](#file-structure)

## Team

| Member  | GitHub                    | Role                  | Responsibilities                                                                                   |
| ------- | ------------------------- | --------------------- | -------------------------------------------------------------------------------------------------- |
| Bryce   | @bryceorchard             | Scrum lead / process  | GitHub setup, project board, labels, team process (branching, PRs, DoR/DoD), sprint planning, Appendix A |
| Gene    | @GeneFeng1                | Documentation         | README, cover page, submission document, meeting minutes template, upkeep                          |
| Zohair  | @ZA-Error                 | Requirements          | User stories, team brainstorm, "Team-Generated User Stories and Features", issue tracking          |
| Mahmoud | @MahmoudAbdalla28         | Backend               | DB schema, auth API (signup/login), profile and resume backend                                     |
| Gabriel | @gabibdods                | Frontend / UI         | Registration/login UI, profile/resume upload UI                                                    |
| Luca    | @lucamancini2005-design   | Integration & QA      | CI setup, tests for both features, demo prep, AI log structure and contribution log                |

## Project Overview

### Problem

Job seeking is a fragmented process spread across many channels — third-party job boards, company websites, in-person paper submissions. Recruiting has the same problem in reverse: finding a suitable candidate among many qualified applicants takes many attempts across many people and groups. The result is wasted effort on both sides.

### Solution

CareerConnect brings both sides into one platform. Job seekers create a profile, upload and manage resumes, track application submissions and their status, and search and filter for jobs. Recruiters post and manage listings and review applicants. The platform centralizes the organization and management of a job search or hiring effort in a single place.

## Tech Stack

| Layer          | Technology                                                        |
| -------------- | ---------------------------------------------------------------- |
| Frontend       | Angular 22, TypeScript                                            |
| Backend        | Express 5 (Node.js)                                              |
| Database       | SQLite (via `better-sqlite3`)                                     |
| Authentication | JSON Web Tokens (session/tokens) + bcrypt (password hashing)      |
| CI/CD          | GitHub Actions                                                    |

## Getting Started

### Prerequisites

- **git**
- **Node.js 24** for both the backend and the frontend (`.nvmrc` at the repo root; CI uses the same file).
  The backend allows `>=22 <25` and Angular 22 needs `^22.22.3`, `^24.15` or `>=26`, so 24 is the version both accept.
- A Node version manager (**nvm** recommended). `nvm use` in either folder picks up the root `.nvmrc`.

### Backend setup and start

```
cd backend
nvm install         # Windows: nvm install 24
nvm use             # Windows: nvm use 24
npm install
npm run db:migrate  # create tables
npm run db:seed     # add demo users (password: Password123!)
npm test            # optional: run the test suite
npm run lint        # optional: check coding standards (CI runs this too)
npm start
```

### Frontend setup and start
In a second terminal:

```
cd frontend
npm install
npm start
```

### Configuration

The backend reads these environment variables (all optional in development). Put them in `backend/.env` (copy `backend/.env.example`): `npm start`, `npm run dev` and `npm run ai:eval` load it automatically; `npm test` does not.

- `PORT` — API port (default `3000`)
- `CORS_ORIGIN` — allowed frontend origin (default `http://localhost:4200`)
- `JWT_SECRET` — token signing secret (**must** be set in production)
- `DB_PATH` — SQLite file location (default `backend/data/careerconnect.db`)
- `UPLOAD_DIR` — resume upload directory (default `backend/uploads/`)
- `DEADLINE_REMINDER_DAYS` — how many calendar days before a posting's deadline reminders start (default `3`)
- `AI_API_KEY` — key for the AI provider used by resume feedback (US-10) and job matching (US-11). The demo uses Groq's free plan
- `AI_PROVIDER` — set to `mock` to use a fixed sample reply instead of calling the provider (no key needed); any other value, or unset, calls the provider
- `AI_MODEL` — model id (default `openai/gpt-oss-120b`)
- `AI_BASE_URL` — OpenAI-compatible API base URL (default `https://api.groq.com/openai/v1`)

See [`backend/README.md`](backend/README.md) for the full API reference and database notes, and [`docs/ERD.md`](docs/ERD.md) for the data model.

## Features

Implemented (Sprints 1 through 4):

- Registration and login as a job seeker or a recruiter, and profile management
- Resume upload, replace, view, and delete
- Job search with keyword, location, and category filters, and a details page for each job
- Applying to a job, optionally attaching one of your resumes
- Application dashboard with each application's status (Applied, Under Review, Interview, Offered, Rejected) and a status filter
- Job postings for recruiters: create, edit, close, reopen, archive, and restore, with application counts per status (US-08)
- Applicants for each posting, with status and date filters, a candidate review panel, and status updates by the recruiter (US-09)
- In-app notifications with an unread count: status updates and interview invitations for job seekers, deadline reminders, and new applications for recruiters (US-07, US-22)
- Analytics & History: Job Seekers can see their recent application history frequency alongside a Sankey (Flow) Diagram displaying the status of recent applications (last 7 days, 30 days, & 1 year)
- AI resume feedback: Allows job seekers to have a guided AI review and give feedback on their resumes
- Blind resume mode: Allows recruiters to hide personal information of seekers applications to avoid biases when considering candidates.

In progress (Sprint 3 → 4):

- Application analytics and status history (US-21): API (`GET /applications/stats`, `GET /applications/:id/history`) and the Analytics page at `/applications/analytics` (#135) done; acceptance tests in #144
- AI-assisted resume feedback (US-10): API, mock provider, and evaluation done (`POST`/`GET /resumes/:id/feedback`, [design notes](docs/ai/us10-resume-feedback.md)); UI in #140
- Blind Resume Mode (US-23): recruiters hide applicants' identities until Interview, per posting, with Standard and Strict presets. API in #202 ([rules](backend/README.md#blind-resume-mode-us-23)); UI in #203

Planned for later sprints:

- Saved and favourite jobs (US-04)
- More stories in the backlog (US-11 to US-19); see the GitHub issues

## File Structure

General file structure of the major folders and salient files. Folders marked _git-ignored_ are
created locally and aren't in the repository.

```text
SOEN-341-agile-project-group-back-row/
├── .github/
│   ├── workflows/
│   │   └── ci.yml                     # GitHub Actions: backend and frontend jobs (install, test, build)
│   └── PULL_REQUEST_TEMPLATE.md       # PR checklist (Definition of Done)
├── backend/                           # Express 5 API with a SQLite database
│   ├── db/
│   │   ├── schema.sql                 # Table definitions
│   │   ├── migrate.js                 # npm run db:migrate
│   │   └── seed.js                    # npm run db:seed (demo users, profiles, jobs, applications)
│   ├── scripts/
│   │   └── eval-resume-feedback.js    # npm run ai:eval: runs the AI feedback evaluation set (#141)
│   ├── src/
│   │   ├── ai/                        # AI resume feedback: prompt, response schema, output checks (#141)
│   │   ├── routes/                    # auth, profile, resumes, jobs, applications, notifications, resume feedback
│   │   ├── app.js                     # Express app: middleware and routes
│   │   ├── server.js                  # Entry point (npm start)
│   │   ├── config.js                  # Environment variables and defaults
│   │   ├── middleware.js              # JWT authentication and role checks
│   │   ├── errors.js                  # HTTP error type
│   │   ├── notify.js                  # Creates notifications on application events (#136)
│   │   ├── deadline-reminders.js      # Deadline reminder notifications (#137)
│   │   └── application-stats.js       # Application analytics and status history (#134)
│   ├── test/                          # Backend tests (npm test)
│   │   ├── fixtures/                  # AI evaluation resumes and a sample AI reply (#141)
│   │   └── other .js test files       # User Story Acceptance Tests, Feature Tests, Feedback tests, etc.
│   ├── package and package-lock.json  # npm packages and scripts                   
│   ├── uploads/                       # Uploaded resumes (git-ignored)
│   └── README.md                      # API reference, database, & setup notes
├── docs/
│   ├── ai/                            # AI resume feedback: schema, prompt, provider, evaluation, privacy notice (#141)
│   ├── sprint-1/ … sprint-4/          # One folder per sprint (#24, #98, #148)
│   │   ├── plan.md                    # Sprint plan: goal, ranked backlog / work plan, capacity, risks
│   │   ├── minutes/                   # Meeting minutes held during the sprint (#27)
│   │   ├── contributions/             # One contribution log per member (#101, #151)
│   │   └── ai-log/<Name>/             # Each member's AI usage logs for the sprint (#99)
│   ├── templates/                     # Minutes and contribution-log templates
│   ├── user-stories/                  # Requirements, kept separate by source
│   │   ├── AI Generated User Stories/ 
│   │   └── Team Generated User Stories/
│   ├── CONTRIBUTING.md                # Established Team process: workflow, branching, PRs, review, DoR/DoD
│   ├── ERD.md                         # Entity-relationship diagram (current and planned features)
│   ├── refactor-proposal.md           # Repository restructure proposal (#166, #206)
│   └── README.md                      # Layout of the docs folder, Redundant but easy to access
├── frontend/                          # Angular 22 app
│   ├── public/                        # Static assets (favicon)
│   ├── src/
│   │   ├── app/                       # Each component has .ts, .html, .css and a .spec.ts unit test
│   │   │   ├── analytics/                 # analytics.component
│   │   │   ├── application-history/       # application-history component
│   │   │   ├── chart-view/                # chart label componenetfiles
│   │   │   ├── metric-tile/               # bar chart column files 
│   │   │   ├── sankey-view/               # sankey chart label files
│   │   │   ├── app.ts / .html / .css      # App shell: nav bar and page outlet
│   │   │   ├── app.routes.ts              # Page routes and their guards
│   │   │   ├── app.config.ts              # Router, HTTP client and interceptor setup
│   │   │   ├── auth.service.ts            # Login state and token storage
│   │   │   ├── auth.interceptor.ts        # Adds the token to API calls; logs out on a 401
│   │   │   ├── guards.ts                  # Logged-in and role guards
│   │   │   ├── open-blob.ts               # Opens a downloaded resume in a new tab
│   │   │   ├── login.component.*          # Login and registration
│   │   │   ├── profile.component.*        # Profile and resumes
│   │   │   ├── jobs.component.*           # Job search and filters
│   │   │   ├── job-detail.component.*     # Job details and applying
│   │   │   ├── my-applications.component.*     # Job seeker's applications dashboard
│   │   │   ├── recruiter-postings.component.*  # Recruiter's postings: create, edit, close/reopen, archive
│   │   │   ├── posting-applicants.component.*  # Applicants for a posting, filters, candidate review
│   │   │   ├── notifications.component.*       # Notification list (#138)
│   │   │   ├── notification.service.ts         # Unread count for the nav bell
│   │   │   ├── analytics/                      # US-21 Analytics page (lazy-loaded with chart.js)
│   │   │   ├── application-history/            # One application's status history
│   │   │   ├── metric-tile/, chart-view/, sankey-view/  # Building blocks for the Analytics page
│   │   │   ├── application-stats*.ts           # Stats/history API service and its types
│   │   │   ├── chart-adapter.ts, sankey-data.ts  # chart.js wrapper and Sankey flow data
│   │   │   └── us*-acceptance.spec.ts          # Automated acceptance tests, one file per story
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── styles.css                 # Global styles
│   ├── angular.json                   # Angular build and test configuration
│   ├── package.json
│   ├── tsconfig*.json                 # TypeScript configuration
│   └── README.md
├── .gitignore
├── .nvmrc                             # Node version for backend, frontend and CI (24)
├── LICENSE                            # GNU General Public License v3
└── README.md                          # This file, the primary README
```
