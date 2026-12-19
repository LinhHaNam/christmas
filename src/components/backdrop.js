function pineSvg(x, y, scale, tone = 'dark') {
  const colors =
    tone === 'light'
      ? { body: '#145047', shade: '#0d3b36', snow: '#dcecfb' }
      : { body: '#0d3b35', shade: '#082a28', snow: '#c7e0f3' };

  const tiers = [
    { y: 0, rows: [8, 16, 24, 32] },
    { y: 24, rows: [16, 24, 32, 40] },
    { y: 48, rows: [24, 32, 40, 48] },
  ];

  const pieces = [];
  for (let tierIndex = tiers.length - 1; tierIndex >= 0; tierIndex -= 1) {
    const tier = tiers[tierIndex];
    tier.rows.forEach((width, index) => {
      const rowY = tier.y + index * 8;
      pieces.push(
        `<rect x="${-width / 2}" y="${rowY}" width="${width}" height="8" fill="${index % 2 ? colors.body : colors.shade}"/>`,
      );
      if (index === tier.rows.length - 1) {
        pieces.push(
          `<rect x="${-width / 2}" y="${rowY + 4}" width="${width}" height="4" fill="${colors.snow}" opacity=".8"/>`,
        );
      }
    });
  }

  pieces.push(`<rect x="-4" y="72" width="8" height="16" fill="#3a261f"/>`);

  return `<g transform="translate(${x} ${y}) scale(${scale})" opacity=".95">${pieces.join('')}</g>`;
}

function hillsSvg() {
  const pines = [
    pineSvg(70, 180, 0.62, 'dark'),
    pineSvg(250, 172, 0.48, 'dark'),
    pineSvg(470, 178, 0.55, 'dark'),
    pineSvg(720, 174, 0.5, 'dark'),
    pineSvg(900, 182, 0.58, 'dark'),
    pineSvg(150, 218, 0.82, 'light'),
    pineSvg(390, 224, 0.62, 'light'),
    pineSvg(620, 216, 0.78, 'light'),
    pineSvg(830, 226, 0.66, 'light'),
    pineSvg(980, 238, 0.52, 'light'),
  ];

  return `
    <svg viewBox="0 0 1000 320" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">
      <path d="M0 174 L40 174 L40 162 L110 162 L110 150 L190 150 L190 158 L280 158 L280 144 L360 144 L360 156 L470 156 L470 166 L560 166 L560 152 L660 152 L660 164 L760 164 L760 146 L860 146 L860 160 L940 160 L940 170 L1000 170 L1000 320 L0 320 Z" fill="#101a3d"/>
      ${pines.slice(0, 5).join('')}
      <path d="M0 214 L70 214 L70 200 L150 200 L150 212 L250 212 L250 194 L350 194 L350 208 L460 208 L460 196 L570 196 L570 210 L680 210 L680 198 L790 198 L790 212 L900 212 L900 202 L1000 202 L1000 320 L0 320 Z" fill="#15234c"/>
      ${pines.slice(5, 8).join('')}
      <path d="M0 262 L80 262 L80 250 L180 250 L180 258 L280 258 L280 246 L390 246 L390 256 L500 256 L500 248 L610 248 L610 258 L720 258 L720 250 L830 250 L830 260 L930 260 L930 254 L1000 254 L1000 320 L0 320 Z" fill="#dcecfb"/>
      <path d="M0 268 L80 268 L80 256 L180 256 L180 264 L280 264 L280 252 L390 252 L390 262 L500 262 L500 254 L610 254 L610 264 L720 264 L720 256 L830 256 L830 266 L930 266 L930 260 L1000 260 L1000 320 L0 320 Z" fill="#bcd8ef" opacity=".55"/>
      ${pines.slice(8).join('')}
      <g fill="#ffffff" opacity=".75">
        <rect x="120" y="272" width="8" height="4"/>
        <rect x="340" y="280" width="12" height="4"/>
        <rect x="540" y="270" width="8" height="4"/>
        <rect x="760" y="278" width="10" height="4"/>
        <rect x="880" y="268" width="6" height="4"/>
      </g>
    </svg>
  `;
}

