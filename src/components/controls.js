import { LIGHT_PATTERNS, PATTERN_LABELS } from '../data/greetings.js';
import { debounce, loadJson, saveJson } from '../core/utils.js';

const STORAGE_KEY = 'pixel-christmas-settings.v1';

const DEFAULTS = {
  lights: true,
  pattern: 'twinkle',
  snow: true,
  volume: 55,
};

function normalizeSettings(raw) {
  const value = raw && typeof raw === 'object' ? raw : {};
  return {
    lights: typeof value.lights === 'boolean' ? value.lights : DEFAULTS.lights,
    pattern: LIGHT_PATTERNS.includes(value.pattern) ? value.pattern : DEFAULTS.pattern,
    snow: typeof value.snow === 'boolean' ? value.snow : DEFAULTS.snow,
    volume:
      typeof value.volume === 'number' && Number.isFinite(value.volume)
        ? Math.min(Math.max(Math.round(value.volume), 0), 100)
        : DEFAULTS.volume,
  };
}

export function initControls({ app, audio, snow, lights, toast }) {
  const settings = normalizeSettings(loadJson(STORAGE_KEY));
  const saveSoon = debounce(() => saveJson(STORAGE_KEY, settings), 250);

  const lightsButton = document.getElementById('btn-lights');
  const lightsLabel = document.getElementById('lights-label');
  const patternButton = document.getElementById('btn-pattern');
  const patternLabel = document.getElementById('pattern-label');
  const musicButton = document.getElementById('btn-music');
  const musicLabel = document.getElementById('music-label');
  const equalizer = document.getElementById('eq');
  const volume = document.getElementById('volume');
  const snowButton = document.getElementById('btn-snow');
  const snowLabel = document.getElementById('snow-label');

  const renderLights = () => {
    lightsLabel.textContent = settings.lights ? 'LIGHTS: ON' : 'LIGHTS: OFF';
    lightsButton.setAttribute('aria-pressed', String(settings.lights));
  };

  const renderPattern = () => {
    patternLabel.textContent = PATTERN_LABELS[settings.pattern] ?? 'TWINKLE';
    patternButton.setAttribute(
      'aria-label',
      `Light pattern: ${PATTERN_LABELS[settings.pattern] ?? 'Twinkle'}. Click to change.`,
    );
  };

  const renderSnow = () => {
    snowLabel.textContent = settings.snow ? 'SNOW: ON' : 'SNOW: OFF';
    snowButton.setAttribute('aria-pressed', String(settings.snow));
  };

  const renderMusic = (playing) => {
    musicLabel.textContent = playing ? 'MUSIC: ON' : 'MUSIC: OFF';
    musicButton.setAttribute('aria-pressed', String(playing));
    equalizer.classList.toggle('is-playing', playing);
    app.dataset.music = playing ? 'on' : 'off';
  };

  lights.setPower(settings.lights);
  lights.setPattern(settings.pattern);
  snow.setEnabled(settings.snow);
  audio.setVolume(settings.volume / 100);
  volume.value = String(settings.volume);
  renderLights();
  renderPattern();
  renderSnow();
  renderMusic(false);

  lightsButton.addEventListener('click', () => {
    settings.lights = !settings.lights;
    lights.setPower(settings.lights);
    renderLights();
    saveSoon();
    audio.sfx('toggle');
  });

  patternButton.addEventListener('click', () => {
    const index = LIGHT_PATTERNS.indexOf(settings.pattern);
    settings.pattern = LIGHT_PATTERNS[(index + 1) % LIGHT_PATTERNS.length];
    lights.setPattern(settings.pattern);
    renderPattern();
    saveSoon();
    audio.sfx('click');
    toast(`LIGHT PATTERN: ${PATTERN_LABELS[settings.pattern]}`);
  });

  musicButton.addEventListener('click', async () => {
    if (!audio.supported) {
      toast('AUDIO IS NOT SUPPORTED IN THIS BROWSER');
      return;
    }
    const playing = await audio.toggleMusic();
    renderMusic(playing);
    if (!playing) audio.sfx('toggle');
  });

  volume.addEventListener('input', () => {
    settings.volume = Number(volume.value);
    audio.setVolume(settings.volume / 100);
    saveSoon();
  });

  snowButton.addEventListener('click', () => {
    settings.snow = !settings.snow;
    snow.setEnabled(settings.snow);
    renderSnow();
    saveSoon();
    audio.sfx('toggle');
  });

  return { settings };
}
