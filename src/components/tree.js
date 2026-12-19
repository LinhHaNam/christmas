import { clamp, seededRandom } from '../core/utils.js';

const CENTER = 200;
const VIEW_W = 400;
const VIEW_H = 480;

const TIERS = [
  { top: 64, bottom: 208, topW: 32, bottomW: 168 },
  { top: 148, bottom: 284, topW: 100, bottomW: 240 },
  { top: 232, bottom: 360, topW: 160, bottomW: 300 },
  { top: 318, bottom: 436, topW: 220, bottomW: 368 },
];

const GREENS = ['#1b8354', '#17764c', '#1f8f5b', '#196f49'];
const GREEN_HI = '#2ea66b';
const GREEN_LO = '#0c4f35';
const SNOW = '#eaf6ff';
const SNOW_SHADE = '#bfd9f0';
const LED_COLORS = ['#ffcf5c', '#e84c5b', '#46d18a', '#8fd8ff', '#ff9fbe'];
const ORNAMENT_COLORS = ['#e84c5b', '#ffcf5c', '#8fd8ff', '#ff9fbe', '#46d18a', '#b79bff'];

function tierWidth(tier, y) {
  const t = clamp((y - tier.top) / (tier.bottom - tier.top), 0, 1);
  const width = tier.topW + (tier.bottomW - tier.topW) * t ** 0.9;
  return Math.max(16, Math.round(width / 16) * 16);
}

function makeTrunk() {
  return `
    <g class="tree__trunk">
      <rect x="183" y="398" width="34" height="62" fill="#6b3f2a"/>
      <rect x="183" y="398" width="8" height="62" fill="#86513a"/>
      <rect x="209" y="398" width="8" height="62" fill="#4a2a20"/>
      <rect x="195" y="406" width="4" height="34" fill="#573025" opacity=".7"/>
      <rect x="187" y="414" width="4" height="22" fill="#8f5a3f" opacity=".7"/>
    </g>
  `;
}

function makeTier(tier, tierIndex, random) {
  const parts = [];
  const rowCount = Math.round((tier.bottom - tier.top) / 8);

  for (let row = 0; row <= rowCount; row += 1) {
    const y = tier.top + row * 8;
    if (y > tier.bottom) break;
    const width = tierWidth(tier, y);
    const x = CENTER - width / 2;
    const color = GREENS[(row + tierIndex) % GREENS.length];

    parts.push(`<rect x="${x}" y="${y}" width="${width}" height="8" fill="${color}"/>`);
    parts.push(`<rect x="${x}" y="${y}" width="8" height="8" fill="${GREEN_HI}" opacity=".9"/>`);
    parts.push(`<rect x="${x + width - 8}" y="${y}" width="8" height="8" fill="${GREEN_LO}" opacity=".92"/>`);

    if ((row + tierIndex) % 4 === 0) {
      parts.push(
        `<rect x="${x + 16}" y="${y + 4}" width="8" height="4" fill="${GREEN_HI}" opacity=".4"/>`,
      );
    }

    if ((row + tierIndex) % 3 === 0) {
      parts.push(`<rect x="${x + 8}" y="${y}" width="16" height="4" fill="${SNOW}" opacity=".9"/>`);
      parts.push(
        `<rect x="${x + width - 24}" y="${y + 2}" width="8" height="4" fill="${SNOW_SHADE}" opacity=".8"/>`,
      );
    }

    if (row % 2 === 0 && width > 48) {
      parts.push(`<rect x="${x - 4}" y="${y + 4}" width="8" height="4" fill="${GREEN_LO}"/>`);
      parts.push(`<rect x="${x + width - 4}" y="${y + 4}" width="8" height="4" fill="${GREEN_LO}"/>`);
    }

    if (random() < 0.28 && width > 72) {
      const sx = x + 16 + Math.floor(random() * ((width - 32) / 8)) * 8;
      parts.push(`<rect x="${sx}" y="${y + 4}" width="8" height="4" fill="${GREEN_LO}" opacity=".5"/>`);
    }
  }

  const bottomWidth = tierWidth(tier, tier.bottom);
  const bottomX = CENTER - bottomWidth / 2;
  for (let x = bottomX + 8; x < bottomX + bottomWidth - 8; x += 24) {
    parts.push(`<rect x="${x}" y="${tier.bottom + 2}" width="12" height="4" fill="${SNOW}" opacity=".92"/>`);
  }
  parts.push(
    `<rect x="${bottomX}" y="${tier.bottom + 4}" width="${bottomWidth}" height="5" fill="#062a1d" opacity=".55"/>`,
  );

  return `<g class="tree__tier tree__tier--${tierIndex}">${parts.join('')}</g>`;
}

