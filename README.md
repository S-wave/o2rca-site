# O²RCA — project site

The website of **O²RCA** (O2RCA), an independent Linux phone OS for the Samsung Galaxy S9+ (SM-G965F): https://o2rca.xyz

What it is, in short: https://o2rca.xyz/about. There is no version for other phones.
 Except where noted below, every screenshot in `shots/` is a real frame
captured from the phone (shell frames via the shell's own frame dump, desktop frames via
Spectacle). Nearby networks' names are pixelated.
The music, Yandex Music, Bluetooth and Buds pictures are drawn on the phone by the shell's own code, with
made-up songs, covers and devices. So are the map, Discord, keyboard, emoji,
panel tiles, phone settings and conversation pictures; those were drawn on the phone in amber and turned back to white on black on a PC.
The three Discord pictures and the photo in the keyboard picture were then filled with new demo people, messages and photos on a PC, in the same layout.
The names in the Linux apps list are neutral samples, also filled in on a PC. The setup film and pictures (`shots/wizard*`) and `shots/mimic.webp` are drawn by the shell's own code on a PC, with made-up networks;
`shots/gnome-phone.webp` is GNOME with the phone's theme and size, also on a PC. The charging animation (`shots/charging.*`) is drawn by the phone's own charging program, run on
a PC with sample numbers.

Plain HTML/CSS/JS — no build step, no dependencies. Typography is the device's own system
font set: **Orca** (display) and **Exo 2** (text), self-hosted in `fonts/`.

## Run locally

Fonts and relative paths need to be served over HTTP (opening `index.html` directly will
load it without CSS/fonts):

```bash
python3 -c "
import http.server as h, os
class S(h.SimpleHTTPRequestHandler):
    def translate_path(s, p):
        p = super().translate_path(p); return p + '.html' if os.path.isfile(p + '.html') else p
h.ThreadingHTTPServer(('127.0.0.1', 8777), S).serve_forever()"
# then open http://127.0.0.1:8777/
```

Links are written without `.html` (`o2rca.xyz/download`): GitHub Pages adds it, and so does this little server.
The long addresses keep working.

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
| `studio.html` | O²RCA Studio, our IDE |
| `porting.html` | The whole source, and how to bring O²RCA to another phone |
| `discord.html` | `o2rca.xyz/discord`: goes to today's invite; printed on the phone and in the source, so never remove it |
| `test.html` | The first test: what a tester needs, gives up and does |
| `news.html` | What changed, newest first |
| `styles.css` | All styling (monochrome "metro" theme) |
| `colours.js` | Colour A on colour B: the picker on the main page, kept for every page |
| `app.js` | Scroll-reveal, old `/#section` links, hero screenshot cross-fade, no dependencies |
| `fonts/` | Orca + Exo 2 (with their OFL / Befonts licenses) |
| `shots/` | Real screenshots from the S9+ (WebP), plus `og.png` for link previews |
| `CNAME` | Custom domain for GitHub Pages |

## Licenses

- **Exo 2** — SIL Open Font License (`fonts/Exo2-OFL.txt`)
- **Orca** by Ross Lowder — see `fonts/Orca-Befonts-License.txt`

## Demo photos

The orcas and dolphins in the Discord and keyboard pictures come from Wikimedia Commons:

- [Orcinus orca NOAA Photo Library](https://commons.wikimedia.org/wiki/File:Orcinus_orca_NOAA_Photo_Library.jpg), Public domain
- [Orcinus orca NOAA](https://commons.wikimedia.org/wiki/File:Orcinus_orca_NOAA.jpg), Public domain
- [Anim1110 - Flickr - NOAA Photo Library](https://commons.wikimedia.org/wiki/File:Anim1110_-_Flickr_-_NOAA_Photo_Library.jpg), Public domain
- [Anim1102 - Flickr - NOAA Photo Library](https://commons.wikimedia.org/wiki/File:Anim1102_-_Flickr_-_NOAA_Photo_Library.jpg), Public domain
- [Post0055 - Flickr - NOAA Photo Library](https://commons.wikimedia.org/wiki/File:Post0055_-_Flickr_-_NOAA_Photo_Library.jpg), Public domain
- [Sardine run spectacle along the Wild Coast as dolphin pods leap through powerful waves](https://commons.wikimedia.org/wiki/File:Sardine_run_spectacle_along_the_Wild_Coast_as_dolphin_pods_leap_through_powerful_waves.jpg), CC0
- [Sardine run spectacle along the Wild Coast as dolphin pods leap through powerful rolling waves](https://commons.wikimedia.org/wiki/File:Sardine_run_spectacle_along_the_Wild_Coast_as_dolphin_pods_leap_through_powerful_rolling_waves.jpg), CC0
- [Anim1764](https://commons.wikimedia.org/wiki/File:Anim1764.jpg), Public domain
- [Anim1763 - Flickr - NOAA Photo Library](https://commons.wikimedia.org/wiki/File:Anim1763_-_Flickr_-_NOAA_Photo_Library.jpg), Public domain
- [Anim1801 - Flickr - NOAA Photo Library](https://commons.wikimedia.org/wiki/File:Anim1801_-_Flickr_-_NOAA_Photo_Library.jpg), Public domain
- [Anim1772 - Flickr - NOAA Photo Library](https://commons.wikimedia.org/wiki/File:Anim1772_-_Flickr_-_NOAA_Photo_Library.jpg), Public domain
