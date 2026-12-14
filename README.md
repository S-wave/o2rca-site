# O²RCA — project site

Static showcase/documentation site for **O²RCA**, an independent, hand-built native-C
operating system that turns a repurposed Samsung Galaxy A51 into a pocket instrument for
signals and tinkering, paired with an open ESP32-S3 radio over USB-C.

Plain HTML/CSS/JS — no build step, no dependencies. Typography is the device's own system
font set: **Orca** (display) and **Exo 2** (text), self-hosted in `fonts/`.

## Run locally

Fonts and relative paths need to be served over HTTP (opening `index.html` directly will
load it without CSS/fonts):

```bash
python3 -m http.server 8777
# then open http://127.0.0.1:8777/
```

## Deploy (GitHub Pages)

The repo root is the site root. `CNAME` points the site at `o2rca.xyz`; `.nojekyll` tells
Pages to serve files as-is. Enable Pages on the `main` branch (root) in the repo settings.

## Contents

| File | Purpose |
|------|---------|
| `index.html` | The single-page site |
| `styles.css` | All styling (monochrome "metro" theme) |
| `app.js` | Scroll-reveal + active-nav, no dependencies |
| `fonts/` | Orca + Exo 2 (with their OFL / Befonts licenses) |
| `CNAME` | Custom domain for GitHub Pages |

## Licenses

- **Exo 2** — SIL Open Font License (`fonts/Exo2-OFL.txt`)
- **Orca** by Ross Lowder — see `fonts/Orca-Befonts-License.txt`