function villageSvg() {
  const house = (x, y, scale, body, roof, windowColor = '#ffcf5c') => `
    <g transform="translate(${x} ${y}) scale(${scale})" shape-rendering="crispEdges">
      <rect x="2" y="22" width="44" height="30" fill="${body}"/>
      <rect x="2" y="22" width="44" height="4" fill="#3a2a45"/>
      <path d="M0 24 L4 24 L4 18 L10 18 L10 12 L18 12 L18 8 L30 8 L30 12 L38 12 L38 18 L44 18 L44 24 L48 24 L48 28 L0 28 Z" fill="${roof}"/>
      <rect x="4" y="18" width="40" height="4" fill="#eaf6ff"/>
      <rect x="10" y="12" width="28" height="4" fill="#eaf6ff"/>
      <rect x="8" y="32" width="10" height="10" fill="${windowColor}"/>
      <rect x="11" y="32" width="4" height="10" fill="#6b3f2a"/>
      <rect x="8" y="36" width="10" height="2" fill="#6b3f2a"/>
      <rect x="30" y="32" width="10" height="10" fill="${windowColor}"/>
      <rect x="33" y="32" width="4" height="10" fill="#6b3f2a"/>
      <rect x="30" y="36" width="10" height="2" fill="#6b3f2a"/>
      <rect x="24" y="40" width="8" height="12" fill="#3a2229"/>
      <rect x="42" y="4" width="5" height="12" fill="#5a3038"/>
      <rect x="41" y="2" width="7" height="4" fill="#eaf6ff"/>
    </g>
  `;

  return `
    <svg viewBox="0 0 230 120" shape-rendering="crispEdges" aria-hidden="true">
      <path d="M14 88 L14 86 L40 86 L40 84 L190 84 L190 86 L216 86 L216 88 L230 88 L230 120 L0 120 L0 88 Z" fill="#dcecfb"/>
      <rect x="36" y="84" width="46" height="4" fill="#eaf6ff"/>
      <rect x="150" y="84" width="36" height="4" fill="#eaf6ff"/>
      <path d="M0 104 L52 104 L52 100 L178 100 L178 104 L230 104 L230 120 L0 120 Z" fill="#bcd8ef" opacity=".7"/>
      ${house(12, 42, 0.86, '#252044', '#3a2642')}
      ${house(84, 30, 1.05, '#2a1c2e', '#422c4b', '#ffe9a3')}
      ${house(166, 48, 0.74, '#202a4f', '#34264b')}
      <g fill="#ffffff" opacity=".8">
        <rect x="20" y="90" width="20" height="4"/>
        <rect x="120" y="92" width="30" height="4"/>
        <rect x="190" y="94" width="18" height="4"/>
      </g>
    </svg>
  `;
}

