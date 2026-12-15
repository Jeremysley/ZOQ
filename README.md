# Zoq

Zoq is a technology-focused social and collaboration ecosystem. This repository contains the current lightweight prototype: static HTML, CSS, and browser JavaScript, with data stored in `localStorage`.

> **Prototype notice:** This is a demo experience, not a production platform. Do not use real passwords or sensitive personal data. Authentication, messaging, notifications, and persistence are simulated locally in the browser.

## Run it

Open any of these files in a browser:

- `index.html` — landing page, sign up, log in, and onboarding entry
- `dashboard.html` — main dashboard and activity feed
- `connections.html` — network and connections experience
- `profile.html` — user profile view

For a full walkthrough, start with `index.html`.

## Demo account

- Email: `demo@zoq.network`
- Password: `password123`

The demo account is seeded automatically when the app loads in a fresh browser profile.

## Project structure

- `*.html` — app pages
- `css/` — shared and page-specific styles
- `js/` — feature scripts (auth, onboarding, dashboard, profile, connections, search, messages, notifications, stories, theme)
- `HANDBOOK.md` — team principles, product direction, and current roadmap

## Prototype vs production

This prototype exists to validate product ideas and user flows. The production platform is planned for a real backend, database, secure authentication, cloud media storage, and real-time features. See `HANDBOOK.md` for the current scope and roadmap.
