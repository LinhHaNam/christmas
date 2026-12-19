# 🎄 Pixel Christmas Wonderland

A cozy, interactive 8-bit Christmas card. A procedurally drawn pixel-art winter
village surrounds a big decorated tree, while a little "wish terminal" turns your
own greeting into a typewriter RPG dialogue — with music, lights and snow you can
control.

Built with **Vite** and vanilla ES modules. No UI framework, no image assets, no
tracking, no network requests at runtime. Every pixel and every sound is generated
locally.

## Run it

```bash
npm install
npm run dev           # dev server with hot reload (http://localhost:5173)
npm run build         # production build into dist/ (ready for GitHub Pages)
npm run preview       # serve the production build (http://localhost:4173)
npm run build:single  # one self-contained pixel-christmas.html for sharing
```

Requires Node 20.19+ (or 22.12+). Tested on Node 24.

### Why double-clicking `index.html` shows a blank page

The `index.html` in the project root is the **Vite source template**. It loads
`/src/main.js` as an ES module and imports bare packages such as
`@fontsource/...`; browsers refuse to resolve those from `file://`. (If you do
open it from disk, the page now shows a short notice explaining this.)

Pick one of these instead:

| I want to… | Do this | Open |
| --- | --- | --- |
| Preview while developing | `npm run dev` | `http://localhost:5173` |
| Double-click a file / send it in a chat | `npm run build:single` | `pixel-christmas.html` in the project root |
| Publish for everyone | push to GitHub (see below) | `https://<user>.github.io/<repo>/` |

`pixel-christmas.html` is a single ~190 kB file with the JavaScript, CSS and
both pixel fonts inlined — it runs offline straight from `file://`, no server
needed.

## Publish on GitHub Pages

`vite.config.js` sets `base: './'`, so every asset URL in `dist/` is relative
and the site works at any project path (`https://<user>.github.io/<repo>/`).

1. Create a repository on GitHub and push this project to the `main` branch.
2. On GitHub open **Settings → Pages → Build and deployment** and set
   **Source** to **GitHub Actions**.
3. The bundled workflow `.github/workflows/deploy.yml` runs `npm ci` and
   `npm run build` on every push to `main`, uploads `dist/` and deploys it.
   Watch progress under the **Actions** tab; the live URL appears there and in
   **Settings → Pages**.

Notes:
- If your default branch is `master`, either rename it to `main` or change the
  branch in `.github/workflows/deploy.yml`.
- `dist-single/` and `pixel-christmas.html` are only for offline sharing and are
  git-ignored; the Pages workflow uses `dist/`.

## What's inside

### The scene
- **Pixel-art world** drawn with crisp, `shape-rendering="crispEdges"` SVG and
  layered CSS: night sky, twinkling pixel stars, occasional shooting stars,
  snow-covered hills, pines, a tiny hilltop village, a cozy cabin with a smoking
  chimney and candy-striped windows, a snowman and two giant candy canes.
- **A big central Christmas tree** with four tiers, snow on the branches, garlands,
  blinking pixel LEDs, six colors of ornaments, a golden bell and a glowing star.
- **Falling snow** on a full-screen canvas, with pixel sparkle bursts on clicks.
- **Top LED string** with 12–30 individual colored bulbs, wired on a sagging cord.
  Each bulb can be poked for sparkles.
- **Christmas countdown** that ticks live to December 25 and switches to a
  "MERRY CHRISTMAS!" state on the day itself.

### Things to click
| Element | What happens |
| --- | --- |
| Tree | Sparkle burst, lights up the scene aura, chime |
| Golden star | "Magic" flash, star spin, four waves of gold sparkles |
| Golden bell | Rings with a wiggle, gold sparkles, bell tone |
| Gifts (5) | Open with a lid pop, reveal the prize and a random surprise message |
| Wish stars | Open the letter that belongs to that wish (sender, recipient, message, date) |
| Cabin | Windows flare, chimney puffs, warm sparkle burst |
| Snowman | Jiggles, cool-colored sparkles |
| Candy canes | Sweet sparkles and a bell tone |
| LED bulbs | Poke animation and sparkles |
| Snowflakes / empty sky | Sparkle burst (louder burst when you hit a flake) |

### Wish terminal
- **Recipient, sender and message** fields with a live 240-character counter.
- **Four themes** — Cozy Red, Aurora, Golden, Peppermint — that repaint both the
  terminal frame and the dialogue box.
- **Four templates** (Classic, Cozy, Cheeky, Elegant) that fill the message and
  switch to a matching theme; the active template is highlighted.
- **Random** greeting picker and **Copy** (Clipboard API with an
  `execCommand` fallback).
- **Send Wishes** runs a sparkle burst, retypes Santa's dialogue as an old-school
  RPG text box (with a blinking caret and a "continue" arrow), announces the
  result through a polite live region — and turns the wish into a brand-new
  **wish star** in the night sky.