function cabinSvg() {
  const roofRows = [];
  for (let i = 0; i <= 8; i += 1) {
    const y = 32 + i * 8;
    const half = 14 + i * 13.5;
    const x = 150 - half;
    const width = half * 2;
    roofRows.push(
      `<rect x="${x}" y="${y}" width="${width}" height="8" fill="#3a2642"/>`,
      `<rect x="${x + 4}" y="${y - 4}" width="${width - 8}" height="4" fill="#eaf6ff"/>`,
      `<rect x="${x + 4}" y="${y}" width="${width - 8}" height="2" fill="#b9d4ee" opacity=".85"/>`,
    );
  }

  const icicles = [];
  for (let i = 0; i < 11; i += 1) {
    const x = 34 + i * 22;
    const height = 6 + ((i * 5) % 12);
    icicles.push(`<rect x="${x}" y="104" width="6" height="${height}" fill="#dcecfb"/>`);
    icicles.push(`<rect x="${x + 2}" y="104" width="2" height="${Math.max(4, height - 2)}" fill="#ffffff"/>`);
  }

  const logs = [];
  for (let y = 116; y < 198; y += 12) {
    logs.push(`<rect x="46" y="${y}" width="208" height="2" fill="#3d2a42"/>`);
  }

  const stockings = `
    <g class="cabin__stockings">
      <rect x="78" y="174" width="14" height="20" fill="#c22f45"/>
      <rect x="74" y="174" width="20" height="4" fill="#eaf6ff"/>
      <rect x="88" y="182" width="6" height="12" fill="#c22f45"/>
      <rect x="86" y="190" width="8" height="4" fill="#8f1f32"/>
      <rect x="100" y="176" width="14" height="18" fill="#1f8a58"/>
      <rect x="96" y="176" width="20" height="4" fill="#eaf6ff"/>
      <rect x="110" y="184" width="6" height="10" fill="#1f8a58"/>
      <rect x="108" y="190" width="8" height="4" fill="#0d5c3b"/>
    </g>
  `;

  return `
    <svg viewBox="0 0 300 240" shape-rendering="crispEdges" aria-hidden="true">
      <g class="cabin__smoke">
        <g transform="translate(222 38)">
          <g class="smoke smoke--one">
            <rect x="-6" y="0" width="10" height="10" fill="#b9cbe8" opacity=".32"/>
            <rect x="4" y="-10" width="8" height="8" fill="#b9cbe8" opacity=".26"/>
            <rect x="-10" y="-18" width="8" height="8" fill="#b9cbe8" opacity=".2"/>
          </g>
        </g>
        <g transform="translate(226 34)">
          <g class="smoke smoke--two">
            <rect x="0" y="0" width="8" height="8" fill="#b9cbe8" opacity=".24"/>
            <rect x="-8" y="-12" width="10" height="10" fill="#b9cbe8" opacity=".2"/>
            <rect x="2" y="-22" width="8" height="8" fill="#b9cbe8" opacity=".16"/>
          </g>
        </g>
      </g>

      <rect x="208" y="54" width="28" height="56" fill="#5a3038"/>
      <rect x="212" y="60" width="20" height="4" fill="#7a3f45"/>
      <rect x="212" y="72" width="20" height="4" fill="#7a3f45"/>
      <rect x="212" y="84" width="20" height="4" fill="#7a3f45"/>
      <rect x="212" y="96" width="20" height="4" fill="#7a3f45"/>
      <rect x="202" y="46" width="40" height="8" fill="#eaf6ff"/>
      <rect x="206" y="50" width="32" height="4" fill="#b9d4ee"/>

      <rect x="46" y="104" width="208" height="96" fill="#2a1c2e"/>
      ${logs.join('')}
      <rect x="46" y="104" width="6" height="96" fill="#3d2a42"/>
      <rect x="248" y="104" width="6" height="96" fill="#3d2a42"/>

      ${roofRows.join('')}
      ${icicles.join('')}
      <rect x="28" y="102" width="244" height="6" fill="#eaf6ff"/>

      <rect x="62" y="120" width="56" height="56" fill="#ffcf5c" opacity=".1" class="window-glow"/>
      <rect x="66" y="124" width="48" height="48" fill="#6b3f2a"/>
      <rect x="70" y="128" width="40" height="40" fill="#ffcf5c"/>
      <rect x="88" y="128" width="4" height="40" fill="#6b3f2a"/>
      <rect x="70" y="146" width="40" height="4" fill="#6b3f2a"/>
      <rect x="74" y="132" width="6" height="32" fill="#c22f45" opacity=".8"/>
      <rect x="100" y="132" width="6" height="32" fill="#c22f45" opacity=".8"/>

      <rect x="182" y="120" width="56" height="56" fill="#ffcf5c" opacity=".1" class="window-glow"/>
      <rect x="186" y="124" width="48" height="48" fill="#6b3f2a"/>
      <rect x="190" y="128" width="40" height="40" fill="#ffe9a3"/>
      <rect x="208" y="128" width="4" height="40" fill="#6b3f2a"/>
      <rect x="190" y="146" width="40" height="4" fill="#6b3f2a"/>
      <rect x="194" y="132" width="6" height="32" fill="#c22f45" opacity=".8"/>
      <rect x="220" y="132" width="6" height="32" fill="#c22f45" opacity=".8"/>

      <rect x="128" y="132" width="44" height="68" fill="#6b3f2a"/>
      <rect x="132" y="136" width="36" height="64" fill="#4a2a2f"/>
      <rect x="150" y="136" width="2" height="64" fill="#351d23"/>
      <rect x="140" y="140" width="4" height="56" fill="#5c343a" opacity=".7"/>
      <rect x="160" y="166" width="5" height="5" fill="#ffcf5c"/>

      <g class="cabin__wreath">
        <rect x="140" y="146" width="20" height="4" fill="#1f8a58"/>
        <rect x="136" y="150" width="4" height="12" fill="#1f8a58"/>
        <rect x="160" y="150" width="4" height="12" fill="#1f8a58"/>
        <rect x="140" y="162" width="20" height="4" fill="#1f8a58"/>
        <rect x="144" y="150" width="4" height="4" fill="#46d18a"/>
        <rect x="152" y="158" width="4" height="4" fill="#46d18a"/>
        <rect x="146" y="146" width="4" height="4" fill="#c22f45"/>
        <rect x="154" y="146" width="4" height="4" fill="#c22f45"/>
        <rect x="150" y="150" width="4" height="4" fill="#c22f45"/>
        <rect x="148" y="142" width="8" height="4" fill="#e84c5b"/>
      </g>

      ${stockings}

      <rect x="0" y="198" width="300" height="42" fill="#dcecfb"/>
      <rect x="0" y="216" width="300" height="24" fill="#bcd8ef" opacity=".6"/>
      <rect x="10" y="192" width="50" height="10" fill="#eaf6ff"/>
      <rect x="240" y="194" width="54" height="8" fill="#eaf6ff"/>

      <g class="cabin__sign">
        <rect x="12" y="188" width="6" height="26" fill="#4a2a20"/>
        <rect x="78" y="188" width="6" height="26" fill="#4a2a20"/>
        <rect x="6" y="176" width="84" height="24" fill="#6b3f2a"/>
        <rect x="10" y="180" width="76" height="16" fill="#3d2a42"/>
        <rect x="6" y="172" width="84" height="5" fill="#eaf6ff"/>
        <text x="48" y="192" text-anchor="middle" font-family="'Press Start 2P', monospace" font-size="5.5" fill="#ffcf5c">NORTH POLE</text>
      </g>
    </svg>
  `;
}

