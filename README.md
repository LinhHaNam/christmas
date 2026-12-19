# 🎄 Pixel Christmas Wonderland

A cozy, interactive 8-bit Christmas card. A procedurally drawn pixel-art winter
village surrounds a big decorated tree, while a little "wish terminal" turns your
own greeting into a typewriter RPG dialogue — with music, lights and snow you can
control.

Built with **Vite** and vanilla ES modules. No UI framework, no image assets, no
tracking. Every pixel and every sound is generated locally. The page only talks
to its own site: it reads `wishes.json` (the shared wish list) and — when the
bundled zero-dependency Node server is running — posts new wishes to
`/api/wishes`, which appends them straight into `wishes.json` like a tiny JSON
database.

## Run it

```bash
npm install
npm run dev           # dev server with hot reload (http://localhost:5173)
npm start             # build + run the JSON DB server (http://localhost:3000) — wishes save straight to wishes.json
npm run server        # same server without rebuilding (serves dist/ + /api/wishes)
npm run build         # builds dist/ AND refreshes the standalone index.html + pixel-christmas.html
npm run preview       # serve the production build read-only (http://localhost:4173)
npm run build:single  # only refresh the standalone root index.html + pixel-christmas.html
```

Requires Node 20.19+ (or 22.12+). Tested on Node 24.

### Which file do I open?

| I want to… | Do this | Open |
| --- | --- | --- |
| Just look at the site / send it to someone | nothing (already built) | `index.html` or `pixel-christmas.html` in the project root |
| Run the live JSON wish database | `npm start` | `http://localhost:3000` |
| Preview while developing | `npm run dev` | `http://localhost:5173` |
| Publish for everyone (static) | push to GitHub (see below) | `https://<user>.github.io/<repo>/` |

- The **root `index.html`** and its identical twin **`pixel-christmas.html`** are
  generated standalone files (~190 kB each) with the JavaScript, CSS and both
  pixel fonts inlined. They run offline straight from `file://` — double-click
  them, email them, or drop them in a chat.
- The editable source lives in **`src/`**, with **`src/index.html`** as the Vite
  template. It imports `main.js` and bare npm packages such as `@fontsource/...`,
  so opening *that* file from disk cannot work (it shows a short notice saying
  so). Use `npm run dev` for it, and run `npm run build` after editing to
  refresh the standalone files in the project root.

## Share wishes with every visitor (`wishes.json`)

`wishes.json` in the project root is the **wish database**: a plain JSON array
that every visitor sees as stars in the sky, and that can grow by itself. It
starts with a welcome letter from Santa.

There are two ways the site works, and it picks the right one automatically:

### A. Live JSON database — `npm start` (writes go straight into `wishes.json`)

`npm start` builds the site and starts `server.js` (a tiny zero-dependency Node
server) on `http://localhost:3000`:

- It serves `dist/` and answers `GET /wishes.json` from the **root
  `wishes.json`** with a `X-Wish-DB: 1` header. The page notices that header and
  switches into database mode.
- Pressing **Send Wishes** calls `POST /api/wishes`; the server validates the
  fields, gives the wish a unique `id` + ISO `createdAt`, and **appends it
  atomically** (temp file + rename) to `wishes.json` on disk.
- The new star appears right away for the sender, and every other visitor gets
  it on their next page load or on the automatic refresh (every 30 s while the
  tab is visible, and when the tab becomes visible again).
- `GET /api/wishes` returns the clean list with the same ISO-date shape as the
  file. `GET /wishes.json` always reads the current file, so hand edits show up
  without restarting.
- If the API is unreachable or answers with a server error, the page falls back
  to a local star and tells you: `WISH DB BUSY ✦ SAVED ON THIS DEVICE ONLY`.
  If you hit the spam limit it says `TOO MANY WISHES ✦ PLEASE WAIT A MOMENT`.

Server settings (environment variables):

| Variable | Default | Meaning |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `HOST` | `0.0.0.0` | Interface to bind |
| `WISHES_FILE` | `./wishes.json` | Path of the JSON database (relative to the project) |
| `WISHES_RATE_LIMIT` | `30` | Max `POST /api/wishes` per IP per window |
| `WISHES_RATE_WINDOW_MS` | `60000` | Rate-limit window in milliseconds |

