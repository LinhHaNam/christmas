import '@fontsource/press-start-2p/latin-400.css';
import '@fontsource/vt323/latin-400.css';

import './styles/base.css';
import './styles/scene.css';
import './styles/wish.css';
import './styles/letter.css';
import './styles/responsive.css';

import { ChristmasAudio } from './core/audio.js';
import { SnowScene } from './core/snow.js';
import { PALETTES } from './data/greetings.js';
import { floatText } from './core/utils.js';
import { initSky } from './components/sky.js';
import { initLights } from './components/lights.js';
import { createTree } from './components/tree.js';
import { initGifts } from './components/gifts.js';
import { initBackdrop } from './components/backdrop.js';
import { initWishStars } from './components/wishStars.js';
import { initWishes } from './components/wishes.js';
import { initWishTerminal } from './components/wishTerminal.js';
import { initCountdown } from './components/countdown.js';
import { initControls } from './components/controls.js';

const app = document.getElementById('app');
const toastEl = document.getElementById('toast');
let toastTimer = null;

function toast(message, duration = 2400) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), duration);
}

const audio = new ChristmasAudio(0.55);
const snow = new SnowScene(document.getElementById('snow'));

const burst = (x, y, options = {}) => snow.burst(x, y, options);

initSky();

const lights = initLights({
  app,
  bar: document.getElementById('led-bar'),
  wire: document.getElementById('led-wire'),
  bulbs: document.getElementById('led-bulbs'),
  burst,
  audio,
  palettes: PALETTES,
});

createTree({
  mount: document.getElementById('tree'),
  burst,
  floatText,
  audio,
  palettes: PALETTES,
});

/* Secret wish terminal: 3 clicks on the cabin open it, 1 more click hides it. */
const terminal = initWishTerminal({
  cabin: document.getElementById('cabin'),
  world: document.querySelector('.world'),
  wish: document.getElementById('wish'),
  onOpenChange: (open) => {
    toast(
      open
        ? 'WISH TERMINAL OPENED ✦ CLICK THE CABIN TO HIDE IT'
        : 'WISH TERMINAL HIDDEN ✦ CLICK THE CABIN 3 TIMES TO OPEN IT',
      2600,
    );
  },
});

initBackdrop({
  burst,
  floatText,
  audio,
  palettes: PALETTES,
  onCabinActivate: (event) => terminal.knock(event),
});

initGifts({
  mount: document.getElementById('gifts'),
  burst,
  floatText,
  audio,
  palettes: PALETTES,
});

const wishStars = initWishStars({
  stage: document.getElementById('stage'),
  layer: document.getElementById('wish-stars'),
  burst,
  audio,
  palettes: PALETTES,
  toast,
});

initWishes({
  audio,
  burst,
  floatText,
  toast,
  palettes: PALETTES,
  wishStars,
});

initCountdown();

initControls({
  app,
  audio,
  snow,
  lights,
  toast,
});

/* A small, quiet click for controls that do not have their own sound. */
document.addEventListener(
  'click',
  (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.matches('#btn-music, #btn-lights, #btn-pattern, #btn-snow, #btn-export-wishes, #gift-dialog-close, #letter-close')) return;
    if (button.closest('#wish-form')) return;
    if (button.classList.contains('gift') || button.classList.contains('template-chip')) return;
    if (button.classList.contains('wish-star')) return;
    audio.sfx('click');
  },
  { passive: true },
);
