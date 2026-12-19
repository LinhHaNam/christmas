export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export const pad2 = (value) => String(value).padStart(2, '0');

export function seededRandom(seed = 1225) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function debounce(fn, wait = 250) {
  let timer = null;
  const debounced = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

export function typeText(
  element,
  text,
  { cps = 32, onDone, onTick, reduced = prefersReducedMotion() } = {},
) {
  let timer = null;
  let cancelled = false;

  const cancel = () => {
    cancelled = true;
    clearTimeout(timer);
  };

  if (reduced) {
    element.textContent = text;
    onTick?.();
    onDone?.();
    return cancel;
  }

  element.textContent = '';
  const characters = Array.from(text);
  let index = 0;

  const tick = () => {
    if (cancelled) return;
    if (index >= characters.length) {
      onDone?.();
      return;
    }

    const character = characters[index++];
    element.textContent += character;
    onTick?.();

    if (index >= characters.length) {
      onDone?.();
      return;
    }

    let delay = 1000 / cps;
    if (character === '\n') delay += 100;
    else if (/[.!?]/.test(character)) delay += 130;
    else if (/[,;:]/.test(character)) delay += 65;

    timer = setTimeout(tick, delay);
  };

  tick();
  return cancel;
}

export async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* Clipboard API can be blocked; fall back below. */
  }

  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.left = '-9999px';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  area.remove();
  return copied;
}

export function floatText(x, y, text, color = '#ffcf5c') {
  const element = document.createElement('span');
  element.className = 'float-text';
  element.textContent = text;
  element.style.left = `${x}px`;
  element.style.top = `${y}px`;
  element.style.setProperty('--float-color', color);
  document.body.appendChild(element);
  window.setTimeout(() => element.remove(), 1500);
}

export function loadJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Storage can be unavailable in private mode. */
  }
}

export function removeKey(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* no-op */
  }
}