Built-in protection: requests are limited to 8 KB, names to 24 characters
(default `Friend` / `Santa`), messages are required and capped at 240 characters,
themes must be `cozy`, `aurora`, `golden` or `peppermint` (anything else becomes
`cozy`), unknown fields (like a forged `id`) are ignored, the file keeps the
newest **500** wishes, and at most 20 stars are drawn in the sky. `EXPORT JSON`
in database mode downloads a pretty-printed backup of the visible wishes.

To share the live database with the world, run `npm start` on any Node host
(Render, Railway, Fly.io, a VPS, a Raspberry Pi…) with your domain / HTTPS in
front. `server.js` needs no database package — `wishes.json` **is** the
database. Keep a backup of the file, and edit or delete entries in it whenever
you want to moderate.

> **GitHub Pages cannot do this part.** Pages only serves static files and
> rejects `POST` requests, so on `https://<user>.github.io/<repo>/` the page
> stays in static mode below. You can still open it, make wishes and export
> them — they just cannot be written back to the repository from a browser.

### B. Static hosting (GitHub Pages, `npm run preview`, standalone files)

On a static host there is nowhere to write wishes, so:

**Publish a wish you wrote on the site**

1. Fill in the wish terminal and press **Send Wishes**. The new star appears in
   your own browser only — it is stored in `localStorage`.
2. Click **EXPORT JSON** in the HUD. The browser downloads `wishes.json` with
   every star currently in your sky (shared + your own).
3. Replace the `wishes.json` in the project root with the downloaded file, then
   commit and push (or upload it to your server).
4. Every visitor now sees those stars on their next page load (the page also
   refreshes them automatically while open).

**Edit by hand**

`wishes.json` is a plain JSON array (the build stops with a clear message if it
is not valid JSON). Each entry looks like:

```json
{
  "id": "santa-welcome",
  "recipient": "Friend",
  "sender": "Santa",
  "message": "Merry Christmas! May your days be merry, bright, and full of cozy pixel magic.",
  "theme": "golden",
  "createdAt": "2026-12-25T12:00:00.000Z"
}
```

- `id` — unique string; missing or duplicate ids are repaired automatically.
- `recipient`, `sender` — up to 24 characters each (defaults: `Friend` / `Santa`).
- `message` — required, up to 240 characters (newlines allowed).
- `theme` — `cozy`, `aurora`, `golden` or `peppermint` (falls back to `cozy`).
- `createdAt` — ISO date string or millisecond timestamp; shown as `DEC 25` on
  the letter.

**How the page picks it up**

- At **build time** the list is inlined into `index.html`,
  `pixel-christmas.html` and `dist/index.html`, so shared stars show up even
  offline / inside the single-file copy.
- `dist/wishes.json` (and a dev-server route) is also **fetched at runtime** on
  http/https. Editing `wishes.json` alone — for example directly on GitHub in
  branch-deploy mode, or on your own server — updates the shared stars for
  everyone on the next page load without rebuilding anything.
- Only the bundled Node server marks `/wishes.json` as writable; GitHub Pages,
  `vite preview`, `vite dev` and `file://` all stay in read-only/static mode.
- Invalid entries (empty message, wrong types) are dropped, duplicates are
  removed, and a shared wish wins over an identical local copy so nobody sees the
  same wish twice after you publish it.
- Shared stars come first in the sky and are never pushed out by visitors' own
  stars; the 20-star limit applies to the total.

## Publish on GitHub Pages

`vite.config.js` sets `base: './'`, so every asset URL in `dist/` is relative and
the site works at any project path (`https://<user>.github.io/<repo>/`).
There are two ways to publish, and both work out of the box:

**A. Let GitHub Actions build and deploy `dist/` (recommended for ongoing edits)**

1. On GitHub open **Settings → Pages → Build and deployment** and set **Source**
   to **GitHub Actions**.
2. Push to `main` (or run the workflow from the **Actions** tab). The bundled
   `.github/workflows/deploy.yml` runs `npm ci` and `npm run build`, uploads
   `dist/` and deploys it. The live URL appears in the run summary and under
   **Settings → Pages**. Future edits deploy automatically on every push.

**B. Deploy straight from the branch (zero configuration)**

Choose **Source → Deploy from a branch → `main` / `/ (root)`**. GitHub Pages
then serves the committed root `index.html`, which is already the complete
single-file site. In this mode run `npm run build && git add -A && git commit`
after any source change so the root `index.html` stays in sync. The workflow
detects this mode, builds as a check and skips the Actions deploy gracefully
instead of failing.

Notes:
- If your default branch is `master`, either rename it to `main` or change the
  branch in `.github/workflows/deploy.yml`.
