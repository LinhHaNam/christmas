import { seededRandom } from '../core/utils.js';

export function initSky() {
  const wrap = document.getElementById('sky-stars');
  if (!wrap) return;

  const random = seededRandom(1225);
  const count = window.innerWidth < 640 ? 46 : 84;
  const colors = ['#eaf6ff', '#ffffff', '#8fd8ff', '#ffe9a3', '#c7d8f2'];
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < count; i += 1) {
    const star = document.createElement('span');
    const big = random() < 0.12;
    star.className = big ? 'sky-star sky-star--big' : 'sky-star';
    star.style.setProperty('--x', `${(random() * 100).toFixed(2)}%`);
    star.style.setProperty('--y', `${(random() * 78).toFixed(2)}%`);
    star.style.setProperty('--s', big ? '4px' : `${random() < 0.3 ? 3 : 2}px`);
    star.style.setProperty('--dur', `${(2.4 + random() * 4.6).toFixed(2)}s`);
    star.style.setProperty('--d', `${(-random() * 6).toFixed(2)}s`);
    star.style.setProperty('--c', colors[Math.floor(random() * colors.length)]);
    fragment.appendChild(star);
  }

  wrap.replaceChildren(fragment);
}
