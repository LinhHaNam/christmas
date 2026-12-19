const SEMITONES = {
  C: 0,
  'C#': 1,
  D: 2,
  'D#': 3,
  E: 4,
  F: 5,
  'F#': 6,
  G: 7,
  'G#': 8,
  A: 9,
  'A#': 10,
  B: 11,
};

function noteToFrequency(note) {
  const match = /^([A-G]#?)(\d)$/.exec(note);
  if (!match) return 440;
  const midi = (Number(match[2]) + 1) * 12 + SEMITONES[match[1]];
  return 440 * 2 ** ((midi - 69) / 12);
}

/* "Jingle Bells" (1857) is in the public domain. */
const MELODY = [
  ['E4', 1], ['E4', 1], ['E4', 1], [null, 1],
  ['E4', 1], ['E4', 1], ['E4', 1], [null, 1],
  ['E4', 1], ['G4', 1], ['C4', 1], ['D4', 1],
  ['E4', 2], [null, 2],

  ['F4', 1], ['F4', 1], ['F4', 1], ['F4', 1],
  ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 1],
  ['E4', 1], ['D4', 1], ['D4', 1], ['E4', 1],
  ['D4', 2], ['G4', 2],

  ['E4', 1], ['E4', 1], ['E4', 1], [null, 1],
  ['E4', 1], ['E4', 1], ['E4', 1], [null, 1],
  ['E4', 1], ['G4', 1], ['C4', 1], ['D4', 1],
  ['E4', 2], [null, 2],

  ['F4', 1], ['F4', 1], ['F4', 1], ['F4', 1],
  ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 1],
  ['G4', 1], ['G4', 1], ['F4', 1], ['D4', 1],
  ['C4', 4],
];

const BASS_BARS = [
  'C3', 'C3', 'C3', 'C3',
  'F3', 'C3', 'G3', 'C3',
  'C3', 'C3', 'C3', 'C3',
  'F3', 'C3', 'G3', 'C3',
];

const BPM = 100;
const BEAT = 60 / BPM;

export class ChristmasAudio {
  constructor(volume = 0.55) {
    this.volume = volume;
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;
    this.active = new Set();
    this.playing = false;
    this.timer = null;
    this.supported = Boolean(window.AudioContext || window.webkitAudioContext);

    const { events, totalBeats } = this.buildEvents();
    this.events = events;
    this.totalBeats = totalBeats;
    this.eventIndex = 0;
    this.loopStart = 0;
  }

  buildEvents() {
    const events = [];
    let beat = 0;

    for (const [note, duration] of MELODY) {
      if (note) events.push({ type: 'lead', note, beat, duration });
      beat += duration;
    }

    const totalBeats = beat;
    for (let bar = 0; bar * 4 < totalBeats; bar += 1) {
      events.push({
        type: 'bass',
        note: BASS_BARS[bar] ?? 'C3',
        beat: bar * 4,
        duration: 3.7,
      });
    }

    for (let b = 0; b < totalBeats; b += 2) {
      events.push({ type: 'sleigh', beat: b, duration: 0.14 });
    }

    events.sort((a, b) => a.beat - b.beat);
    return { events, totalBeats };
  }

  init() {
    if (this.ctx || !this.supported) return;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContextClass();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.volume;
    this.master.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.55;
    this.musicGain.connect(this.master);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.9;
    this.sfxGain.connect(this.master);

    this.noiseBuffer = this.createNoiseBuffer();
  }

  createNoiseBuffer() {
    const length = Math.floor(this.ctx.sampleRate * 0.25);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  resume() {
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setVolume(value) {
    this.volume = Math.min(Math.max(value, 0), 1);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    }
  }

  async toggleMusic() {
    if (!this.supported) return false;
    this.init();
    this.resume();
    if (this.playing) {
      this.stopMusic();
      return false;
    }
    this.startMusic();
    return true;
  }

  startMusic() {
    if (!this.ctx || this.playing) return;
    const now = this.ctx.currentTime;
    this.playing = true;
    this.eventIndex = 0;
    this.loopStart = now + 0.18;

    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setValueAtTime(0.0001, now);
    this.musicGain.gain.linearRampToValueAtTime(0.55, now + 0.5);

    this.schedule();
    this.timer = window.setInterval(() => this.schedule(), 45);
  }

  stopMusic() {
    if (!this.ctx) return;
    this.playing = false;
    window.clearInterval(this.timer);
    this.timer = null;

    const now = this.ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setValueAtTime(Math.max(this.musicGain.gain.value, 0.0001), now);
    this.musicGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);

    for (const node of this.active) {
      try {
        node.stop(now + 0.3);
      } catch {
        /* The node may already have ended. */
      }
    }
    this.active.clear();
  }

