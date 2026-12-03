# Umer Shahid – Portfolio
Node 18+ / Express backend serving a static frontend.
## Setup
1. `npm install`
2. `cp .env.example .env` and fill in `SMTP_USER` / `SMTP_PASS`.
   **Gmail App Password:** Google Account → Security → enable 2-Step Verification → App passwords → create one → paste the 16 characters into `SMTP_PASS`. Messages are delivered to `CONTACT_TO` (default umershahid8901@gmail.com).
3. `npm start` → http://localhost:3000

On Windows PowerShell, use `npm.cmd install` and `npm.cmd start` if script execution policy blocks `npm`. Copy the environment file with `Copy-Item .env.example .env`.
## Contact messages
Valid contact submissions are stored in the private SQLite database at `data/contact-messages.sqlite`, including whether email delivery succeeded. Open it with DB Browser for SQLite to view saved messages; the app does not expose a public messages endpoint.
Email notifications require valid `SMTP_USER` and Gmail App Password `SMTP_PASS` values in `.env`. If email is unavailable, the form will say the message was saved but not emailed; it will not claim delivery.
## GitHub
`/api/repos` fetches public, non-fork repos server-side, caches them for `CACHE_MINUTES`, and serves stale data if GitHub errors. `GITHUB_TOKEN` is optional (server only).
Featured project cards show a GitHub/Live Demo button only when a repo name contains the card's keyword (`k` in `public/app.js`); rename the keyword to match your repo.
## CV
Replace `public/Umer_Shahid_CV.pdf` to update the download.
## Deploy
Any Node host (Render, Railway, Fly.io): build `npm install`, start `npm start`, set the env vars from `.env.example` in the host dashboard.