function makeGarland(tier, tierIndex) {
  const baseY = tier.top + (tier.bottom - tier.top) * 0.57;
  const width = tierWidth(tier, baseY);
  const span = width * 0.7;
  const startX = CENTER - span / 2;
  const pieces = [];

  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const x = Math.round((startX + span * t) / 4) * 4;
    const y = Math.round((baseY + Math.sin(Math.PI * t) * 16) / 4) * 4;
    const color = i % 3 === 0 ? '#ffcf5c' : i % 3 === 1 ? '#e84c5b' : '#ffe9a3';
    pieces.push(`<rect x="${x - 2}" y="${y - 2}" width="4" height="4" fill="${color}"/>`);
    if (i % 2 === 0) {
      pieces.push(`<rect x="${x - 1}" y="${y + 2}" width="2" height="4" fill="#f2a93b" opacity=".7"/>`);
    }
  }

  return `<g class="tree__garland" data-tier="${tierIndex}">${pieces.join('')}</g>`;
}

function makeLeds(tier, tierIndex, startIndex) {
  const baseY = tier.top + (tier.bottom - tier.top) * 0.6;
  const width = tierWidth(tier, baseY);
  const span = width * 0.76;
  const startX = CENTER - span / 2;
  const count = tierIndex === 0 ? 5 : 7;
  const pieces = [];

  for (let i = 0; i < count; i += 1) {
    const index = startIndex + i;
    const t = (i + 0.5) / count;
    const x = Math.round((startX + span * t) / 4) * 4;
    const y = Math.round((baseY + Math.sin(Math.PI * t) * 16 + 9) / 4) * 4;
    const color = LED_COLORS[(index + tierIndex) % LED_COLORS.length];
    const delay = (-((index * 0.37) % 3.4)).toFixed(2);
    const duration = (1.9 + (index % 5) * 0.34).toFixed(2);

    pieces.push(`
      <g class="tree-led" style="--i:${index};--d:${delay}s;--dur:${duration}s" transform="translate(${x} ${y})">
        <rect x="-6" y="-6" width="12" height="12" fill="${color}" opacity=".2"/>
        <rect x="-3" y="-3" width="6" height="6" fill="${color}"/>
        <rect x="-1" y="-3" width="2" height="2" fill="#ffffff" opacity=".9"/>
      </g>
    `);
  }

  return pieces.join('');
}

function makeOrnament(x, y, color, delay) {
  return `
    <g class="tree-ornament" transform="translate(${x} ${y})" style="--d:${delay}s">
      <rect x="-3" y="-13" width="6" height="6" fill="#ffcf5c"/>
      <rect x="-2" y="-10" width="4" height="4" fill="#f2a93b"/>
      <rect x="-4" y="-6" width="12" height="20" fill="#062a1d" opacity=".4"/>
      <rect x="-2" y="-8" width="4" height="4" fill="${color}"/>
      <rect x="-4" y="-4" width="8" height="4" fill="${color}"/>
      <rect x="-6" y="0" width="12" height="4" fill="${color}"/>
      <rect x="-6" y="4" width="12" height="4" fill="${color}"/>
      <rect x="-4" y="8" width="8" height="4" fill="${color}"/>
      <rect x="-2" y="12" width="4" height="4" fill="${color}"/>
      <rect x="-4" y="-2" width="4" height="4" fill="#ffffff" opacity=".55"/>
      <rect x="2" y="4" width="2" height="4" fill="#000000" opacity=".18"/>
    </g>
  `;
}

