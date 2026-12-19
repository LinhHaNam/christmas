import { GIFT_SURPRISES } from '../data/greetings.js';

const GIFTS = [
  {
    id: 'ruby',
    label: 'ruby red',
    base: '#c22f45',
    dark: '#7d1f32',
    light: '#e84c5b',
    ribbon: '#ffcf5c',
    ribbonDark: '#b8781f',
    pattern: 'stripes',
    icon: 'star',
    x: '9%',
    bottom: '4%',
    scale: 1,
    delay: '0s',
  },
  {
    id: 'pine',
    label: 'pine green',
    base: '#1f8a58',
    dark: '#0d5c3b',
    light: '#46d18a',
    ribbon: '#e84c5b',
    ribbonDark: '#8f1f32',
    pattern: 'dots',
    icon: 'bell',
    x: '27%',
    bottom: '0%',
    scale: 1.18,
    delay: '-0.9s',
  },
  {
    id: 'frost',
    label: 'frost blue',
    base: '#6bb8e8',
    dark: '#3b7fb5',
    light: '#b6e4ff',
    ribbon: '#eaf6ff',
    ribbonDark: '#9fbcd6',
    pattern: 'plaid',
    icon: 'candy',
    x: '48%',
    bottom: '3%',
    scale: 0.92,
    delay: '-1.7s',
  },
  {
    id: 'honey',
    label: 'honey gold',
    base: '#d99a2b',
    dark: '#9c6518',
    light: '#ffcf5c',
    ribbon: '#e84c5b',
    ribbonDark: '#8f1f32',
    pattern: 'stripes',
    icon: 'star',
    x: '68%',
    bottom: '0%',
    scale: 1.12,
    delay: '-2.3s',
  },
  {
    id: 'berry',
    label: 'berry pink',
    base: '#c75b86',
    dark: '#8f355b',
    light: '#ff9fbe',
    ribbon: '#f2f8ff',
    ribbonDark: '#a9bfd4',
    pattern: 'dots',
    icon: 'bell',
    x: '88%',
    bottom: '5%',
    scale: 0.96,
    delay: '-0.4s',
  },
];

function patternMarkup(gift) {
  const id = `giftPattern-${gift.id}`;
  let content = `<rect width="16" height="16" fill="${gift.base}"/>`;

  if (gift.pattern === 'stripes') {
    content += `<rect x="4" y="0" width="4" height="16" fill="${gift.light}" opacity=".35"/>`;
    content += `<rect x="11" y="0" width="2" height="16" fill="${gift.dark}" opacity=".45"/>`;
  } else if (gift.pattern === 'dots') {
    content += `<rect x="2" y="2" width="4" height="4" fill="${gift.light}" opacity=".55"/>`;
    content += `<rect x="10" y="10" width="4" height="4" fill="${gift.light}" opacity=".55"/>`;
    content += `<rect x="10" y="2" width="2" height="2" fill="${gift.dark}" opacity=".4"/>`;
  } else {
    content += `<rect x="3" y="0" width="4" height="16" fill="${gift.light}" opacity=".25"/>`;
    content += `<rect x="0" y="3" width="16" height="4" fill="${gift.light}" opacity=".25"/>`;
    content += `<rect x="7" y="0" width="2" height="16" fill="${gift.dark}" opacity=".25"/>`;
    content += `<rect x="0" y="11" width="16" height="2" fill="${gift.dark}" opacity=".25"/>`;
  }

  return `
    <defs>
      <pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse">${content}</pattern>
    </defs>
  `;
}

function prizeMarkup(icon) {
  if (icon === 'bell') {
    return `
      <rect x="42" y="52" width="16" height="4" fill="#b8781f"/>
      <rect x="38" y="56" width="24" height="10" fill="#ffcf5c"/>
      <rect x="42" y="66" width="16" height="6" fill="#f2a93b"/>
      <rect x="48" y="72" width="4" height="4" fill="#a86a1a"/>
      <rect x="44" y="56" width="4" height="4" fill="#fff6cf"/>
    `;
  }
  if (icon === 'candy') {
    return `
      <rect x="40" y="54" width="20" height="6" fill="#e84c5b"/>
      <rect x="46" y="54" width="6" height="6" fill="#f2f8ff"/>
      <rect x="40" y="60" width="8" height="6" fill="#f2f8ff"/>
      <rect x="52" y="60" width="8" height="6" fill="#e84c5b"/>
      <rect x="44" y="66" width="12" height="6" fill="#f2f8ff"/>
      <rect x="50" y="66" width="6" height="6" fill="#e84c5b"/>
      <rect x="46" y="72" width="8" height="4" fill="#f2f8ff"/>
    `;
  }
  return `
    <rect x="48" y="50" width="4" height="28" fill="#ffe9a3"/>
    <rect x="36" y="60" width="28" height="4" fill="#ffe9a3"/>
    <rect x="42" y="56" width="16" height="12" fill="#ffcf5c"/>
    <rect x="46" y="54" width="8" height="16" fill="#ffcf5c"/>
    <rect x="46" y="58" width="8" height="8" fill="#fff6cf"/>
  `;
}

