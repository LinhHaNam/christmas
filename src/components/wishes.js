import {
  DEFAULT_MESSAGE,
  RANDOM_GREETINGS,
  TEMPLATES,
  THEMES,
} from '../data/greetings.js';
import {
  copyText,
  debounce,
  floatText,
  loadJson,
  removeKey,
  saveJson,
  typeText,
} from '../core/utils.js';

const STORAGE_KEY = 'pixel-christmas-wish.v1';

const DEFAULT_STATE = {
  recipient: '',
  sender: '',
  message: DEFAULT_MESSAGE,
  theme: 'cozy',
};

function santaSvg() {
  return `
    <svg viewBox="0 0 64 64" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="10" y="4" width="22" height="4" fill="#c22f45"/>
      <rect x="14" y="8" width="34" height="4" fill="#e84c5b"/>
      <rect x="18" y="12" width="34" height="4" fill="#c22f45"/>
      <rect x="8" y="10" width="8" height="8" fill="#eaf6ff"/>
      <rect x="12" y="16" width="42" height="6" fill="#eaf6ff"/>
      <rect x="12" y="20" width="42" height="2" fill="#b9d4ee" opacity=".7"/>

      <rect x="16" y="22" width="32" height="16" fill="#f2c49b"/>
      <rect x="14" y="26" width="2" height="8" fill="#e0a07a"/>
      <rect x="48" y="26" width="2" height="8" fill="#e0a07a"/>

      <g class="santa-eyes">
        <rect x="23" y="27" width="4" height="4" fill="#20233d"/>
        <rect x="37" y="27" width="4" height="4" fill="#20233d"/>
      </g>
      <rect x="20" y="32" width="4" height="4" fill="#ff9fbe" opacity=".55"/>
      <rect x="40" y="32" width="4" height="4" fill="#ff9fbe" opacity=".55"/>
      <rect x="30" y="31" width="4" height="4" fill="#e0a07a"/>

      <rect x="23" y="37" width="8" height="4" fill="#f2f8ff"/>
      <rect x="33" y="37" width="8" height="4" fill="#f2f8ff"/>
      <rect x="16" y="41" width="32" height="4" fill="#f2f8ff"/>
      <rect x="18" y="45" width="28" height="4" fill="#eaf6ff"/>
      <rect x="22" y="49" width="20" height="4" fill="#f2f8ff"/>
      <rect x="26" y="53" width="12" height="4" fill="#eaf6ff"/>
      <rect x="30" y="57" width="4" height="2" fill="#eaf6ff"/>
      <rect x="14" y="58" width="36" height="6" fill="#c22f45"/>
      <rect x="26" y="58" width="12" height="4" fill="#e84c5b"/>
    </svg>
  `;
}

function normalizeState(raw) {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_STATE };
  return {
    recipient: typeof raw.recipient === 'string' ? raw.recipient.slice(0, 24) : '',
    sender: typeof raw.sender === 'string' ? raw.sender.slice(0, 24) : '',
    message:
      typeof raw.message === 'string' && raw.message.trim()
        ? raw.message.slice(0, 240)
        : DEFAULT_MESSAGE,
    theme: THEMES.includes(raw.theme) ? raw.theme : 'cozy',
  };
}

function composeMessage(state) {
  const to = state.recipient.trim() || 'friend';
  const body = state.message.trim() || DEFAULT_MESSAGE;
  return {
    text: `Merry Christmas, ${to}!\n${body}`,
    speaker: (state.sender.trim() || 'Santa').toUpperCase(),
    to,
    body,
  };
}

