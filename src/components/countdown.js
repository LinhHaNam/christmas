import { pad2 } from '../core/utils.js';

export function initCountdown() {
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minutesEl = document.getElementById('cd-minutes');
  const secondsEl = document.getElementById('cd-seconds');
  const noteEl = document.getElementById('cd-note');
  const countdown = document.getElementById('countdown');

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  const render = () => {
    const now = new Date();
    const isChristmas =
      now.getMonth() === 11 && now.getDate() === 25;

    if (isChristmas) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';
      noteEl.textContent = '// MERRY CHRISTMAS! THE MAGIC IS HERE';
      countdown.classList.add('is-christmas');
      return;
    }

    countdown.classList.remove('is-christmas');
    let target = new Date(now.getFullYear(), 11, 25, 0, 0, 0, 0);
    if (now.getTime() > new Date(now.getFullYear(), 11, 25, 23, 59, 59, 999).getTime()) {
      target = new Date(now.getFullYear() + 1, 11, 25, 0, 0, 0, 0);
    }

    const difference = Math.max(target.getTime() - now.getTime(), 0);
    const days = Math.floor(difference / 86_400_000);
    const hours = Math.floor((difference / 3_600_000) % 24);
    const minutes = Math.floor((difference / 60_000) % 60);
    const seconds = Math.floor((difference / 1_000) % 60);

    daysEl.textContent = pad2(days);
    hoursEl.textContent = pad2(hours);
    minutesEl.textContent = pad2(minutes);
    secondsEl.textContent = pad2(seconds);

    const sleeps = days + (hours > 0 || minutes > 0 || seconds > 0 ? 1 : 0);
    noteEl.textContent = `// ${sleeps} ${sleeps === 1 ? 'SLEEP' : 'SLEEPS'} TO GO`;
  };

  render();
  window.setInterval(render, 1000);
}
