# lvlypintes — Codex Noctis

A dark-gothic, multi-page portfolio for **Lovely Heart Pintes (lvlypintes)**, Artist / Developer.
The homepage is an interactive artwork: six skeletal hands are invisible hotspots that open the six
chapters of the portfolio. Everything is dependency-free static HTML, CSS, and JavaScript — no build
step, no bundler, no external CDNs.

## The six chapters

| Hand (artwork position) | Chapter | Page |
| --- | --- | --- |
| Top-left | I · The Archive | `archive.html` (+ `resume.html`, `assets/Resume.pdf`, `assets/CV.pdf`) |
| Top-right | II · The Projects | `projects.html` |
| Mid-right | III · The Cyber Sanctum | `sanctum.html` |
| Mid-left | IV · The Certificates | `certificates.html` |
| Bottom-left | V · The Artifacts | `artifacts.html` |
| Bottom-right | VI · The Contracts | `contracts.html` |

The bottom-centre hand in the artwork is decorative and is not a hotspot.

## Run it locally

It is a plain static site. Open `index.html` directly, or serve the folder:

```powershell
# from this folder, with any static server you like, e.g.
npx serve .          # or: python -m http.server 4173
```

Then visit `http://localhost:4173/`. Deploy by uploading the folder to any static host
(GitHub Pages, Netlify, Cloudflare Pages, Vercel — no configuration required).

## Structure

```   
index.html              Homepage — artwork, hotspots, hover labels, menu, mobile bottom sheet
archive.html            Chapter I   — intro, journey, objective, résumé panel
projects.html           Chapter II  — 01 AERIS (in progress), 02 commissioned websites, 03 school projects
sanctum.html            Chapter III — CTF honours, disciplines, training, field notes
certificates.html       Chapter IV  — filterable gallery of certificates and seminars
artifacts.html          Chapter V   — filterable lightbox gallery of concept plates
contracts.html          Chapter VI  — services, experience ledger, contact form, channels
resume.html             Printable résumé dossier (Print / Save as PDF)
assets/
  css/                  fonts.css, base.css, home.css, pages.css
  fonts/                Self-hosted WOFF2 (Cinzel Decorative, Cormorant Garamond, IBM Plex Mono)
  img/                  Favicon, generated SVG concept plates, and:
    design/             Atmosphere and transition artwork:
      background/       Original 24-frame 4K grayscale artwork (untouched)
      transition/       24-frame thorn-ring sequence played as the page-change transition
                        (and as the homepage opening), with a synthesized sound effect
      falling/          leaves-atlas.png — bone-toned leaf and blossom sprites for the falling effect
    website/            Real project screenshots shown on The Projects:
      aeris/            AERIS dashboard and mobile screenshots
      uniform-detection/ Uniform Detection admin screenshots
      loelskiee/        LOELSKIEE Photography website screenshots
    artwork-compact/    Generated 1920×1080 frame copies for the contained portrait/short layout
    certificates/       Certificate images (JPG) and original PDFs shown on The Certificates (see below)
    Monochrome Falling Leaves and Blossoms.png
                        Source sprite sheet (10 blossoms, 50 leaves) the atlas is cut from
  js/                   data.js, certificates.js, shell.js, home.js, pages.js, falling.js
  vendor/gsap.min.js    GSAP 3.12.5 (self-hosted)
  Resume.pdf            Uploaded résumé (PDF, 1 page) for download
  CV.pdf                Uploaded curriculum vitae (PDF, 3 pages) for download
scripts/
  generate-art.mjs      Regenerates every SVG concept plate (no dependencies)
```

## What to edit before publishing

Open `assets/js/data.js` — it is the single source of truth for chapters, hand geometry, and links:

- **`site.email`** - `lovelypintes@gmail.com`, taken from the uploaded résumé. It hydrates the contact
  section, the footer, the `mailto:` links, the contact form, and the résumé.
- **`site.linkedin`** — currently empty. The LinkedIn card on The Contracts stays in a “coming soon”
  state until a URL is added here.
- **`site.github`, `site.facebook`, `site.instagram`, `site.resumeText`** — already filled with real
  profiles; update if they change.
- **`hands`** — each hotspot's `x`, `y`, `w`, `h` are percentages of the 736 × 414 artwork, so they
  stay locked to the hands at every screen size. `side` and `place` control where the hover label
  unfurls.

