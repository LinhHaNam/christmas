import { THEMES } from '../data/greetings.js';
import { loadJson, saveJson } from '../core/utils.js';

const STORAGE_KEY = 'pixel-christmas-wish-stars.v1';
const SHARED_FILE = 'wishes.json';
const MAX_STARS = 20;
const DENSE_STARS = 14;

/* Pixel star drawn on a 16×16 grid (a single path keeps the markup light). */
const STAR_PATH =
  'M7 0h2v2h-2zM6 2h4v2h-4zM5 4h6v1h-6zM0 5h16v1h-16zM1 6h14v1h-14zM2 7h12v1h-12z' +
  'M3 8h10v2h-10zM2 10h4v1h-4zM10 10h4v1h-4zM1 11h4v1h-4zM11 11h4v1h-4z' +
  'M0 12h3v1h-3zM13 12h3v1h-3zM0 13h2v1h-2zM14 13h2v1h-2z';

/* Mirrors the tiers in tree.js so stars never land on the branches. */
const TIERS = [
  { top: 64, bottom: 208, topW: 32, bottomW: 168 },
  { top: 148, bottom: 284, topW: 100, bottomW: 240 },
  { top: 232, bottom: 360, topW: 160, bottomW: 300 },
  { top: 318, bottom: 436, topW: 220, bottomW: 368 },
];

function starMarkup() {
  return `
    <svg class="wish-star__art" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" focusable="false">
      <path d="${STAR_PATH}" fill="var(--star-deep)" transform="translate(0 1)"/>
      <path d="${STAR_PATH}" fill="currentColor"/>
      <g fill="var(--star-hi)">
        <rect x="7" y="1" width="2" height="2"/>
        <rect x="5" y="5" width="2" height="1"/>
        <rect x="9" y="6" width="2" height="1"/>
        <rect x="3" y="8" width="2" height="1"/>
      </g>
    </svg>
  `;
}

function hash(a, b, c = 0) {
  let h =
    (Math.imul(a + 1, 374761393) +
      Math.imul(b + 1, 668265263) +
      Math.imul(c + 1, 1440662683)) |
    0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

let idCounter = 0;
function createId() {
  idCounter += 1;
  return `star-${Date.now().toString(36)}-${idCounter.toString(36)}-${Math.floor(Math.random() * 46656).toString(36)}`;
}

function cleanName(value, fallback) {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(/\s+/g, ' ').trim().slice(0, 24);
  return cleaned || fallback;
}

function toTimestamp(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0 ? value : Date.now();
  }
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return Date.now();
}

export function normalizeWish(raw, fallbackId = createId()) {
  if (!raw || typeof raw !== 'object') return null;
  const message =
    typeof raw.message === 'string'
      ? raw.message.replace(/\r\n/g, '\n').trim().slice(0, 240)
      : '';
  if (!message) return null;
  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim().slice(0, 60) : fallbackId,
    recipient: cleanName(raw.recipient, 'Friend'),
    sender: cleanName(raw.sender, 'Santa'),
    message,
    theme: THEMES.includes(raw.theme) ? raw.theme : 'cozy',
    createdAt: toTimestamp(raw.createdAt),
  };
}

/* Same recipient, sender, words, theme and timestamp means the same wish. */
function contentSignature(wish) {
  return JSON.stringify([wish.recipient, wish.sender, wish.message, wish.theme, wish.createdAt]);
}

function signatureOfList(list) {
  return list.map((wish) => `${wish.id}#${contentSignature(wish)}`).join('|');
}

/*
 * Cleans a raw JSON array: drops invalid entries and duplicate content, gives
 * every wish a unique id. Used for both `wishes.json` and localStorage.
 */
function normalizeWishList(rawList, prefix) {
  const seenIds = new Set();
  const seenContent = new Set();
  const list = [];
  rawList.forEach((raw, index) => {
    const wish = normalizeWish(raw, `${prefix}-${index + 1}`);
    if (!wish) return;
    let id = wish.id;
    let bump = 1;
    while (seenIds.has(id)) {
      id = `${prefix}-${index + 1}-${bump}`;
      bump += 1;
    }
    seenIds.add(id);
    const entry = { ...wish, id };
    const content = contentSignature(entry);
    if (seenContent.has(content)) return;
    seenContent.add(content);
    list.push(entry);
  });
  return list;
}

