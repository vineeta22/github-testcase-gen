# GitHub Test Case Generator (React + Node.js)

A clean, minimal full‑stack app that:
1) Connects to GitHub and lists code files
2) Generates **test case summaries** for a selected group of files using AI (or a built-in stub if no key)
3) Lets you pick a summary and generate **real test code**
4) (Bonus) Create a **Pull Request** with the generated test code

## Stack
- **Frontend:** React (Vite) + TailwindCSS (clean, modern UI)
- **Backend:** Node.js + Express + native `fetch`
- **GitHub:** REST API
- **AI:** OpenAI API (optional). If `OPENAI_API_KEY` is not set, the backend uses a deterministic stub so you can still demo.

---

## Quick Start

### 0) Prereqs
- Node.js **18+** (for global `fetch`)
- pnpm or npm
- A GitHub **Personal Access Token** (classic fine) with `repo` scope to list files and create PRs

### 1) Backend setup
```bash
cd server
cp .env.example .env
# then open .env and fill in at least GITHUB_TOKEN (or pass it from the UI each time)
# OPENAI_API_KEY is optional for real AI. Without it, the stub will generate summaries & tests.

# install deps
npm install

# run
npm run dev
# server listens on http://localhost:5050
```

### 2) Frontend setup
```bash
cd ../client
npm install
npm run dev
# open http://localhost:5173
```

### 3) How to Use
1. In the UI, enter **Owner**, **Repo**, **Branch** (optional, default `main`) and optionally a **GitHub Token** (if you didn’t set it in server `.env`).
2. Click **Load Files** → you’ll see all code files (.js, .ts, .jsx, .tsx, .py, .java, .rb, .go).
3. Select multiple files and click **Generate Summaries**.
4. Pick a summary and click **Generate Test Code**. Review and copy or stage it for PR.
5. (Bonus) Add to “PR Staging”, give a title, and click **Create Pull Request**. The server creates a branch, commits the tests, and opens a PR.

> Tip: You can demo end‑to‑end **without** an OpenAI key. The backend stub produces realistic summaries and tests for the screen recording.

---

## Environment Variables (server/.env)
```
PORT=5050
# Optional: if you don't pass the token from the UI, put it here
GITHUB_TOKEN=ghp_...

# Optional for real AI (otherwise a stub is used)
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini

# Defaults for PR creation (can be overridden from UI)
DEFAULT_BASE_BRANCH=main
```

---

## Notes
- Uses GitHub Contents + Trees API to list and fetch files.
- Uses PUT /contents to commit new test files to a new branch, then opens a PR.
- The UI is intentionally simple, fast, and clean. Tailwind only, no heavy component libs.
- All calls are proxied via the backend (avoid CORS headaches and keep tokens server-side when possible).
