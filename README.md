# Umer Shahid – Portfolio

**Live:** https://umershahid.vercel.app

Express backend + static frontend. Deploys to Vercel with zero configuration.

## Local setup

```bash
npm install
cp .env.example .env      # PowerShell: Copy-Item .env.example .env
npm start                 # http://localhost:3000
```

Node 20+ is required.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `GITHUB_USER` | no | GitHub account used by `/api/repos` (default `umershahid8901-sup`) |
| `GITHUB_TOKEN` | no | Raises the GitHub API rate limit. Server-side only, never exposed |
| `CACHE_MINUTES` | no | Repo cache lifetime (default 10) |
| `SMTP_USER` | for email | Gmail address that **sends** the contact mail |
| `SMTP_PASS` | for email | Gmail **App Password** (16 chars) – not your account password |
| `CONTACT_TO` | no | Inbox that receives messages (default `umershahid8901@gmail.com`) |
| `DATA_DIR` | no | SQLite folder (default `./data`, `/tmp/portfolio-data` on Vercel) |

**Gmail App Password:** Google Account → Security → enable 2-Step Verification → App passwords → create one → paste the 16 characters into `SMTP_PASS`.

## Deploy to Vercel

1. Push this repo to GitHub (already wired to `umershahid8901-sup/portfolio`).
2. Go to [vercel.com/new](https://vercel.com/new) → **Import** the `portfolio` repository.
3. Framework preset is detected as **Express** – keep the defaults (no build command, no output directory).
4. Add environment variables in **Settings → Environment Variables** (`GITHUB_USER`, and optionally `SMTP_USER` / `SMTP_PASS` / `CONTACT_TO`).
5. Deploy. Every push to `main` redeploys automatically.

CLI alternative:

```bash
npx vercel login
npx vercel --prod
```

### How it works on Vercel

- `server.js` exports the Express app; Vercel runs it as a single function and sends every request to it.
- Files in `public/` are served by the Vercel CDN, not by `express.static`.
- `/api/repos` and `/api/contact` stay as Express routes.
- `vercel.json` sets the Express preset, security headers and asset caching.

### Storage on Vercel

`better-sqlite3` is an optional dependency. Locally, contact messages are stored in
`data/contact-messages.sqlite`. On Vercel the filesystem is read-only except `/tmp`, which is
temporary and per-instance, so **email is the durable delivery path** there. Configure
`SMTP_USER` / `SMTP_PASS` for the contact form to actually deliver mail. Without them the form
tells visitors to email you directly.

## Project layout

```
server.js            Express app + API routes (exports the app for Vercel)
vercel.json          Vercel preset, headers, caching
public/              index.html, style.css, app.js, CV, avatar fallback
data/                local SQLite database (git-ignored)
```

## Content notes

- Featured project cards link to GitHub only when a repo name contains the card keyword (`k` in `public/app.js`). Rename the keyword to match your repo.
- Replace `public/Umer_Shahid_CV.pdf` to update the download.
- Optional profile photo: drop `public/profile.webp` (square, 400×400 or larger). Until then `public/avatar.svg` (initials) is used automatically.