- `dist/`, `dist-single/` and `pixel-christmas.html` are git-ignored. The root
  `index.html` **must stay committed** for option B (and for anyone opening the
  repo from disk).
- `wishes.json` is committed. In option A every push rebuilds `dist/` with it
  (including `dist/wishes.json`). In option B the root `index.html` fetches the
  committed `wishes.json` at runtime, so editing only `wishes.json` updates the
  live shared stars right away — run `npm run build` when convenient so the
  inlined fallback in `index.html` and the shareable `pixel-christmas.html` match.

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
| Cabin | Windows flare, chimney puffs, warm sparkle burst — **click 3 times to open the secret wish terminal**; one click while it is open hides it again (look for the blinking `3×` tag) |
| Snowman | Jiggles, cool-colored sparkles |
| Candy canes | Sweet sparkles and a bell tone |
| LED bulbs | Poke animation and sparkles |
| Snowflakes / empty sky | Sparkle burst (louder burst when you hit a flake) |

### Wish terminal
- **The terminal is a secret.** It is hidden when the page loads: the scene uses
  the full width and no wish form is shown. Click/tap the cozy cabin **3 times**
  (within 4 seconds; then the third click opens it) and the wish terminal
  reveals itself with a toast. While it is open, **one click on the cabin hides
  it again** (the toast says so, and the `3×` tag comes back). The cabin is a
  real button: `Tab` to it and press `Enter`/`Space` three times to open, then
  once more to hide; its `aria-expanded` and label follow the state.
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
- Up to **20 stars** are shown at once: public stars from `wishes.json` first,
  then up to 19 of your own (kept in `pixel-christmas-wish-stars.v1`). On phones
  a full sky switches to a compact star size so even 20 stars stay clear of each
  other. Sending a wish when the sky is full lets the oldest local star fade out
  to make room.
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
- **Export JSON** — downloads every visible star as `wishes.json`: a backup of
  the JSON database when running on `npm start`, or the file to publish in
  static mode (see above).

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
index.html                  generated standalone site (also serves Pages branch deploys)
pixel-christmas.html        identical standalone copy for sharing (git-ignored)
wishes.json                 the JSON wish database (shared list; written by server.js)
server.js                   tiny Node static + JSON DB server (`npm start`, port 3000)
server/
  wishStore.js              read / clean / validate / atomic-write wishes.json
  wishApi.js                GET + POST /api/wishes with size + rate limits
vite.config.js              relative base for Pages + inlines wishes.json + single-file build
.github/workflows/deploy.yml  build & deploy dist/ to GitHub Pages (Actions mode)
src/
  index.html                Vite source template (used by `npm run dev`)
  main.js                   boots every module and wires sound effects
  components/
    sky.js                  seeded pixel star field
    lights.js               LED wire geometry + bulbs
    tree.js                 procedural tree SVG + interactions
    backdrop.js             hills, village, cabin, snowman, candy canes
    gifts.js                gift SVGs + surprise dialog
    wishTerminal.js         hidden terminal: 3 cabin knocks open, 1 hides
    wishStars.js            wish stars in the sky + the letter dialog + API submit
    wishes.js               wish form, dialogue typewriter, persistence
    controls.js             lights / pattern / music / volume / snow HUD
    countdown.js            live countdown to Christmas
  core/
    wishModel.js            shared wish validation, cleaning, ids, signatures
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
- **GitHub Pages is static**: it cannot accept `POST /api/wishes`, so wishes
  sent there stay on the visitor's device + `EXPORT JSON`. For wishes that save
  straight into `wishes.json` for everyone, run `npm start` on a Node host (the
  same build also works on Pages for read-only browsing).
- The JSON database has no login (anyone can send a wish through the form, just
  like any guestbook): keep the rate limit sensible, and edit `wishes.json` to
  remove anything you do not want to keep. When running behind a reverse proxy,
  all requests may appear to come from the proxy IP; adjust `WISHES_RATE_LIMIT`
  or the proxy headers if you need per-visitor limits.
- "Jingle Bells" (James Lord Pierpont, 1857) is in the public domain. All sound is
  synthesized at runtime with oscillators and generated noise — there are no audio
  files to license.
- Clipboard access needs a secure context (`localhost` or HTTPS); if it is blocked
  the app falls back to a manual copy selection and says so in the toast.
- All art is original procedural SVG/CSS/Canvas, so the project ships with zero
  image files.