function giftSvg(gift) {
  const patternId = `giftPattern-${gift.id}`;
  return `
    <svg class="gift__svg" viewBox="0 0 100 94" shape-rendering="crispEdges" aria-hidden="true">
      ${patternMarkup(gift)}
      <rect x="22" y="86" width="56" height="4" fill="#05081a" opacity=".4"/>
      <rect x="14" y="90" width="72" height="3" fill="#05081a" opacity=".25"/>

      <rect x="14" y="44" width="72" height="40" fill="url(#${patternId})"/>
      <rect x="14" y="44" width="72" height="40" fill="none" stroke="#180b20" stroke-width="2"/>
      <rect x="14" y="44" width="72" height="4" fill="#ffffff" opacity=".16"/>
      <rect x="78" y="44" width="8" height="40" fill="#000000" opacity=".18"/>
      <rect x="14" y="80" width="72" height="4" fill="#000000" opacity=".18"/>

      <rect x="44" y="46" width="12" height="38" fill="${gift.ribbon}"/>
      <rect x="52" y="46" width="4" height="38" fill="${gift.ribbonDark}" opacity=".55"/>
      <rect x="46" y="46" width="2" height="38" fill="#ffffff" opacity=".35"/>

      <g class="gift__lid">
        <rect x="10" y="30" width="80" height="16" fill="${gift.base}"/>
        <rect x="10" y="30" width="80" height="16" fill="none" stroke="#180b20" stroke-width="2"/>
        <rect x="10" y="30" width="80" height="4" fill="#ffffff" opacity=".18"/>
        <rect x="10" y="42" width="80" height="4" fill="#000000" opacity=".18"/>
        <rect x="12" y="30" width="10" height="4" fill="#eaf6ff" opacity=".9"/>
        <rect x="44" y="30" width="12" height="16" fill="${gift.ribbon}"/>
        <rect x="52" y="30" width="4" height="16" fill="${gift.ribbonDark}" opacity=".55"/>

        <rect x="32" y="20" width="12" height="4" fill="${gift.ribbon}"/>
        <rect x="28" y="24" width="20" height="8" fill="${gift.ribbon}"/>
        <rect x="56" y="20" width="12" height="4" fill="${gift.ribbon}"/>
        <rect x="52" y="24" width="20" height="8" fill="${gift.ribbon}"/>
        <rect x="44" y="24" width="12" height="12" fill="${gift.ribbonDark}"/>
        <rect x="46" y="26" width="4" height="4" fill="#fff6cf" opacity=".9"/>
        <rect x="30" y="22" width="4" height="4" fill="#ffffff" opacity=".35"/>
        <rect x="60" y="22" width="4" height="4" fill="#ffffff" opacity=".35"/>
      </g>

      <g class="gift__prize">
        <rect x="30" y="52" width="40" height="26" fill="#ffcf5c" opacity=".26"/>
        <rect x="34" y="70" width="4" height="4" fill="#fff6cf" opacity=".8"/>
        <rect x="64" y="76" width="4" height="4" fill="#fff6cf" opacity=".7"/>
        ${prizeMarkup(gift.icon)}
      </g>
    </svg>
  `;
}

