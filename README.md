# Esraa Saleh — Architecture & Engineering Portfolio

Static site (no build step). Host on GitHub Pages.

## Structure
- `index.html` — page layout and static text
- `assets/style.css` — design (colors, typography, layout)
- `assets/motion.css` — subtle motion (reveal + faint grid)
- `assets/app.js` — language switch, project cards, filters, project gallery, lightbox, video loading
- `assets/data/projects.json` — **all project content** (edit here)
- `assets/img/<project-id>/` — WebP images per project
- `assets/video/project-video.mp4` — project video (shown inside its project)
- `assets/downloads/` — PDF files for download
- `assets/og.jpg`, `assets/favicon.svg` — social preview image and favicon

## Add or edit a project
Open `assets/data/projects.json`, copy one project block, and change:
- `id` (unique, no spaces), `category` (one of the keys in `categories`)
- `title`, `description` — both `en` and `ar`
- `location`, `year` — set to `null` when not confirmed (they will be hidden)
- `cover` — image shown on the card
- `images` — list of `{ "src": "...", "caption": {"en": "...", "ar": "..."} }` or `"caption": null`
- `video` — path to a video file, or `null`

Put the image files in `assets/img/<id>/` (WebP recommended).

## Before publishing
- Add `assets/downloads/Esraa-Saleh-CV.pdf` (the CV file is not included yet).
- Check the portfolio PDF (`assets/downloads/Esraa-Saleh-Portfolio.pdf`); its cover contact block has placeholder text.
- Open the site through GitHub Pages (or a local server) — `projects.json` is loaded with `fetch`, so opening `index.html` directly from disk will not show the projects.

## Publish
Settings → Pages → Deploy from a branch → `main` / `(root)`.