function makeOrnaments(tier, tierIndex, random) {
  const counts = [5, 6, 7, 8];
  const pieces = [];
  const count = counts[tierIndex];

  for (let i = 0; i < count; i += 1) {
    const y = Math.round((tier.top + 28 + random() * (tier.bottom - tier.top - 52)) / 4) * 4;
    const width = tierWidth(tier, y);
    const x = Math.round((CENTER + (random() * 2 - 1) * (width / 2 - 14)) / 4) * 4;
    const color = ORNAMENT_COLORS[Math.floor(random() * ORNAMENT_COLORS.length)];
    const delay = (random() * 3.2).toFixed(2);
    pieces.push(makeOrnament(x, y, color, delay));
  }

  return pieces.join('');
}

function makeStar() {
  return `
    <g class="tree__star" transform="translate(200 50)" role="button" tabindex="0" aria-label="Touch the golden star">
      <rect class="star-glow" x="-62" y="-58" width="124" height="124" fill="url(#starGlow)" opacity=".7"/>
      <g class="star-shape">
        <rect x="-4" y="-38" width="8" height="8" fill="#fff6cf"/>
        <rect x="-8" y="-30" width="16" height="8" fill="#ffe9a3"/>
        <rect x="-12" y="-22" width="24" height="8" fill="#ffcf5c"/>
        <rect x="-16" y="-14" width="32" height="8" fill="#ffcf5c"/>
        <rect x="-32" y="-6" width="64" height="8" fill="#ffcf5c"/>
        <rect x="-24" y="2" width="48" height="8" fill="#ffcf5c"/>
        <rect x="-18" y="10" width="36" height="8" fill="#f2a93b"/>
        <rect x="-22" y="18" width="12" height="8" fill="#f2a93b"/>
        <rect x="10" y="18" width="12" height="8" fill="#f2a93b"/>
        <rect x="-26" y="26" width="10" height="6" fill="#d98a25"/>
        <rect x="16" y="26" width="10" height="6" fill="#d98a25"/>
        <rect x="-4" y="-30" width="8" height="8" fill="#fff6cf"/>
        <rect x="-8" y="-14" width="16" height="8" fill="#ffe9a3"/>
        <rect x="-4" y="2" width="8" height="8" fill="#fff6cf"/>
      </g>
      <rect class="star-hit" x="-48" y="-46" width="96" height="88" fill="transparent"/>
    </g>
  `;
}

function makeBell() {
  return `
    <g transform="translate(88 314)">
      <g class="tree__bell" role="button" tabindex="0" aria-label="Ring the golden bell">
        <g class="bell-shape">
          <rect x="-1" y="-22" width="2" height="22" fill="#c7d8f2"/>
          <rect x="-8" y="-8" width="16" height="4" fill="#b8781f"/>
          <rect x="-10" y="-4" width="20" height="8" fill="#ffcf5c"/>
          <rect x="-8" y="4" width="16" height="6" fill="#f2a93b"/>
          <rect x="-4" y="10" width="8" height="4" fill="#a86a1a"/>
          <rect x="-2" y="14" width="4" height="4" fill="#ffcf5c"/>
          <rect x="-6" y="-4" width="4" height="4" fill="#fff6cf" opacity=".8"/>
        </g>
        <rect class="bell-hit" x="-18" y="-24" width="36" height="46" fill="transparent"/>
      </g>
    </g>
  `;
}

function makeMound() {
  const rows = [
    [120, 428, 160, 8],
    [96, 436, 208, 8],
    [72, 444, 256, 8],
    [48, 452, 304, 8],
    [24, 460, 352, 8],
    [8, 468, 384, 8],
  ];
  const pieces = [];

  rows.forEach(([x, y, width, height], index) => {
    pieces.push(
      `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${index % 2 ? '#dcecfb' : SNOW}"/>`,
    );
    pieces.push(
      `<rect x="${x}" y="${y + height - 2}" width="${width}" height="2" fill="${SNOW_SHADE}" opacity=".75"/>`,
    );
  });

  pieces.push(`<rect x="16" y="474" width="368" height="6" fill="#8fb6d8" opacity=".35"/>`);

  for (let i = 0; i < 10; i += 1) {
    const x = 46 + ((i * 73) % 310);
    const y = 446 + ((i * 31) % 26);
    pieces.push(`<rect x="${x}" y="${y}" width="4" height="4" fill="#ffffff" opacity=".85"/>`);
  }

  return `<g class="tree__mound">${pieces.join('')}</g>`;
}

