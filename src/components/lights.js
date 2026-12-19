import { debounce } from '../core/utils.js';

const COLORS = ['#e84c5b', '#ffcf5c', '#46d18a', '#8fd8ff', '#ff9fbe'];

function cubicPoint(t, p0, p1, p2, p3) {
  const oneMinus = 1 - t;
  return (
    oneMinus ** 3 * p0 +
    3 * oneMinus ** 2 * t * p1 +
    3 * oneMinus * t ** 2 * p2 +
    t ** 3 * p3
  );
}

export function initLights({ app, bar, wire, bulbs, burst, audio, palettes }) {
  let width = 0;
  let lastCount = 0;
  let lastWidth = 0;

  const render = () => {
    width = Math.max(bar.clientWidth, 320);
    const height = 78;
    const count = width < 520 ? 12 : width < 820 ? 18 : width < 1180 ? 24 : 30;
    if (count === lastCount && Math.abs(width - lastWidth) < 1 && bulbs.childElementCount === count) {
      return;
    }
    lastCount = count;
    lastWidth = width;

    const path = `M 0 18 C ${width * 0.24} 70, ${width * 0.76} 70, ${width} 18`;
    wire.setAttribute('viewBox', `0 0 ${width} ${height}`);
    wire.innerHTML = `
      <path d="${path}" fill="none" stroke="#1c2652" stroke-width="5" stroke-linecap="square"/>
      <path d="${path}" fill="none" stroke="#35427e" stroke-width="2" stroke-linecap="square"/>
      <rect x="0" y="14" width="6" height="8" fill="#ffcf5c"/>
      <rect x="${width - 6}" y="14" width="6" height="8" fill="#ffcf5c"/>
    `;

    const p0 = { x: 0, y: 18 };
    const p1 = { x: width * 0.24, y: 70 };
    const p2 = { x: width * 0.76, y: 70 };
    const p3 = { x: width, y: 18 };

    const fragment = document.createDocumentFragment();
    for (let index = 0; index < count; index += 1) {
      const t = (index + 0.5) / count;
      const x = cubicPoint(t, p0.x, p1.x, p2.x, p3.x);
      const y = cubicPoint(t, p0.y, p1.y, p2.y, p3.y);
      const color = COLORS[index % COLORS.length];
      const duration = 1.8 + ((index * 7) % 17) / 10;
      const delay = -(((index * 37) % 40) / 10);

      const bulb = document.createElement('span');
      bulb.className = 'bulb';
      bulb.style.left = `${x}px`;
      bulb.style.top = `${y}px`;
      bulb.style.setProperty('--c', color);
      bulb.style.setProperty('--i', index);
      bulb.style.setProperty('--dur', `${duration}s`);
      bulb.style.setProperty('--d', `${delay}s`);
      bulb.innerHTML = '<span class="bulb__cap"></span><span class="bulb__glass"></span>';
      fragment.appendChild(bulb);
    }

    bulbs.replaceChildren(fragment);
  };

  render();
  const debouncedRender = debounce(render, 140);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(debouncedRender);
    observer.observe(bar);
  } else {
    window.addEventListener('resize', debouncedRender);
  }

  bulbs.addEventListener('click', (event) => {
    const bulb = event.target.closest('.bulb');
    if (!bulb) return;
    const rect = bulb.getBoundingClientRect();
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2, {
      count: 10,
      speed: 90,
      size: 2,
      colors: palettes.festive,
      gravity: 50,
    });
    bulb.classList.remove('is-poked');
    void bulb.offsetWidth;
    bulb.classList.add('is-poked');
    window.setTimeout(() => bulb.classList.remove('is-poked'), 450);
    audio.sfx('sparkle');
  });

  const setPower = (on) => {
    app.dataset.lights = on ? 'on' : 'off';
    bar.dataset.power = on ? 'on' : 'off';
  };

  const setPattern = (pattern) => {
    app.dataset.pattern = pattern;
    bar.dataset.pattern = pattern;
  };

  return { render, setPower, setPattern };
}