export function initWishes({ audio, burst, floatText, toast, palettes, wishStars }) {
  const wish = document.getElementById('wish');
  const dialogue = document.getElementById('dialogue');
  const portrait = document.getElementById('portrait');
  const speakerEl = document.getElementById('dialogue-speaker');
  const typedEl = document.getElementById('dialogue-typed');
  const caretEl = document.getElementById('dialogue-caret');
  const promptEl = document.getElementById('dialogue-prompt');
  const liveEl = document.getElementById('dialogue-live');
  const textEl = typedEl.parentElement;

  const form = document.getElementById('wish-form');
  const recipientInput = document.getElementById('recipient');
  const senderInput = document.getElementById('sender');
  const messageInput = document.getElementById('message');
  const themeSelect = document.getElementById('theme');
  const charCount = document.getElementById('char-count');
  const templatesEl = document.getElementById('templates');
  const sendButton = document.getElementById('btn-send');
  const randomButton = document.getElementById('btn-random');
  const copyButton = document.getElementById('btn-copy');
  const resetButton = document.getElementById('btn-reset');

  portrait.innerHTML = santaSvg();

  let state = normalizeState(loadJson(STORAGE_KEY));
  let cancelTyping = null;
  let activeTemplate = null;
  let sentTimer = null;
  let sending = false;

  const persist = debounce(() => saveJson(STORAGE_KEY, state), 300);

  const updateCount = () => {
    const length = messageInput.value.length;
    charCount.textContent = `${length}/240`;
    charCount.classList.toggle('is-near', length > 200);
  };

  const renderTemplates = () => {
    activeTemplate =
      TEMPLATES.find((template) => template.body === messageInput.value.trim())?.id ?? null;
    templatesEl.innerHTML = TEMPLATES.map(
      (template) =>
        `<button type="button" class="template-chip${template.id === activeTemplate ? ' is-active' : ''}" data-template="${template.id}">${template.label}</button>`,
    ).join('');
  };

  const applyTheme = (theme) => {
    const safeTheme = THEMES.includes(theme) ? theme : 'cozy';
    state.theme = safeTheme;
    wish.dataset.theme = safeTheme;
    dialogue.dataset.theme = safeTheme;
    themeSelect.value = safeTheme;
  };

  const showMessage = (composed, animate = true) => {
    cancelTyping?.();
    cancelTyping = null;
    speakerEl.textContent = composed.speaker;
    typedEl.textContent = '';
    liveEl.textContent = '';
    caretEl.classList.remove('is-hidden');
    promptEl.classList.remove('is-visible');
    textEl.scrollTop = 0;

    const finish = () => {
      caretEl.classList.add('is-hidden');
      promptEl.classList.add('is-visible');
      liveEl.textContent = `${composed.speaker}: ${composed.text}`;
    };

    if (!animate) {
      typedEl.textContent = composed.text;
      finish();
      return;
    }

    cancelTyping = typeText(typedEl, composed.text, {
      cps: 42,
      onTick: () => {
        textEl.scrollTop = textEl.scrollHeight;
      },
      onDone: finish,
    });
  };

  const applyStateToForm = () => {
    recipientInput.value = state.recipient;
    senderInput.value = state.sender;
    messageInput.value = state.message;
    applyTheme(state.theme);
    updateCount();
    renderTemplates();
  };

  const readForm = () => {
    state.recipient = recipientInput.value;
    state.sender = senderInput.value;
    state.message = messageInput.value;
    state.theme = themeSelect.value;
  };

  const preview = (animate = true) => {
    showMessage(composeMessage(state), animate);
  };

  const burstAt = (element, count = 20) => {
    const rect = element.getBoundingClientRect();
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2, {
      count,
      speed: 140,
      size: 3,
      colors: palettes.festive,
      gravity: 80,
    });
    return rect;
  };

  applyStateToForm();

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    readForm();
    persist();
    const composed = composeMessage(state);
    showMessage(composed, true);
    audio.sfx('success');

    wish.classList.remove('is-sent');
    void wish.offsetWidth;
    wish.classList.add('is-sent');
    clearTimeout(sentTimer);
    sentTimer = window.setTimeout(() => wish.classList.remove('is-sent'), 850);

    /*
     * The wish is saved first: into wishes.json through the JSON DB when the
     * site runs on the bundled Node server, otherwise as a local star.
     */
    sending = true;
    sendButton.disabled = true;
    sendButton.setAttribute('aria-busy', 'true');
    let result = null;
    try {
      result = (await wishStars?.submitWish({
        recipient: state.recipient.trim() || 'Friend',
        sender: state.sender.trim() || 'Santa',
        message: composed.body,
        theme: state.theme,
      })) ?? null;
    } catch {
      result = null;
    } finally {
      sending = false;
      sendButton.disabled = false;
      sendButton.removeAttribute('aria-busy');
    }

    const rect = burstAt(sendButton, 26);
    floatText(rect.left + rect.width / 2, rect.top - 8, 'WISH SENT!', '#ffcf5c');

    if (result?.status === 'rate-limited') {
      toast('TOO MANY WISHES ✦ PLEASE WAIT A MOMENT AND TRY AGAIN', 3400);
      return;
    }

    /* Every sent wish becomes its own star in the sky, holding a letter. */
    const star = result?.star ?? null;
    if (star) {
      burst(star.x, star.y, {
        count: 28,
        speed: 190,
        size: 3,
        colors: palettes.gold,
        gravity: 40,
      });
      floatText(star.x, Math.max(46, star.y - 28), 'A NEW STAR!', '#ffcf5c');
    }

    if (result?.status === 'shared') {
      toast('YOUR WISH WAS SAVED TO wishes.json ✦ EVERYONE CAN SEE IT NOW', 3600);
    } else if (result?.status === 'local-fallback') {
      toast('WISH DB BUSY ✦ SAVED ON THIS DEVICE ONLY', 3400);
    } else if (star) {
      toast('YOUR WISH IS NOW A STAR ✦ TAP IT TO READ THE LETTER', 3400);
    } else {
      toast('YOUR WISH IS ON ITS WAY ✦', 2400);
    }
  });

  recipientInput.addEventListener('input', () => {
    state.recipient = recipientInput.value;
    persist();
  });

  senderInput.addEventListener('input', () => {
    state.sender = senderInput.value;
    persist();
  });

  messageInput.addEventListener('input', () => {
    state.message = messageInput.value;
    updateCount();
    renderTemplates();
    persist();
  });

  themeSelect.addEventListener('change', () => {
    applyTheme(themeSelect.value);
    persist();
    audio.sfx('click');
  });

  templatesEl.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-template]');
    if (!chip) return;
    const template = TEMPLATES.find((item) => item.id === chip.dataset.template);
    if (!template) return;

    messageInput.value = template.body;
    state.message = template.body;
    applyTheme(template.theme);
    updateCount();
    renderTemplates();
    persist();
    preview(true);
    audio.sfx('click');
  });

  randomButton.addEventListener('click', () => {
    const current = messageInput.value.trim();
    let next = RANDOM_GREETINGS[Math.floor(Math.random() * RANDOM_GREETINGS.length)];
    if (RANDOM_GREETINGS.length > 1 && next === current) {
      next = RANDOM_GREETINGS[(RANDOM_GREETINGS.indexOf(next) + 1) % RANDOM_GREETINGS.length];
    }
    messageInput.value = next;
    state.message = next;
    updateCount();
    renderTemplates();
    persist();
    preview(true);
    audio.sfx('sparkle');
    const rect = burstAt(randomButton, 16);
    floatText(rect.left + rect.width / 2, rect.top - 6, '✦ NEW WISH ✦', '#8fd8ff');
  });

  copyButton.addEventListener('click', async () => {
    readForm();
    const composed = composeMessage(state);
    const text = `${composed.text}\n\n— ${composed.speaker}`;
    const copied = await copyText(text);
    toast(copied ? 'WISH COPIED TO CLIPBOARD' : 'COPY BLOCKED — SELECT THE TEXT MANUALLY');
    if (copied) {
      audio.sfx('success');
      burstAt(copyButton, 14);
    }
  });

  resetButton.addEventListener('click', () => {
    persist.cancel();
    removeKey(STORAGE_KEY);
    state = { ...DEFAULT_STATE };
    activeTemplate = null;
    applyStateToForm();
    preview(true);
    audio.sfx('toggle');
    toast('WISH RESET TO DEFAULTS');
  });

  window.setTimeout(() => {
    preview(true);
  }, 550);

  return {
    getRecipient: () => state.recipient,
    getState: () => ({ ...state }),
  };
}
