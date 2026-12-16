# Zoq

Zoq is a technology-focused social and collaboration ecosystem. This repository contains the current lightweight prototype: static HTML, CSS, and browser JavaScript, with data stored in `localStorage`.

> **Prototype notice:** This is a demo experience, not a production platform. Do not use real passwords or sensitive personal data. Authentication, messaging, notifications, and persistence are simulated locally in the browser.

## Run it locally (recommended)

The app is static, but serving it over `localhost` keeps `localStorage`, file uploads, and page navigation consistent across browsers.

1. Make sure Node.js is installed.
2. In this folder, run:

   ```bash
   npm start
   ```

3. Open **http://localhost:8080** in your browser.

No packages need to be installed — the server uses only Node built-ins.

### VS Code

Press **F5** and choose **Zoq: Launch Chrome** or **Zoq: Launch Edge**. The launch configuration starts the local server automatically and opens `http://localhost:8080`.

### Change the port

```bash
PORT=8081 npm start      # macOS / Linux
$env:PORT=8081; npm start # PowerShell
```

Then update the URL in `.vscode/launch.json` if you use F5.

### Open files directly (fallback)

You can also open these files directly, but `localhost` is preferred:

- `index.html` — landing page, sign up, log in, and onboarding entry
- `dashboard.html` — main dashboard and activity feed
- `connections.html` — network and connections experience
- `profile.html` — user profile view

For a full walkthrough, start with `index.html`. The landing page is intentionally short: a clear hero, why Zoq exists, three steps, and the manifesto.

## Demo account

- Email: `demo@zoq.network`
- Password: `password123`

The demo account is seeded automatically when the app loads in a fresh browser profile.

## Project structure

- `*.html` — app pages
- `css/` — shared tokens, page styles, and `zoq-ui.css` (UI v2 redesign layer)
- `js/` — feature scripts (auth, onboarding, dashboard, profile, connections, search, messages, notifications, stories, theme, ui-polish)
- `server.js` — zero-dependency local dev server (port 8080)
- `package.json` — `npm start` / `npm run dev` scripts
- `.vscode/` — VS Code launch and task configuration for localhost debugging
- `HANDBOOK.md` — team principles, product direction, and current roadmap

## Prototype vs production

This prototype exists to validate product ideas and user flows. The production platform is planned for a real backend, database, secure authentication, cloud media storage, and real-time features. See `HANDBOOK.md` for the current scope and roadmap.