function snowmanSvg() {
  return `
    <svg viewBox="0 0 100 132" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="24" y="122" width="52" height="4" fill="#05081a" opacity=".3"/>
      <rect x="16" y="126" width="68" height="4" fill="#05081a" opacity=".22"/>

      <rect x="38" y="84" width="24" height="8" fill="#dcecfb"/>
      <rect x="30" y="92" width="40" height="8" fill="#eaf6ff"/>
      <rect x="24" y="100" width="52" height="8" fill="#eaf6ff"/>
      <rect x="22" y="108" width="56" height="8" fill="#dcecfb"/>
      <rect x="28" y="116" width="44" height="6" fill="#eaf6ff"/>
      <rect x="34" y="122" width="32" height="4" fill="#dcecfb"/>
      <rect x="70" y="100" width="8" height="24" fill="#bcd8ef" opacity=".55"/>

      <rect x="34" y="58" width="32" height="8" fill="#eaf6ff"/>
      <rect x="28" y="66" width="44" height="8" fill="#eaf6ff"/>
      <rect x="26" y="74" width="48" height="8" fill="#eaf6ff"/>
      <rect x="30" y="82" width="40" height="6" fill="#dcecfb"/>
      <rect x="66" y="66" width="8" height="20" fill="#bcd8ef" opacity=".5"/>

      <rect x="38" y="34" width="24" height="6" fill="#eaf6ff"/>
      <rect x="34" y="40" width="32" height="8" fill="#eaf6ff"/>
      <rect x="32" y="48" width="36" height="8" fill="#eaf6ff"/>
      <rect x="36" y="56" width="28" height="4" fill="#dcecfb"/>

      <rect x="24" y="20" width="52" height="6" fill="#20233d"/>
      <rect x="34" y="4" width="32" height="16" fill="#20233d"/>
      <rect x="34" y="14" width="32" height="4" fill="#c22f45"/>
      <rect x="36" y="6" width="4" height="10" fill="#353a5c" opacity=".7"/>

      <rect x="42" y="40" width="4" height="4" fill="#20233d"/>
      <rect x="54" y="40" width="4" height="4" fill="#20233d"/>
      <rect x="48" y="46" width="10" height="4" fill="#f28c28"/>
      <rect x="58" y="46" width="4" height="4" fill="#d9741c"/>
      <rect x="44" y="52" width="4" height="2" fill="#8f6a5a"/>
      <rect x="52" y="52" width="4" height="2" fill="#8f6a5a"/>

      <rect x="32" y="56" width="36" height="8" fill="#c22f45"/>
      <rect x="60" y="62" width="10" height="16" fill="#c22f45"/>
      <rect x="62" y="66" width="6" height="4" fill="#eaf6ff"/>
      <rect x="60" y="74" width="10" height="4" fill="#8f1f32"/>
      <rect x="34" y="56" width="8" height="8" fill="#e84c5b"/>

      <rect x="48" y="66" width="4" height="4" fill="#20233d"/>
      <rect x="48" y="76" width="4" height="4" fill="#20233d"/>
      <rect x="48" y="86" width="4" height="4" fill="#20233d"/>

      <rect x="26" y="68" width="8" height="4" fill="#5c3a28"/>
      <rect x="16" y="62" width="10" height="4" fill="#5c3a28"/>
      <rect x="10" y="54" width="8" height="4" fill="#5c3a28"/>
      <rect x="8" y="48" width="4" height="6" fill="#5c3a28"/>
      <rect x="68" y="64" width="8" height="4" fill="#5c3a28"/>
      <rect x="76" y="56" width="10" height="4" fill="#5c3a28"/>
      <rect x="86" y="50" width="6" height="4" fill="#5c3a28"/>
    </svg>
  `;
}

