import { clamp, prefersReducedMotion } from './utils.js';

const SNOW_COLORS = ['#ffffff', '#eaf6ff', '#cfe8ff', '#fff6cf'];
const SPARK_COLORS = ['#ffcf5c', '#ffe9a3', '#eaf6ff', '#8fd8ff', '#ff9fbe', '#46d18a', '#e84c5b'];

export class SnowScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d', { alpha: true });
    this.flakes = [];
    this.particles = [];
    this.enabled = true;
    this.snowLevel = 1;
    this.reduced = prefersReducedMotion();
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.lastTime = 0;
    this.raf = null;
    this.flakeCount = 0;

    this.resize = this.resize.bind(this);
    this.loop = this.loop.bind(this);
    this.onPointerDown = this.onPointerDown.bind(this);

    this.resize();
    this.buildFlakes();
    window.addEventListener('pointerdown', this.onPointerDown, { passive: true });
    window.addEventListener('resize', this.resize);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(this.raf);
        this.raf = null;
      } else if (!this.raf) {
        this.lastTime = performance.now();
        this.raf = requestAnimationFrame(this.loop);
      }
    });

    this.lastTime = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.context.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const nextCount = this.reduced
      ? 36
      : Math.round(clamp(this.width / 11, 58, 150));
    if (Math.abs(nextCount - this.flakeCount) > 8) {
      this.flakeCount = nextCount;
      this.buildFlakes();
    }
  }

  buildFlakes() {
    this.flakes = [];
    const count = this.flakeCount || (this.reduced ? 36 : Math.round(clamp(this.width / 11, 58, 150)));
    this.flakeCount = count;
    for (let i = 0; i < count; i += 1) {
      this.flakes.push(this.createFlake(true));
    }
  }

  createFlake(anywhere = false) {
    const size = Math.random() < 0.14 ? 4 : Math.random() < 0.45 ? 3 : 2;
    return {
      x: Math.random() * this.width,
      y: anywhere ? Math.random() * this.height : -12 - Math.random() * 40,
      size,
      speed: (this.reduced ? 10 : 14) + Math.random() * 32,
      drift: 0.35 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.55,
      color: SNOW_COLORS[Math.floor(Math.random() * SNOW_COLORS.length)],
    };
  }

  setEnabled(enabled) {
    this.enabled = enabled;
  }

  onPointerDown(event) {
    if (event.button !== undefined && event.button !== 0) return;
    const x = event.clientX;
    const y = event.clientY;
    let nearest = null;
    let nearestDistance = 26;

    for (const flake of this.flakes) {
      const distance = Math.hypot(flake.x - x, flake.y - y);
      if (distance < nearestDistance) {
        nearest = flake;
        nearestDistance = distance;
      }
    }

    if (nearest) {
      this.burst(nearest.x, nearest.y, {
        count: 16,
        speed: 110,
        size: 3,
        colors: SPARK_COLORS,
        gravity: 70,
      });
      Object.assign(nearest, this.createFlake(false));
    } else {
      this.burst(x, y, {
        count: 6,
        speed: 55,
        size: 2,
        colors: ['#eaf6ff', '#ffcf5c', '#8fd8ff'],
        gravity: 22,
      });
    }
  }

  burst(x, y, options = {}) {
    const {
      count = 20,
      speed = 140,
      size = 3,
      colors = SPARK_COLORS,
      gravity = 90,
      spread = Math.PI * 2,
    } = options;

    for (let i = 0; i < count; i += 1) {
      const angle = spread === Math.PI * 2 ? Math.random() * Math.PI * 2 : -Math.PI / 2 + (Math.random() - 0.5) * spread;
      const velocity = speed * (0.35 + Math.random() * 0.8);
      const life = 0.55 + Math.random() * 0.65;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - Math.random() * 30,
        gravity,
        size: Math.max(1, Math.round(size * (0.5 + Math.random() * 0.8))),
        life,
        maxLife: life,
        color: colors[Math.floor(Math.random() * colors.length)],
        drag: 0.9 + Math.random() * 0.07,
      });
    }
  }

  loop(time) {
    const delta = Math.min((time - this.lastTime) / 1000, 0.05);
    this.lastTime = time;
    this.context.clearRect(0, 0, this.width, this.height);

    const target = this.enabled ? 1 : 0;
    this.snowLevel += (target - this.snowLevel) * Math.min(delta * 3.2, 1);

    if (this.snowLevel > 0.01) {
      for (const flake of this.flakes) {
        flake.y += flake.speed * delta;
        flake.x += Math.sin(time * 0.0006 * flake.drift + flake.phase) * 12 * delta;
        if (flake.y > this.height + 12 || flake.x < -20 || flake.x > this.width + 20) {
          Object.assign(flake, this.createFlake(false));
        }

        const twinkle = 0.72 + Math.sin(time * 0.002 + flake.phase) * 0.28;
        this.context.globalAlpha = flake.alpha * twinkle * this.snowLevel;
        this.context.fillStyle = flake.color;
        this.context.fillRect(
          Math.round(flake.x / 2) * 2,
          Math.round(flake.y / 2) * 2,
          flake.size,
          flake.size,
        );
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const particle = this.particles[i];
      particle.life -= delta;
      if (particle.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      particle.vy += particle.gravity * delta;
      particle.vx *= particle.drag;
      particle.vy *= particle.drag;
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;

      const ratio = particle.life / particle.maxLife;
      this.context.globalAlpha = clamp(ratio, 0, 1);
      this.context.fillStyle = particle.color;
      const pixelSize = ratio < 0.35 ? Math.max(1, particle.size - 1) : particle.size;
      this.context.fillRect(
        Math.round(particle.x / 2) * 2,
        Math.round(particle.y / 2) * 2,
        pixelSize,
        pixelSize,
      );
    }

    this.context.globalAlpha = 1;
    this.raf = requestAnimationFrame(this.loop);
  }
}
