import { prefersReducedMotion } from '../core/utils.js';

/*
 * The wish terminal is a little secret: hidden by default, it opens after
 * three knocks on the cozy cabin and hides again with a single knock while it
 * is open.
 */
const KNOCKS_TO_OPEN = 3;
const KNOCK_WINDOW_MS = 4000;

const LABEL_HIDDEN = 'Cozy cabin — press 3 times to open the wish terminal';
const LABEL_OPEN = 'Cozy cabin — press once to hide the wish terminal';
const TITLE_HIDDEN = 'Psst… click the cabin 3 times to open the wish terminal';
const TITLE_OPEN = 'Click once to hide the wish terminal';

export function initWishTerminal({ cabin, world, wish, onOpenChange }) {
  if (!cabin || !world || !wish) {
    return { knock: () => ({ open: false, wasOpen: false }), hide: () => {}, isOpen: () => false };
  }

  let hidden = true;
  let knocks = 0;
  let lastKnockAt = 0;
  let resetTimer = null;
  let revealTimer = null;
  const emptyHint = document.getElementById('wish-stars-empty');

  const syncAttributes = () => {
    cabin.setAttribute('aria-expanded', String(!hidden));
    cabin.setAttribute('aria-label', hidden ? LABEL_HIDDEN : LABEL_OPEN);
    cabin.title = hidden ? TITLE_HIDDEN : TITLE_OPEN;
    if (emptyHint) {
      emptyHint.textContent = hidden
        ? 'KNOCK ON THE CABIN ✦ MAKE A WISH'
        : 'SEND A WISH ✦ HANG A STAR';
    }
  };

  /* First paint: always hidden. */
  wish.hidden = true;
  world.classList.add('is-wish-hidden');
  syncAttributes();

  const setHidden = (nextHidden, { viaKeyboard = false } = {}) => {
    if (hidden === nextHidden) return;
    hidden = nextHidden;
    wish.hidden = hidden;
    world.classList.toggle('is-wish-hidden', hidden);
    syncAttributes();

    window.clearTimeout(revealTimer);
    if (!hidden) {
      wish.classList.remove('is-revealing');
      void wish.offsetWidth;
      wish.classList.add('is-revealing');
      revealTimer = window.setTimeout(() => wish.classList.remove('is-revealing'), 360);

      window.requestAnimationFrame(() => {
        try {
          wish.scrollIntoView({
            block: 'nearest',
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          });
        } catch {
          /* very old browsers: the terminal is still revealed */
        }
        if (viaKeyboard) {
          document.getElementById('recipient')?.focus({ preventScroll: true });
        }
      });
    } else {
      wish.classList.remove('is-revealing');
      if (wish.contains(document.activeElement)) cabin.focus({ preventScroll: true });
    }

    onOpenChange?.(!hidden);
  };

  /*
   * One knock on the cabin:
   *   • terminal open   → hide it immediately;
   *   • terminal hidden → count the knock; the 3rd within the window opens it.
   */
  const knock = (event) => {
    const viaKeyboard = Boolean(event) && event.detail === 0;

    if (!hidden) {
      window.clearTimeout(resetTimer);
      knocks = 0;
      setHidden(true);
      return { open: false, wasOpen: true };
    }

    const now = Date.now();
    if (now - lastKnockAt > KNOCK_WINDOW_MS) knocks = 0;
    lastKnockAt = now;
    knocks += 1;

    window.clearTimeout(resetTimer);
    if (knocks >= KNOCKS_TO_OPEN) {
      knocks = 0;
      setHidden(false, { viaKeyboard });
      return { open: true, wasOpen: false };
    }
    resetTimer = window.setTimeout(() => {
      knocks = 0;
    }, KNOCK_WINDOW_MS);
    return { open: false, wasOpen: false, progress: knocks };
  };

  return {
    knock,
    hide: () => {
      window.clearTimeout(resetTimer);
      knocks = 0;
      setHidden(true);
    },
    isOpen: () => !hidden,
  };
}