  schedule() {
    if (!this.ctx || !this.playing) return;
    const horizon = this.ctx.currentTime + 0.28;

    while (this.eventIndex < this.events.length) {
      const event = this.events[this.eventIndex];
      const time = this.loopStart + event.beat * BEAT;
      if (time > horizon) break;
      this.playMusicEvent(event, time);
      this.eventIndex += 1;
    }

    if (this.eventIndex >= this.events.length) {
      this.loopStart += this.totalBeats * BEAT;
      this.eventIndex = 0;
    }
  }

  playMusicEvent(event, time) {
    if (event.type === 'lead') {
      this.playTone({
        time,
        frequency: noteToFrequency(event.note),
        duration: event.duration * BEAT * 0.92,
        type: 'triangle',
        gain: 0.12,
        destination: this.musicGain,
      });
      return;
    }

    if (event.type === 'bass') {
      this.playTone({
        time,
        frequency: noteToFrequency(event.note),
        duration: event.duration * BEAT * 0.85,
        type: 'sine',
        gain: 0.07,
        destination: this.musicGain,
      });
      return;
    }

    this.playSleighBell(time, 0.022);
  }

  playTone({ time, frequency, duration, type = 'square', gain = 0.05, destination, endFrequency }) {
    if (!this.ctx) return;
    const oscillator = this.ctx.createOscillator();
    const envelope = this.ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, time);
    if (endFrequency) {
      oscillator.frequency.exponentialRampToValueAtTime(endFrequency, time + duration);
    }

    envelope.gain.setValueAtTime(0.0001, time);
    envelope.gain.exponentialRampToValueAtTime(gain, time + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    oscillator.connect(envelope);
    envelope.connect(destination ?? this.sfxGain);
    oscillator.start(time);
    oscillator.stop(time + duration + 0.03);

    if (destination === this.musicGain) {
      this.active.add(oscillator);
      oscillator.onended = () => this.active.delete(oscillator);
    }
  }

  playSleighBell(time, gain = 0.03) {
    if (!this.ctx || !this.noiseBuffer) return;
    const source = this.ctx.createBufferSource();
    const highpass = this.ctx.createBiquadFilter();
    const envelope = this.ctx.createGain();

    source.buffer = this.noiseBuffer;
    highpass.type = 'highpass';
    highpass.frequency.value = 6800;
    envelope.gain.setValueAtTime(0.0001, time);
    envelope.gain.exponentialRampToValueAtTime(gain, time + 0.006);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.13);

    source.connect(highpass);
    highpass.connect(envelope);
    envelope.connect(this.musicGain);
    source.start(time);
    source.stop(time + 0.18);

    this.active.add(source);
    source.onended = () => this.active.delete(source);
  }

  sfx(name = 'click') {
    if (!this.supported) return;
    this.init();
    this.resume();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + 0.01;
    const tone = (frequency, duration, type, gain, endFrequency, delay = 0) =>
      this.playTone({
        time: now + delay,
        frequency,
        duration,
        type,
        gain,
        endFrequency,
      });

    switch (name) {
      case 'open':
        [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
          tone(frequency, 0.18, 'triangle', 0.085, null, index * 0.065);
        });
        break;

      case 'success':
        [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
          tone(frequency, 0.32, 'triangle', 0.06, null, index * 0.09);
        });
        break;

      case 'magic':
        [1046.5, 1318.5, 1568, 2093, 2637].forEach((frequency, index) => {
          tone(frequency, 0.4, 'triangle', 0.045, null, index * 0.055);
        });
        break;

      case 'sparkle':
        [1568, 2093, 2637].forEach((frequency, index) => {
          tone(frequency, 0.13, 'sine', 0.025, null, index * 0.045);
        });
        break;

      case 'bell':
        tone(1046.5, 0.65, 'sine', 0.055);
        tone(1568, 0.5, 'sine', 0.03, null, 0.02);
        tone(2093, 0.3, 'sine', 0.012, null, 0.03);
        break;

      case 'toggle':
        tone(660, 0.06, 'square', 0.03, 520);
        tone(520, 0.07, 'square', 0.025, 440, 0.07);
        break;

      case 'click':
      default:
        tone(700, 0.05, 'square', 0.022, 520);
        break;
    }
  }
}
