import { THEMES } from '../data/greetings.js';

export const MAX_WISH_NAME = 24;
export const MAX_WISH_MESSAGE = 240;
export const MAX_STORED_WISHES = 500;

/* Same rules on the client (localStorage, wishes.json) and the Node server. */
export function cleanWishName(value, fallback) {
  if (typeof value !== 'string') return fallback;
  const cleaned = value
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_WISH_NAME);
  return cleaned || fallback;
}

export function cleanWishMessage(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .trim()
    .slice(0, MAX_WISH_MESSAGE);
}

let idCounter = 0;
export function createWishId(prefix = 'star') {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}-${Math.floor(Math.random() * 46656).toString(36)}`;
}

export function toWishTimestamp(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0 ? value : Date.now();
  }
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return Date.now();
}

/* Fields accepted from a visitor when creating a new shared wish. */
export function normalizeWishInput(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const message = cleanWishMessage(raw.message);
  if (!message) return null;
  return {
    recipient: cleanWishName(raw.recipient, 'Friend'),
    sender: cleanWishName(raw.sender, 'Santa'),
    message,
    theme: THEMES.includes(raw.theme) ? raw.theme : 'cozy',
  };
}

export function normalizeWish(raw, fallbackId = createWishId()) {
  if (!raw || typeof raw !== 'object') return null;
  const message = cleanWishMessage(raw.message);
  if (!message) return null;
  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim().slice(0, 60) : fallbackId,
    recipient: cleanWishName(raw.recipient, 'Friend'),
    sender: cleanWishName(raw.sender, 'Santa'),
    message,
    theme: THEMES.includes(raw.theme) ? raw.theme : 'cozy',
    createdAt: toWishTimestamp(raw.createdAt),
  };
}

/* Same recipient, sender, words, theme and timestamp means the same wish. */
export function contentSignature(wish) {
  return JSON.stringify([wish.recipient, wish.sender, wish.message, wish.theme, wish.createdAt]);
}

export function signatureOfList(list) {
  return list.map((wish) => `${wish.id}#${contentSignature(wish)}`).join('|');
}

/*
 * Cleans a raw JSON array: drops invalid entries and duplicate content, gives
 * every wish a unique id. Used for `wishes.json`, the API and localStorage.
 */
export function normalizeWishList(rawList, prefix) {
  const seenIds = new Set();
  const seenContent = new Set();
  const list = [];
  if (!Array.isArray(rawList)) return list;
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