function prizeIconSvg(icon, gift) {
  const color = gift?.base ?? '#ffcf5c';
  if (icon === 'bell') {
    return `
      <svg viewBox="0 0 48 48" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="10" y="14" width="28" height="6" fill="#b8781f"/>
        <rect x="8" y="20" width="32" height="14" fill="#ffcf5c"/>
        <rect x="14" y="34" width="20" height="6" fill="#f2a93b"/>
        <rect x="22" y="40" width="4" height="4" fill="#a86a1a"/>
        <rect x="12" y="20" width="4" height="4" fill="#fff6cf"/>
        <rect x="22" y="6" width="4" height="8" fill="#c7d8f2"/>
      </svg>
    `;
  }
  if (icon === 'candy') {
    return `
      <svg viewBox="0 0 48 48" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="18" y="6" width="12" height="6" fill="#e84c5b"/>
        <rect x="22" y="6" width="6" height="6" fill="#f2f8ff"/>
        <rect x="18" y="12" width="6" height="8" fill="#e84c5b"/>
        <rect x="24" y="12" width="6" height="6" fill="#f2f8ff"/>
        <rect x="24" y="18" width="6" height="6" fill="#e84c5b"/>
        <rect x="24" y="24" width="6" height="6" fill="#f2f8ff"/>
        <rect x="24" y="30" width="6" height="6" fill="#e84c5b"/>
        <rect x="24" y="36" width="6" height="6" fill="#f2f8ff"/>
        <rect x="16" y="4" width="16" height="4" fill="#eaf6ff"/>
      </svg>
    `;
  }
  return `
    <svg viewBox="0 0 48 48" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="22" y="4" width="4" height="40" fill="#ffe9a3"/>
      <rect x="8" y="18" width="32" height="4" fill="#ffe9a3"/>
      <rect x="14" y="12" width="20" height="20" fill="${color}"/>
      <rect x="18" y="8" width="12" height="28" fill="${color}"/>
      <rect x="20" y="16" width="8" height="8" fill="#fff6cf"/>
      <rect x="10" y="34" width="8" height="4" fill="#ffcf5c"/>
      <rect x="30" y="34" width="8" height="4" fill="#ffcf5c"/>
    </svg>
  `;
}

export function initGifts({ mount, burst, floatText, audio, palettes }) {
  const dialog = document.getElementById('gift-dialog');
  const dialogIcon = document.getElementById('gift-dialog-icon');
  const dialogTitle = document.getElementById('gift-dialog-title');
  const dialogText = document.getElementById('gift-dialog-text');
  const dialogClose = document.getElementById('gift-dialog-close');
  const dialogTimer = document.getElementById('gift-dialog-timer');
  const lastSurprise = new Map();
  let hideTimer = null;
  let lastTrigger = null;

  mount.innerHTML = GIFTS.map(
    (gift) => `
      <button
        class="gift"
        type="button"
        data-gift="${gift.id}"
        style="--x:${gift.x};--b:${gift.bottom};--scale:${gift.scale};--delay:${gift.delay}"
        aria-label="Open the ${gift.label} gift"
      >
        <span class="gift__art">${giftSvg(gift)}</span>
      </button>
    `,
  ).join('');

  const closeDialog = () => {
    window.clearTimeout(hideTimer);
    hideTimer = null;
    if (dialog.hidden) return;
    const restoreFocus = dialog.contains(document.activeElement);
    dialog.hidden = true;
    const trigger = lastTrigger;
    lastTrigger = null;
    if (restoreFocus && trigger?.isConnected) {
      trigger.focus({ preventScroll: true });
    }
  };

  const showDialog = (gift, surprise, trigger) => {
    const recipient = document.getElementById('recipient')?.value.trim();
    dialogIcon.innerHTML = prizeIconSvg(surprise.icon, gift);
    dialogTitle.textContent = recipient
      ? `${surprise.title} FOR ${recipient.toUpperCase()}`
      : surprise.title;
    dialogText.textContent = surprise.text;
    lastTrigger = trigger;
    dialog.hidden = false;
    dialogTimer.style.animation = 'none';
    void dialogTimer.offsetWidth;
    dialogTimer.style.animation = '';

    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(closeDialog, 12000);
    dialogClose.focus({ preventScroll: true });
  };

  mount.addEventListener('click', (event) => {
    const button = event.target.closest('.gift');
    if (!button) return;

    const gift = GIFTS.find((item) => item.id === button.dataset.gift);
    if (!gift) return;

    const isFirstOpen = !button.classList.contains('is-open');
    button.classList.add('is-open');
    button.setAttribute('aria-label', `Open the ${gift.label} gift again`);

    const rect = button.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height * 0.55;

    burst(centerX, centerY, {
      count: 24,
      speed: 155,
      size: 3,
      colors: palettes.festive,
      gravity: 90,
    });

    if (isFirstOpen) {
      floatText(centerX, centerY - rect.height * 0.4, 'SURPRISE!', gift.light);
      audio.sfx('open');
      window.setTimeout(() => audio.sfx('sparkle'), 180);
    } else {
      audio.sfx('sparkle');
    }

    let index = Math.floor(Math.random() * GIFT_SURPRISES.length);
    if (GIFT_SURPRISES.length > 1 && index === lastSurprise.get(gift.id)) {
      index = (index + 1) % GIFT_SURPRISES.length;
    }
    lastSurprise.set(gift.id, index);
    showDialog(gift, GIFT_SURPRISES[index], button);
  });

  dialogClose.addEventListener('click', () => {
    closeDialog();
    audio.sfx('click');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !dialog.hidden) closeDialog();
  });

  return { gifts: GIFTS, closeDialog };
}
