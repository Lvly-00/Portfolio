# lvlypintes — Codex Noctis

Dark-gothic portfolio for **Lovely Heart Pintes (lvlypintes)**, Artist / Developer. Static HTML, CSS, and JavaScript — no build step, no external CDNs. The homepage is interactive artwork: six skeletal hands act as hotspots for the six chapters.

## Chapters

| Hand | Chapter | Page |
| --- | --- | --- |
| Top-left | I · The Archive | `archive.html` |
| Top-right | II · The Websites | `projects.html` |
| Mid-right | III · The Cyber Sanctum | `sanctum.html` |
| Mid-left | IV · The Certificates | `certificates.html` |
| Bottom-left | V · The Reel | `artifacts.html` |
| Bottom-right | VI · The Contracts | `contracts.html` |

`resume.html` is the printable Résumé / CV dossier.

## Run locally

Open `index.html`, or serve the folder:

```powershell
npx serve .
```

Deploy by uploading the folder to any static host.

## Structure

```
index.html          Homepage
archive.html        Chapter I — about, journey, résumé panel
projects.html       Chapter II — AERIS, commissioned websites, school projects
sanctum.html        Chapter III — CTF honours, training, field notes
certificates.html   Chapter IV — certificate gallery
artifacts.html      Chapter V — The Reel (video and motion screening room)
contracts.html      Chapter VI — services, experience, contact
resume.html         Printable Résumé / CV
assets/
  css/              base.css, home.css, pages.css, fonts.css
  fonts/            Self-hosted WOFF2 fonts
  img/
    design/         background/ (24 4K frames), transition/ (24 thorn-ring frames), falling/ (leaf atlas)
    website/        Project screenshots: aeris/, uniform-detection/, loelskiee/, sleepywears/, hi-baby/
    artwork-compact/ 1920×1080 homepage frames for small screens
    artwork-mobile/  1152×648 WebP homepage frames for phones
    motion/         The Reel posters
    certificates/   Certificate images and originals
  js/               data.js, certificates.js, shell.js, home.js, pages.js, falling.js
  vendor/           gsap.min.js
  Resume.pdf, CV.pdf
```

## Edit before publishing

`assets/js/data.js` is the single source of truth for chapters, hand geometry, and contact links:

- `site.email`, `site.linkedin`, `site.github`, `site.facebook`, `site.instagram`, `site.resumeText` — the Contracts page fills its email and LinkedIn links from here (the contact section links straight to email and LinkedIn; there is no form)
- `hands` — hotspot positions as percentages of the 736 × 414 artwork

## Notes

- **Homepage artwork:** `assets/img/design/background/frame_001–024.jpg` loop at ~8 fps (paused on hover, hidden tab, and reduced motion). The contained portrait/short layout uses `assets/img/artwork-compact/`, and phones use the lighter WebP set in `assets/img/artwork-mobile/`. When swapping frames, bump `ARTWORK_VERSION` in `assets/js/home.js` and `?v=3` in `index.html`.
- **Page transition:** `assets/img/design/transition/frame_001–024.webp` play as a thorn-ring transition with synthesized sound.
- **The Reel:** video cards live in `artifacts.html`; posters in `assets/img/motion/`.
- **Certificates:** edit the list in `assets/js/certificates.js`; filters and counts generate automatically.
- **Résumé / CV:** `resume.html` mirrors `assets/Resume.pdf` and `assets/CV.pdf`. Update the page sheets, `assets/js/data.js`, and the email fallbacks in `contracts.html` together if contact details change.
- **Falling leaves:** `assets/js/falling.js` draws the atlas at `assets/img/design/falling/leaves-atlas.webp`.
- **Sound and effects:** WebAudio only (no audio files); off by default. Reduced-motion preferences disable animations.
- **Projects:** real screenshots live under `assets/img/website/` (AguhED's landing page is `assets/img/aguhed-cover.webp`). Sleepywears.ph shows source links only; Hi, Baby! and AguhED link to their GitHub repositories.
