# Sonic Mover redesign prototype

Plain HTML, CSS and ES-module JavaScript. No backend and no build step. UI and UX only.

- Open `index.html` through any static server, for example `python -m http.server 8765`.
- Use the demo panel beside the phone frame to jump between account states, push events and failures.
- `PLAN.md` holds the full plan, the friction audit, backend sync notes and suggested new backend APIs.

## Deploy on Vercel

Import the repo as a static project. Framework preset: Other. No build command. Output directory: the repo root.