- **Reset** clears the draft wish and restores the defaults (sent stars stay in
  the sky).
- The draft wish, all sent wish stars and every setting are **persisted in
  `localStorage`** and restored on your next visit.

### Wish stars & letters
- **Every sent wish becomes its own pixel star** in the sky beside the tree.
  Stars are colored by the wish's theme (Cozy Red = gold, Aurora = ice blue,
  Golden = honey gold, Peppermint = pink), twinkle independently and are laid
  out automatically so they never cover the tree, the golden star, the hint bar
  or each other — at any screen size.
- **Click or tap a star to open its letter.** The letter is styled like cozy
  stationery: a postage stamp, postmark, ruled paper, `FROM` / `TO` header,
  "Dear …," salutation, ruled lines, "With love," sign-off, a signature in the
  wish's theme color and a wax seal.
- The letter is a real modal dialog: focus moves to it on open, `Tab` stays
  inside, the backdrop / `Escape` / **CLOSE ✕** dismiss it, and focus returns
  to the star you came from. Body text is set with `textContent` and the title
  and body are wired through `aria-labelledby` / `aria-describedby`.
- Hovering or keyboard-focusing a star shows a tiny `TO <name>` tag, and its
  accessible name reads "Open the letter from <sender> to <recipient>".
- Up to **20 letters** are kept (`pixel-christmas-wish-stars.v1`); on phones a
  full sky switches to a compact star size so even 20 stars stay clear of each
  other. Sending a 21st wish lets the oldest star fade out to make room.
- On narrow or short screens the letter scrolls inside the overlay, so it always
  fits a 320 px phone or a landscape phone.

### HUD controls
- **Lights: ON / OFF** — dims the top LED string, tree LEDs and star glow.
- **Pattern** — cycles Twinkle → Chase → Wave → Steady across the whole scene.
- **Music: ON / OFF** — off by default and never autoplays. When enabled it plays
  a synthesized, public-domain "Jingle Bells" (triangle lead, sine bass and noise
  sleigh bells) via the Web Audio API.
- **Volume** slider (0–100) for music and sound effects.
- **Snow: ON / OFF** — fades the snowfall in and out.

## Accessibility & performance
- Semantic landmarks (`header`, `main`, `aside`, `footer`), real `<button>`s, a
  labeled `<form>`, and visible `:focus-visible` outlines.
- Every interactive scene element is reachable by keyboard (`Tab`, then `Enter`
  or `Space`); `Escape` closes the gift dialog.
- Decorative art is hidden from assistive tech; the typed dialogue is mirrored
  into an `aria-live="polite"` region, and the toast uses `role="status"`.
- `prefers-reduced-motion` is honored: CSS animations are turned off, the
  typewriter prints instantly, and the snow uses fewer, slower flakes.
- Animations are limited to `transform`/`opacity`/`filter`, snow lives on a single
  canvas with a capped device pixel ratio, and the animation loop pauses when the
  browser tab is hidden.
- No horizontal overflow from 320 px phones up to 1920 px desktops; short laptop
  screens (e.g. 1366 × 768) get a compact layout that keeps the HUD in view.

## Project layout

```
index.html                  semantic page skeleton (dev template)
vite.config.js              relative base for Pages + single-file build
.github/workflows/deploy.yml  build & deploy dist/ to GitHub Pages
src/
  main.js                   boots every module and wires sound effects
  components/
    sky.js                  seeded pixel star field
    lights.js               LED wire geometry + bulbs
    tree.js                 procedural tree SVG + interactions
    backdrop.js             hills, village, cabin, snowman, candy canes
    gifts.js                gift SVGs + surprise dialog
    wishStars.js            wish stars in the sky + the letter dialog
    wishes.js               wish form, dialogue typewriter, persistence
    controls.js             lights / pattern / music / volume / snow HUD
    countdown.js            live countdown to Christmas
  core/
    audio.js                Web Audio synth, music scheduler, SFX
    snow.js                 snow + sparkle particle canvas
    utils.js                seeded RNG, debounce, typewriter, storage, helpers
  data/
    greetings.js            templates, greetings, gift surprises, palettes
  styles/
    base.css                tokens, frames, sky, LED bar, header, HUD, toast
    scene.css               stage, tree, gifts, backdrop, gift dialog
    wish.css                wish terminal + RPG dialogue
    letter.css              wish stars + stationery letter overlay
    responsive.css          breakpoints, compact laptop layout, reduced motion
```

Fonts are bundled locally from `@fontsource/press-start-2p` and
`@fontsource/vt323`; the project works offline once installed.

## Notes
- "Jingle Bells" (James Lord Pierpont, 1857) is in the public domain. All sound is
  synthesized at runtime with oscillators and generated noise — there are no audio
  files to license.
- Clipboard access needs a secure context (`localhost` or HTTPS); if it is blocked
  the app falls back to a manual copy selection and says so in the toast.
- All art is original procedural SVG/CSS/Canvas, so the project ships with zero
  image files.
