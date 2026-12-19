import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  MAX_STORED_WISHES,
  normalizeWish,
  normalizeWishInput,
  normalizeWishList,
} from '../src/core/wishModel.js';

export const PROJECT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const WISHES_FILE = process.env.WISHES_FILE
  ? path.resolve(PROJECT_DIR, process.env.WISHES_FILE)
  : path.join(PROJECT_DIR, 'wishes.json');

/*
 * wishes.json is the database: a plain JSON array of wishes. These helpers
 * keep it clean, never leave a half-written file behind (temp file + rename)
 * and store ISO dates so the file stays easy to read and edit by hand.
 */
export function readWishes(file = WISHES_FILE) {
  let raw;
  try {
    raw = fs.readFileSync(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  let data;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    throw new Error(`wishes.json is not valid JSON — ${error.message}`);
  }
  if (!Array.isArray(data)) {
    throw new Error('wishes.json must contain a JSON array of wish objects');
  }
  return data;
}

/* The clean list the app works with (junk and duplicates removed). */
export function listWishes(file = WISHES_FILE) {
  return normalizeWishList(readWishes(file), 'shared').slice(-MAX_STORED_WISHES);
}

function toStoredWish(wish) {
  return {
    id: wish.id,
    recipient: wish.recipient,
    sender: wish.sender,
    message: wish.message,
    theme: wish.theme,
    createdAt: new Date(wish.createdAt).toISOString(),
  };
}

/* ISO-date shape for API responses (same shape as the wishes.json file). */
export function publicWishes(file = WISHES_FILE) {
  return listWishes(file).slice(-MAX_STORED_WISHES).map(toStoredWish);
}

function writeWishes(list, file) {
  const temp = `${file}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(temp, `${JSON.stringify(list, null, 2)}\n`, 'utf8');
  fs.renameSync(temp, file);
}

export function createStoredWishId() {
  return `wish-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
}

/*
 * Validates visitor input, appends one wish to the JSON file and returns the
 * clean, saved wish plus the full public list. Returns null when the input
 * has no message.
 */
export function addWish(input, file = WISHES_FILE) {
  const fields = normalizeWishInput(input);
  if (!fields) return null;

  const list = listWishes(file);
  const wish = normalizeWish({
    id: createStoredWishId(),
    ...fields,
    createdAt: Date.now(),
  });
  list.push(wish);

  const stored = list.slice(-MAX_STORED_WISHES).map(toStoredWish);
  writeWishes(stored, file);
  /* API responses use the exact same ISO-date shape stored in wishes.json. */
  return { wish: toStoredWish(wish), wishes: stored };
}