function buildTreeSvg() {
  const random = seededRandom(1225);
  const pieces = [];

  pieces.push(`
    <defs>
      <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffcf5c" stop-opacity=".62"/>
        <stop offset="45%" stop-color="#ffcf5c" stop-opacity=".2"/>
        <stop offset="100%" stop-color="#ffcf5c" stop-opacity="0"/>
      </radialGradient>
    </defs>
  `);

  pieces.push(makeTrunk());

  for (let tierIndex = TIERS.length - 1; tierIndex >= 0; tierIndex -= 1) {
    pieces.push(makeTier(TIERS[tierIndex], tierIndex, random));
  }

  TIERS.forEach((tier, index) => {
    pieces.push(makeGarland(tier, index));
  });

  let ledIndex = 0;
  TIERS.forEach((tier, index) => {
    pieces.push(makeLeds(tier, index, ledIndex));
    ledIndex += index === 0 ? 5 : 7;
  });

  TIERS.forEach((tier, index) => {
    pieces.push(makeOrnaments(tier, index, random));
  });

  pieces.push(makeBell());
  pieces.push(makeMound());
  pieces.push(makeStar());

  return `
    <svg viewBox="0 0 ${VIEW_W} ${VIEW_H}" preserveAspectRatio="xMidYMax meet" role="group" aria-label="A large decorated pixel-art Christmas tree" shape-rendering="crispEdges">
      ${pieces.join('')}
    </svg>
  `;
}

export function createTree({ mount, burst, floatText, audio, palettes }) {
  mount.innerHTML = buildTreeSvg();
  const svg = mount.querySelector('svg');
  const star = mount.querySelector('.tree__star');
  const bell = mount.querySelector('.tree__bell');
  let glowTimer = null;
  let magicTimer = null;

  const sparkle = (event, options = {}) => {
    burst(event.clientX, event.clientY, {
      count: 18,
      speed: 140,
      size: 3,
      colors: palettes.festive,
      gravity: 85,
      ...options,
    });
  };

  const triggerTreeGlow = () => {
    const stage = mount.closest('.stage');
    mount.classList.add('is-glowing');
    stage?.classList.add('is-glowing');
    clearTimeout(glowTimer);
    glowTimer = window.setTimeout(() => {
      mount.classList.remove('is-glowing');
      stage?.classList.remove('is-glowing');
    }, 650);
  };

  const activateStar = (event) => {
    event.stopPropagation();
    const rect = star.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    mount.classList.add('is-magic');
    clearTimeout(magicTimer);
    magicTimer = window.setTimeout(() => mount.classList.remove('is-magic'), 1400);

    for (let i = 0; i < 4; i += 1) {
      window.setTimeout(() => {
        burst(x + (Math.random() - 0.5) * 110, y + (Math.random() - 0.5) * 70, {
          count: 20,
          speed: 170,
          size: 3,
          colors: palettes.gold,
          gravity: 55,
        });
      }, i * 90);
    }

    floatText(x, y - 26, '✦ MAGIC ✦', '#ffcf5c');
    audio.sfx('magic');
    triggerTreeGlow();
  };

  const ringBell = (event) => {
    event.stopPropagation();
    const rect = bell.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    bell.classList.remove('is-ringing');
    void bell.getBoundingClientRect();
    bell.classList.add('is-ringing');
    window.setTimeout(() => bell.classList.remove('is-ringing'), 700);
    burst(x, y, {
      count: 14,
      speed: 120,
      size: 2,
      colors: palettes.gold,
      gravity: 70,
    });
    floatText(x, y - 16, 'DING!', '#ffcf5c');
    audio.sfx('bell');
    triggerTreeGlow();
  };

  svg.addEventListener('click', (event) => {
    if (event.target.closest('.tree__star')) {
      activateStar(event);
      return;
    }
    if (event.target.closest('.tree__bell')) {
      ringBell(event);
      return;
    }
    sparkle(event);
    audio.sfx('sparkle');
    triggerTreeGlow();
  });

  star.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activateStar(event);
    }
  });

  bell.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      ringBell(event);
    }
  });

  return { mount, svg, star, bell };
}
