# AI Interaction Log

**Author:** Bryce
**Date:** 2026-12-03
**AI Tool:** Claude (Cowork)
**chat url:** <https://claude.ai/code/session_01FY2WCT3MPK4BsiQMJyq3vh>

## Task / Prompt
1. Verify that the setup commands in the root `README.md` still work.
2. Apply the recommended fix for the problem found in prompt 1.
3. Add #255 and #256 to the Sprint 4 board, using the browser.

## Context / Findings
- Checked against `main` at `a41fece` in a fresh shallow clone on Linux (sandbox, Node 24.22.3).
- `.nvmrc` at the repo root says `24`. `nvm install` run from `backend/` finds the root `.nvmrc`, as the README says. (The download itself was blocked by the sandbox network.)
- `backend/package-lock.json` pins `better-sqlite3` at 11.10.0. Its GitHub release has a prebuilt binary for Node 22 (ABI 127) but none for Node 24 (ABI 137): the `darwin-arm64` asset returns 200 for v127 and 404 for v137. On Node 24, `npm install` falls back to `node-gyp` and compiles from source, so it needs a C++ toolchain and Python (Xcode Command Line Tools on macOS, Visual Studio Build Tools on Windows). The README prerequisites don't mention this.
- CI isn't affected: the backend job runs `npm ci --ignore-scripts` and then `npm rebuild better-sqlite3` on an Ubuntu runner that already has build tools.
- Results with the native build available:
  - `npm install` (backend): OK, 3 audit warnings (1 moderate, 2 high)
  - `npm run db:migrate`: OK
  - `npm run db:seed`: OK
  - `npm test`: 247 pass, 0 fail
  - `npm run lint`: OK
  - `npm start`: listens on :3000; `POST /auth/login` as `seeker@example.com` / `Password123!` returns 200 with a token
  - `npm install` (frontend): OK
  - `npm start` / `ng serve` (frontend): serves on :4200, `GET /` returns 200
  - Frontend API base is `http://localhost:3000`; CORS preflight from `http://localhost:4200` returns 204 with the right allow-origin.

## AI Output / Actions
- Cloned the repo and ran each README command in order, backend then frontend.
- Diagnosed the first `npm install` failure: the sandbox blocks node-gyp's header download from nodejs.org. Worked around it with `npm_config_nodedir` pointing at the local Node 24 headers. A normal machine doesn't need this.
- Checked the `better-sqlite3` release assets to see why a compile was needed at all. Found no Node 24 prebuild for 11.10.0. Could not check whether newer versions ship one (GitHub API rate-limited in the sandbox).
- Suggested fix: add the build-tools requirement to README Prerequisites, or upgrade `better-sqlite3` to a version with Node 24 prebuilds.

### Prompt 2: fix
- Checked Node 24 (ABI 137) prebuild assets for every `better-sqlite3` release from 11.0.0 to 13.2.0. Only 12.1.0–12.11.1 have them, for darwin-arm64, win32-x64 and linux-x64; 11.x and 13.x return 404. 12.11.1 declares Node 20.x–26.x.
- Opened #255 (labels `backend`, `devops`, `priority: medium`, `sprint-4`; milestone Sprint 4).
- On branch `fix/backend-node24-sqlite-prebuild`: `better-sqlite3` `^11.5.0` → `^12.11.1` in `backend/package.json`; the lockfile now resolves 12.11.1. No code changes. The README is unchanged because Node 24 no longer needs build tools.
- Verified with no compile workaround:
  - Node 24.22.3: clean `npm ci` downloads the prebuild (no `node-gyp`); `db:migrate`, `db:seed`, `lint` OK; `npm test` 247 pass, 0 fail
  - Node 22.23.5: `npm test` 247 pass, 0 fail
  - CI install path (`npm ci --ignore-scripts && npm rebuild better-sqlite3`) works on both, with no compile
- Opened #256 (closes #255), with this log on the same branch. CI: `backend`, `frontend`, SonarCloud all passed.

### Prompt 3: sprint board
- The Sprint 4 board (user project 9) tracks issues only; PRs show in its "Linked pull requests" column. So #255 was added and #256 was not given its own row.
- Added #255 through the GitHub UI (built-in browser) and set its fields: Status In Review, Priority P2 ("Sprint 4 improvements: cut first if time runs out"), Sprint "Sprint 4", Start Dec 3, 2026, Target Dec 4, 2026 (same target as the other Sprint 4 items).
- Status was briefly set to Done by a mis-click, then corrected to In Review.

## Decision


## Reflection