function candyCaneSvg() {
  return `
    <svg viewBox="0 0 32 72" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="8" y="8" width="16" height="8" fill="#e84c5b"/>
      <rect x="12" y="8" width="8" height="8" fill="#f2f8ff"/>
      <rect x="8" y="16" width="8" height="8" fill="#e84c5b"/>
      <rect x="16" y="16" width="8" height="8" fill="#f2f8ff"/>
      <rect x="16" y="24" width="8" height="8" fill="#e84c5b"/>
      <rect x="16" y="32" width="8" height="8" fill="#f2f8ff"/>
      <rect x="16" y="40" width="8" height="8" fill="#e84c5b"/>
      <rect x="16" y="48" width="8" height="8" fill="#f2f8ff"/>
      <rect x="16" y="56" width="8" height="8" fill="#e84c5b"/>
      <rect x="16" y="64" width="8" height="8" fill="#f2f8ff"/>
      <rect x="8" y="8" width="2" height="16" fill="#8f1f32" opacity=".5"/>
      <rect x="16" y="8" width="2" height="64" fill="#c7d8f2" opacity=".35"/>
      <rect x="6" y="4" width="20" height="4" fill="#eaf6ff" opacity=".9"/>
    </svg>
  `;
}

export function initBackdrop({ burst, floatText, audio, palettes, onCabinActivate }) {
  const hills = document.getElementById('hills');
  const village = document.getElementById('village');
  const cabin = document.getElementById('cabin');
  const snowman = document.getElementById('snowman');
  const caneLeft = document.getElementById('cane-left');
  const caneRight = document.getElementById('cane-right');

  hills.innerHTML = hillsSvg();
  village.innerHTML = villageSvg();
  cabin.innerHTML = cabinSvg();
  snowman.innerHTML = snowmanSvg();
  caneLeft.innerHTML = candyCaneSvg();
  caneRight.innerHTML = candyCaneSvg();

  const sparkleAt = (element, count = 12) => {
    const rect = element.getBoundingClientRect();
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2, {
      count,
      speed: 110,
      size: 2,
      colors: palettes.festive,
      gravity: 70,
    });
  };

  const activateCabin = (event) => {
    const rect = cabin.getBoundingClientRect();
    const x = rect.left + rect.width * 0.28;
    const y = rect.top + rect.height * 0.62;
    for (let i = 0; i < 2; i += 1) {
      window.setTimeout(() => {
        burst(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 40, {
          count: 14,
          speed: 100,
          size: 2,
          colors: palettes.gold,
          gravity: 50,
        });
      }, i * 120);
    }
    floatText(x, y - 18, 'WELCOME HOME', '#ffcf5c');
    audio.sfx('bell');
    cabin.classList.add('is-happy');
    window.setTimeout(() => cabin.classList.remove('is-happy'), 700);
    onCabinActivate?.(event);
  };

  const activateSnowman = () => {
    const rect = snowman.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height * 0.35;
    burst(x, y, {
      count: 16,
      speed: 120,
      size: 3,
      colors: ['#eaf6ff', '#8fd8ff', '#ffcf5c', '#ff9fbe'],
      gravity: 70,
    });
    floatText(x, y - 20, 'HI THERE!', '#8fd8ff');
    audio.sfx('sparkle');
    snowman.classList.remove('is-jiggling');
    void snowman.offsetWidth;
    snowman.classList.add('is-jiggling');
    window.setTimeout(() => snowman.classList.remove('is-jiggling'), 650);
  };

  const activateCane = (element) => {
    sparkleAt(element, 10);
    audio.sfx('bell');
    const rect = element.getBoundingClientRect();
    floatText(rect.left + rect.width / 2, rect.top, 'SWEET!', '#ff9fbe');
  };

  cabin.addEventListener('click', activateCabin);
  snowman.addEventListener('click', activateSnowman);
  caneLeft.addEventListener('click', () => activateCane(caneLeft));
  caneRight.addEventListener('click', () => activateCane(caneRight));

  [cabin, snowman, caneLeft, caneRight].forEach((element) => {
    element.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      element.click();
    });
  });

  return { cabin, snowman, caneLeft, caneRight };
}