## Artwork

`assets/img/design/background/frame_001.jpg` – `frame_024.jpg` are 24 distinct 3840 × 2160 frames of the same original
artwork and are used exactly as supplied. The homepage shows frame 1 immediately (LCP), then loops
the frames at roughly 8 fps when idle; the loop pauses on hover/focus, while the menu is open, when
the tab is hidden, and for visitors who prefer reduced motion. Scene geometry (hotspots, intro text,
labels) is positioned on a 736:414 stage so coordinates never drift from the hands.

To keep phones and small windows light, `assets/img/artwork-compact/frame_001.jpg` – `frame_024.jpg`
hold 1920 × 1080 copies of every frame (kept under `assets/` so `assets/img/design/background/` stays
exactly as supplied). The scene is full-bleed on wide, tall windows (4K frames) and contained — never wider
than about 54rem — when the window is portrait or shorter than 561px, and that layout streams the
compact set instead. Regenerate it after replacing the 4K frames (requires
[ffmpeg](https://ffmpeg.org/)):

```powershell
New-Item -ItemType Directory -Force assets/img/artwork-compact | Out-Null
1..24 | ForEach-Object {
  $n = '{0:d3}' -f $_
  ffmpeg -y -loglevel error -i "assets/img/design/background/frame_$n.jpg" -vf "scale=1920:1080:flags=lanczos" -q:v 3 "assets/img/artwork-compact/frame_$n.jpg"
}
```

**Replacing the frames:** the files keep the same names, and JPEGs are served with a day-long
cache header, so a browser that saw an older set would otherwise keep showing it. Every frame URL
therefore ends in `?v=3`. When you swap `assets/img/design/background/frame_*.jpg`, regenerate the compact set and
bump that number in two places — `ARTWORK_VERSION` in `assets/js/home.js` and the `?v=3` in
`index.html` (two preloads, the no-JavaScript fallback style, and the small inline script that
sets the first frame). Hard-refresh once (Ctrl+F5) if a tab still shows the previous artwork after
the version is bumped.

The player streams the loop instead of downloading all 24 frames up front: it keeps two requests
in flight and a short runway of decoded frames (four ahead of the one on screen), and drops frames
behind it so the 4K bitmaps do not pile up in memory; dropped frames are re-read from the browser
cache on the next lap. Visitors on Save-Data or a 2G connection, and those who prefer reduced
motion, simply keep the first frame as a still — so if you swap the artwork, make sure
`frame_001.jpg` also works as a standalone poster.

## Concept plates

The SVG illustrations in `assets/img/` (project covers, gallery plates, and the eleven artifact
plates) are **original concept artworks**, not screenshots, photographs, or final 3D renders. They are
generated by `scripts/generate-art.mjs`:

```powershell
node scripts/generate-art.mjs
```

Replace any `assets/img/*.svg` with real screenshots/renders (keep the filename) or edit the
generator and rerun it.

## Certificates

Chapter IV (`certificates.html`) is a filterable gallery of certificates, seminars, competitions,
and courses. Everything on it comes from the list in `assets/js/certificates.js`, which is
rendered into cards by `initCertificates()` in `assets/js/pages.js` before the shared filters and
lightbox attach. The filter buttons and counts are generated from the categories in use, so no
HTML edits are needed.

The list holds **seventeen certificates**, newest first:

- **Professional Certificates (5):** three APISEC University courses, Cisco Networking Academy's
  Cybersecurity Defense Analyst Career Path, and Coursera's Getting Started with Microsoft Excel.
- **Seminars & Webinars (3):** the LVCC Cybersecurity Awareness Seminar and Webinar, and PICCon
  2026.
- **Competitions & Awards (9):** HackForGov 2026 Region 3 (participation), SEEN 2026: Cyber Rumble
  (1st Runner Up), Hackercup 2026, PSITE IRCITE 2026 Short Animation Creation (Champion), HackForGov
  2025 Region 3 (1st Runner Up and participation), the 4th Regional Cybersecurity Conference 2025 CTF
  (Champion with Team Cyveradians and participation), and the Trend Micro University CTF Preliminary
  Round. Every competition entry carries the single `competition` category, so they are gathered
  under one filter rather than split by event.
- **Cybersecurity (12):** the topic tag shared across the above (Hackercup 2026 is a hackathon, so it
  sits under Competitions & Awards only).

Each entry points at a JPG in `assets/img/certificates/` made from the original upload; the
originals (PDFs, PNGs, JPGs) stay in that folder and are linked from each card's **View credential**
link (APISEC badges and the Coursera certificate link to their verification pages instead). Cards
show the image in its own proportions inside a dark mat; clicking one opens it in the lightbox. If
an image is missing or fails to load, the card quietly falls back to an engraved seal plate.

To add another certificate, put its image (and optionally its original file) in
`assets/img/certificates/`, copy an entry in `assets/js/certificates.js`, and give it a unique `id`
plus `title`, `issuer`, `date`, `categories`, `image`, `link`, and `description`. The comment at the
top of that file repeats these steps and the `categories` map lists the available filter keys
(`cert`, `seminar`, `competition`, `cyber`).

## Résumé / CV

- `resume.html` - on-screen dossier with a **Print / Save as PDF** button (print styles hide the site
  chrome, tabs, and the stacked sheet, and output a clean A4 sheet of whichever document is in
  front). `resume.html?print=1` opens the print dialog automatically.
- **Two-sheet pile:** the page holds two paper sheets — the 1-page **Résumé** (in front by default)
  and the 3-page **CV** stacked behind it, peeking out along the top and right edge. Use the
  `Résumé` / `CV` tabs (or click the peeking edge) to bring either sheet to the front. The
  **Download** button follows the sheet in front: `assets/Resume.pdf` ("Download Résumé · PDF") or
  `assets/CV.pdf` ("Download CV · PDF"). `?doc=cv` opens with the CV in front (also works with
  `&print=1`); the URL is kept in sync as you switch. Each switch between Résumé and CV plays a
  short synthesized paper-flip sound (`paperFlipSfx` in `assets/js/pages.js`), built from WebAudio
  nodes on the fly — band-passed noise for the riffle, scattered crackles for the paper edge, and a
  soft landing puff. A different sweep is used going back to the Résumé, rapid clicks are
  rate-limited, and landing on the page with `?doc=cv` stays silent.
  - Résumé sheet mirrors `assets/Resume.pdf`: Education, Awards & Achievements, Experience, Skills.
  - CV sheet mirrors `assets/CV.pdf`: Education, full Awards & Achievements (including listers),
    Seminars & Certifications, all three experience blocks, and the eight skill groups.
- `assets/Resume.pdf` - the uploaded résumé PDF (1 page) served by the download buttons on The
  Archive, The Contracts, and the footer link, and by the résumé page when the Résumé sheet is in
  front. `assets/CV.pdf` - the uploaded CV PDF (3 pages), served by the résumé page when the CV
  sheet is in front. To replace either, overwrite the PDF with the new file.

If the résumé or CV changes, update the matching sheet in `resume.html`, the STATIC email fallbacks
in `contracts.html`, and `site.email` in `assets/js/data.js` together. The per-document download
paths live in `PAPER_DOCS` in `assets/js/pages.js`.

## Falling leaves & blossoms

Every page carries a quiet drift of pale monochrome leaves and blossoms. The sprites are cut from
the uploaded sheet `assets/img/Monochrome Falling Leaves and Blossoms.png` — a 1536 × 1024 sheet of
10 blossoms and 50 leaves on transparency - and packed into `assets/img/design/falling/leaves-atlas.png`.
The ink in the source is dark (it would vanish on the near-black pages), so each sprite is toned
toward bone/silver by distance from black (`238 − luminance × 0.92`, with a faint warm tint and the
original alpha kept), then scaled to at most 120 px (leaf) or 132 px (blossom) and shelf-packed.
The resulting atlas is 1024 × 580 (about 0.9 MB); its 60 sprite rects are embedded in
`assets/js/falling.js` as `LEAVES` and `BLOSSOMS`.

- `assets/js/falling.js` is a small self-contained script included on all eight pages after the
  page's own scripts. It injects a fixed, `aria-hidden`, `pointer-events: none` canvas
  (`#fallingLeaves`, `z-index: 450` — above page content, below the header, chapter menu,
  lightbox, grain and page veil) and waits until the page has finished loading before fetching the
  atlas, then fades in over about two seconds.
- Each particle tumbles, sways on a shared slow wind, and foreshortens as it turns; when it leaves
  the bottom it re-enters at the top with a new sprite. The count scales with viewport area —
  about 18 on a 1440 × 1000 desktop and 8 on a phone — with roughly a quarter of them blossoms,
  and the canvas resolution is capped at 2× DPR. Tune count, speeds, sizes and alphas in
  `assets/js/falling.js` (`countFor` and `spawn`).
- The effect pauses and clears while the tab is hidden, stays off under
  `prefers-reduced-motion: reduce` (and stops/starts if that preference changes), and is hidden
  in print. If the atlas is ever regenerated, update `ATLAS_W`, `ATLAS_H`, `LEAVES` and `BLOSSOMS`
  in `assets/js/falling.js` to match.

## Behaviour notes

- **Navigation:** GSAP-driven page transitions where available, with a CSS fallback; the full-screen
  chapter menu is focus-trapped, closable with `Esc`, and keyboard operable.
- **Sound:** the header sound button plays “The Codex Breathes”, an original gothic soundscape
  synthesized live with WebAudio — nothing is downloaded and no audio files are shipped. It layers
  a slow D-minor choir progression (saw pairs and a soft sub through a low-pass filter, with a
  synthetic cathedral reverb), sparse inharmonic bell tones, low night wind with slow gusts, and
  rustling-leaf bursts that come and go in irregular clusters. Sound is off by default and starts
  only when the visitor presses the button. The on/off choice is kept in `sessionStorage`
  (`lvly:soundscape`) for the tab, so when the next chapter opens the button stays lit and the
  soundscape returns automatically if the browser allows it, otherwise on the visitor's first click
  or key press. Turning sound off fades out and closes the audio context after a moment; switching
  tabs suspends and resumes it. While the soundscape is on, hovering or keyboard-focusing a hand on
  the homepage plays a short magical glint (a quick rising run of glassy notes with a breath of
  air, sent through the same bell bus and cathedral reverb); tapping a hand on touch screens plays
  a slightly longer, fuller “select” glint instead. Glints are rate-limited so sweeping the pointer
  across several hands does not stack them, and they are silent while sound is muted. They are
  defined by `GLINTS` inside `createAmbient` in `assets/js/shell.js`, called from `activate()` in
  `assets/js/home.js`. The mix is tuned by level and spectrum measurements and has not been
  auditioned by ear — adjust `SOUND_LEVEL`, `GLINTS`, and the per-layer gains in
  `assets/js/shell.js` (`createAmbient`) to taste. Like the page-transition sound, the paper-flip
  sound on the résumé page's sheet switch is independent of the ambient-music toggle: it plays on
  the gesture that turns the sheet.
- **Fullscreen:** uses the browser Fullscreen API on supporting browsers.
- **Contact form:** validates fields, saves a session draft, and composes a `mailto:` message in the
  visitor's email app. Nothing is sent to or stored on a server; there is no third-party form service.
- **Reduced motion:** ambient animation, frame looping, cursor effects, the falling leaves &
  blossoms, and reveal transitions are toned down or disabled under `prefers-reduced-motion`.

## Known placeholders / items to confirm

- Contact email (`lovelypintes@gmail.com`) and phone (`0992 955 9256`) come from the uploaded résumé.
  The LinkedIn URL is not yet listed.
- Project AERIS, Ride Companion, the Uniform Detection System, LOELSKIEE Photography,
  Sleepywears.ph, and Hi, Baby! use real app and website screenshots (stored under
  `assets/img/website/`). AguhED has no live demo or screenshots in its repository, so its School
  Projects card uses a concept cover (`assets/img/aguhed-cover.svg`) and links to its GitHub source.
- **Ride Companion** is live on Google Play: its icon and portrait screenshots are pulled from the
  store listing (`assets/img/ride-companion-icon.png`, `assets/img/ride-companion-shot-1..5.jpg`).
  If the listing images change, re-download them and keep the same filenames.
- Sleepywears.ph's live deployment was offline at the time of writing, so only source links are
  shown. GMSAMS still appears in the contracts ledger but is no longer listed on the projects page.
- `resume.html` holds two sheets: the Résumé sheet mirrors `assets/Resume.pdf` and the CV sheet
  mirrors `assets/CV.pdf` (La Verdad Christian College, BSIS 4th Year, awards, experience, skills,
  and contact details). If you edit either PDF, update its sheet to match. The GitHub link in the
  sheet headers is from the site profiles, not the PDFs.
