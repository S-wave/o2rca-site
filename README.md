# O²RCA — project site

Static showcase site for **O²RCA**, an independent, hand-built native-C OS for phones,
running today on the Samsung Galaxy S9+. Every screenshot in `shots/` is a real frame
captured from the phone (shell frames via the shell's own frame dump, desktop frames via
Spectacle). Nearby networks' names are pixelated.
The music, Yandex Music, Bluetooth and Buds pictures are drawn on the phone by the shell's own code, with
made-up songs, covers and devices. The charging animation (`shots/charging.*`) is drawn by the phone's own charging program, run on
a PC with sample numbers.

Plain HTML/CSS/JS — no build step, no dependencies. Typography is the device's own system
font set: **Orca** (display) and **Exo 2** (text), self-hosted in `fonts/`.

## Run locally

Fonts and relative paths need to be served over HTTP (opening `index.html` directly will
load it without CSS/fonts):

```bash
python3 -m http.server 8777
# then open http://127.0.0.1:8777/
```

The header and footer are repeated in every page: change them in all of them, and raise `?v=` in all of
them when `styles.css` or `app.js` changes.

## Deploy (GitHub Pages)

The repo root is the site root. `CNAME` points the site at `o2rca.xyz`; `.nojekyll` tells
Pages to serve files as-is. Enable Pages on the `main` branch (root) in the repo settings.

## Contents

| File | Purpose |
|------|---------|
| `index.html` | The main page: what it is, and doors to the rest |
| `capabilities.html` | Everything it can do, with the state of each part |
| `phone.html`, `tools.html`, `desktop.html` | One subject each |
| `news.html` | What changed, newest first |
| `styles.css` | All styling (monochrome "metro" theme) |
| `app.js` | Scroll-reveal, old `/#section` links, hero screenshot cross-fade, no dependencies |
| `fonts/` | Orca + Exo 2 (with their OFL / Befonts licenses) |
| `shots/` | Real screenshots from the S9+ (WebP), plus `og.png` for link previews |
| `CNAME` | Custom domain for GitHub Pages |

## Licenses

- **Exo 2** — SIL Open Font License (`fonts/Exo2-OFL.txt`)
- **Orca** by Ross Lowder — see `fonts/Orca-Befonts-License.txt`