/* Shared wishes are inlined into the page at build/dev time by vite.config.js. */
function readSharedSeed() {
  const holder = document.getElementById('shared-wishes');
  if (!holder) return [];
  try {
    const parsed = JSON.parse(holder.textContent || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatDate(timestamp) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return 'DEC 25';
  const month = date.toLocaleString('en-US', { month: 'short' }).replace('.', '').toUpperCase();
  return `${month} ${date.getDate()}`;
}

function foliageWidthSvg(y) {
  let widest = 0;
  for (const tier of TIERS) {
    if (y < tier.top || y > tier.bottom) continue;
    const t = (y - tier.top) / (tier.bottom - tier.top);
    const width = tier.topW + (tier.bottomW - tier.topW) * t ** 0.9;
    if (width > widest) widest = width;
  }
  return widest;
}

/*
 * Candidate spots for wish stars: a jittered grid inside the stage whose
 * points stay clear of the tree silhouette, the golden star, the hint bar
 * and the scenery near the horizon. All coordinates are local to the stage.
 */
function computeCandidates(stageRect, size) {
  const W = stageRect.width;
  const H = stageRect.height;
  const half = size / 2;
  const pad = half + 4;

  const treeEl = document.getElementById('tree');
  const treeRect = treeEl?.getBoundingClientRect();
  let treeBox = null;
  if (treeRect && treeRect.width > 10 && treeRect.height > 10) {
    treeBox = {
      cx: treeRect.left - stageRect.left + treeRect.width / 2,
      top: treeRect.top - stageRect.top,
      width: treeRect.width,
      height: treeRect.height,
    };
  }

  const exclusions = [];
  const addLocal = (rect, grow) => {
    if (!rect || rect.width < 2 || rect.height < 2) return;
    exclusions.push({
      left: rect.left - stageRect.left - grow,
      right: rect.right - stageRect.left + grow,
      top: rect.top - stageRect.top - grow,
      bottom: rect.bottom - stageRect.top + grow,
    });
  };

  addLocal(treeEl?.querySelector('.star-hit')?.getBoundingClientRect(), half + 5);
  for (const selector of ['.stage__hint', '#village', '#cabin', '#snowman']) {
    addLocal(document.querySelector(selector)?.getBoundingClientRect(), half + 3);
  }

  const hills = document.getElementById('hills');
  const hillsTop = hills ? hills.getBoundingClientRect().top - stageRect.top : H * 0.56;
  const maxY = Math.min(H * 0.5, hillsTop - pad - 4);
  if (maxY < pad) return [];

  const inFoliage = (x, y) => {
    if (!treeBox) return false;
    const v = (y + half - treeBox.top) / treeBox.height;
    if (v <= 0) return false;
    const width = foliageWidthSvg(Math.min(v, 1) * 480);
    if (width <= 0) return false;
    const halfWidth = ((width + 26) / 800) * treeBox.width;
    return Math.abs(x - treeBox.cx) < halfWidth + half;
  };

  const step = Math.max(9, Math.round(size * 0.34));
  const jitter = step * 0.3;
  const candidates = [];
  let row = 0;
  for (let gy = pad; gy <= maxY; gy += step, row += 1) {
    let col = 0;
    for (let gx = pad; gx <= W - pad; gx += step, col += 1) {
      const x = gx + (hash(col, row, 11) - 0.5) * 2 * jitter;
      const y = gy + (hash(col, row, 29) - 0.5) * 2 * jitter;
      if (x < 2 || x > W - 2 || y < 2 || y > maxY + 2) continue;
      if (inFoliage(x, y)) continue;
      if (exclusions.some((r) => x > r.left && x < r.right && y > r.top && y < r.bottom)) continue;
      candidates.push({ x, y });
    }
  }
  return candidates;
}

/*
 * Farthest-point sampling: the first star starts in the upper-left corner of
 * the sky and every following star lands as far as possible from the others.
 * Because the sequence only depends on the stage, new stars never move the
 * stars that already exist, and resizing keeps the same constellation order.
 */
function pickPositions(candidates, count, W, H) {
  const chosen = [];
  if (!candidates.length) {
    for (let i = 0; i < count; i += 1) chosen.push({ x: W * 0.1, y: H * 0.1 });
    return chosen;
  }

  const used = new Uint8Array(candidates.length);
  const target = { x: W * 0.085, y: H * 0.1 };
  let first = 0;
  let firstDist = Infinity;
  for (let i = 0; i < candidates.length; i += 1) {
    const dx = candidates[i].x - target.x;
    const dy = candidates[i].y - target.y;
    const d = dx * dx + dy * dy;
    if (d < firstDist) {
      firstDist = d;
      first = i;
    }
  }
  used[first] = 1;
  chosen.push(candidates[first]);

  while (chosen.length < count) {
    let pick = -1;
    let pickDist = -1;
    for (let i = 0; i < candidates.length; i += 1) {
      if (used[i]) continue;
      const candidate = candidates[i];
      let minDist = Infinity;
      for (let j = 0; j < chosen.length; j += 1) {
        const dx = candidate.x - chosen[j].x;
        const dy = candidate.y - chosen[j].y;
        const d = dx * dx + dy * dy;
        if (d < minDist) minDist = d;
      }
      if (minDist > pickDist + 0.5) {
        pickDist = minDist;
        pick = i;
      }
    }
    if (pick < 0) {
      const last = chosen[chosen.length - 1] || { x: W * 0.1, y: H * 0.1 };
      chosen.push({ x: last.x, y: last.y });
      continue;
    }
    used[pick] = 1;
    chosen.push(candidates[pick]);
  }
  return chosen;
}

export function initWishStars({ stage, layer, burst, audio, palettes, toast }) {
  const emptyHint = document.getElementById('wish-stars-empty');
  const overlay = document.getElementById('letter-overlay');
  const dialog = document.getElementById('letter-dialog');
  const senderEl = document.getElementById('letter-sender');
  const recipientEl = document.getElementById('letter-recipient');
  const dearEl = document.getElementById('letter-dear');
  const bodyEl = document.getElementById('letter-body');
  const signatureEl = document.getElementById('letter-signature');
  const metaEl = document.getElementById('letter-meta');
  const closeButton = document.getElementById('letter-close');
  const exportButton = document.getElementById('btn-export-wishes');

  const buttons = new Map();
  let lastTriggerId = null;
  let queued = false;

  /*
   * Two lists feed the sky:
   *   • sharedWishes — public letters from wishes.json, shown to every visitor;
   *   • localWishes  — letters this browser sent (localStorage).
   * Shared stars come first and are never pushed out by local ones.
   */
  let sharedWishes = normalizeWishList(readSharedSeed(), 'shared').slice(-MAX_STARS);
  const storedLocal = loadJson(STORAGE_KEY);
  const rawLocal = Array.isArray(storedLocal) ? storedLocal : [];
  let localWishes = normalizeWishList(rawLocal, 'star').slice(-MAX_STARS);
  if (localWishes.length !== rawLocal.length) saveJson(STORAGE_KEY, localWishes);

  function visibleLocalWishes() {
    const capacity = Math.max(0, MAX_STARS - sharedWishes.length);
    if (!capacity) return [];
    const sharedIds = new Set(sharedWishes.map((wish) => wish.id));
    const sharedContent = new Set(sharedWishes.map(contentSignature));
    return localWishes
      .filter((wish) => !sharedIds.has(wish.id) && !sharedContent.has(contentSignature(wish)))
      .slice(-capacity);
  }

  function visibleWishes() {
    return [...sharedWishes, ...visibleLocalWishes()];
  }

  function createButton(wish, index) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'wish-star';
    button.dataset.wishId = wish.id;
    button.dataset.theme = wish.theme;
    button.setAttribute('aria-label', `Open the letter from ${wish.sender} to ${wish.recipient}`);
    button.title = `A letter from ${wish.sender} to ${wish.recipient}`;
    button.style.setProperty('--wish-dur', `${(2.3 + hash(index, 3) * 1.9).toFixed(2)}s`);
    button.style.setProperty('--wish-delay', `${(-hash(index, 7) * 3.2).toFixed(2)}s`);
    button.innerHTML = starMarkup();

    const tag = document.createElement('span');
    tag.className = 'wish-star__tag';
    tag.setAttribute('aria-hidden', 'true');
    tag.textContent = `TO ${wish.recipient.toUpperCase()}`;
    button.appendChild(tag);

    button.addEventListener('click', () => openLetter(wish, button));
    return button;
  }

  function layoutStars() {
    queued = false;
    const list = visibleWishes();
    if (!list.length) return;
    const stageRect = stage.getBoundingClientRect();
    if (stageRect.width < 10 || stageRect.height < 10) return;

    const size = parseFloat(getComputedStyle(layer).getPropertyValue('--wish-star-size')) || 44;
    const candidates = computeCandidates(stageRect, size);
    const spots = pickPositions(candidates, list.length, stageRect.width, stageRect.height);

    list.forEach((wish, index) => {
      const button = buttons.get(wish.id);
      const spot = spots[index];
      if (!button || !spot) return;
      button.style.left = `${spot.x.toFixed(1)}px`;
      button.style.top = `${spot.y.toFixed(1)}px`;
    });
  }

  function scheduleLayout() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(layoutStars);
  }

  function persist() {
    saveJson(STORAGE_KEY, localWishes);
  }

  function updateMeta() {
    const count = visibleWishes().length;
    layer.setAttribute(
      'aria-label',
      count === 0 ? 'Wish stars' : `Wish stars, ${count} ${count === 1 ? 'letter' : 'letters'}`,
    );
    layer.classList.toggle('is-dense', count >= DENSE_STARS);
    if (emptyHint) emptyHint.hidden = count > 0;
  }

  function renderAll() {
    for (const button of buttons.values()) button.remove();
    buttons.clear();
    visibleWishes().forEach((wish, index) => {
      const button = createButton(wish, index);
      buttons.set(wish.id, button);
      layer.appendChild(button);
    });
    updateMeta();
    layoutStars();
  }

  function openLetter(wish, trigger) {
    if (!overlay || !dialog) return;
    dialog.dataset.theme = wish.theme;
    if (senderEl) senderEl.textContent = wish.sender;
    if (recipientEl) recipientEl.textContent = wish.recipient;
    if (dearEl) dearEl.textContent = wish.recipient;
    if (bodyEl) bodyEl.textContent = wish.message;
    if (signatureEl) signatureEl.textContent = wish.sender;
    if (metaEl) metaEl.textContent = `${formatDate(wish.createdAt)} · NORTH POLE`;

    lastTriggerId = wish.id;
    overlay.hidden = false;
    document.documentElement.classList.add('is-letter-open');
    closeButton?.focus({ preventScroll: true });

    const rect = trigger.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    burst(x, y, {
      count: 26,
      speed: 180,
      size: 3,
      colors: palettes.gold,
      gravity: 45,
    });
    audio.sfx('magic');
  }

  function closeLetter() {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    document.documentElement.classList.remove('is-letter-open');
    const trigger = lastTriggerId ? buttons.get(lastTriggerId) : null;
    lastTriggerId = null;
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    audio.sfx('click');
  }

  function addWish(input) {
    const capacity = Math.max(0, MAX_STARS - sharedWishes.length);
    if (!capacity) return null;
    const wish = normalizeWish({ ...input, id: createId(), createdAt: Date.now() });
    if (!wish) return null;

    const before = visibleLocalWishes();
    const removedWish = before.length >= capacity ? before[0] : null;

    localWishes.push(wish);
    while (localWishes.length > MAX_STARS) localWishes.shift();
    persist();

    const removedButton = removedWish ? (buttons.get(removedWish.id) ?? null) : null;
    if (removedWish) buttons.delete(removedWish.id);
    if (removedButton) {
      removedButton.classList.remove('is-new');
      removedButton.classList.add('is-leaving');
      removedButton.setAttribute('aria-hidden', 'true');
      removedButton.tabIndex = -1;
      window.setTimeout(() => removedButton.remove(), 380);
    }

    const button = createButton(wish, buttons.size);
    buttons.set(wish.id, button);
    layer.appendChild(button);

    updateMeta();
    layoutStars();

    button.classList.remove('is-new');
    void button.offsetWidth;
    button.classList.add('is-new');
    window.setTimeout(() => button.classList.remove('is-new'), 1200);

    const rect = button.getBoundingClientRect();
    return {
      element: button,
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  }

  /* Download every visible star as wishes.json so it can be published. */
  function exportWishes() {
    const list = visibleWishes();
    if (!list.length) {
      toast?.('NO WISHES TO EXPORT YET ✦');
      return;
    }
    const payload = list.map(({ id, recipient, sender, message, theme, createdAt }) => ({
      id,
      recipient,
      sender,
      message,
      theme,
      createdAt,
    }));
    const blob = new Blob([`${JSON.stringify(payload, null, 2)}\n`], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = SHARED_FILE;
    link.hidden = true;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    audio.sfx('success');
    toast?.('WISHES.JSON DOWNLOADED ✦ REPLACE wishes.json & PUBLISH', 3600);
  }

  /* ---------- first paint ---------- */
  renderAll();
  scheduleLayout();

  /* ---------- live refresh from wishes.json (http/https only) ---------- */
  if (
    (location.protocol === 'http:' || location.protocol === 'https:') &&
    typeof fetch === 'function'
  ) {
    const sharedUrl = new URL(SHARED_FILE, document.baseURI).href;
    fetch(sharedUrl, { cache: 'no-store' })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!Array.isArray(data)) return;
        const next = normalizeWishList(data, 'shared').slice(-MAX_STARS);
        if (signatureOfList(next) === signatureOfList(sharedWishes)) return;
        sharedWishes = next;
        renderAll();
        scheduleLayout();
      })
      .catch(() => {
        /* offline or single-file mode: the inlined wishes remain */
      });
  }

  /* ---------- events ---------- */
  closeButton?.addEventListener('click', closeLetter);
  exportButton?.addEventListener('click', exportWishes);
  overlay?.addEventListener('click', (event) => {
    if (event.target === overlay) closeLetter();
  });

  document.addEventListener('keydown', (event) => {
    if (!overlay || overlay.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeLetter();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      closeButton?.focus({ preventScroll: true });
    }
  });

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(scheduleLayout);
    observer.observe(stage);
  }
  window.addEventListener('resize', scheduleLayout, { passive: true });
  window.addEventListener('load', scheduleLayout, { once: true });
  document.fonts?.ready.then(scheduleLayout);

  return {
    addWish,
    count: () => visibleWishes().length,
  };
}
