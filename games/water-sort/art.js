/* Shared SVG plates keep the moving bottle, help and results on the same scale. */
(() => {
  'use strict';
  const colors = ['#ef806d', '#61b7de', '#92bb65', '#f3c34a', '#aa89cd', '#e89242', '#45b9a4'];
  const marks = [
    'M0-5a5 5 0 1 0 .1 0Z', 'M0-6 6 4H-6Z',
    'M0-3C-6-10-10 0-3 0-10 6 0 10 0 3 6 10 10 0 3 0 10-6 0-10 0-3Z',
    'M0-7 6 0 0 7-6 0Z', 'M0-7 2-2 7-2 3 1 4 6 0 3-4 6-3 1-7-2-2-2Z',
    'M-5-5H5V5H-5Z', 'M-2-6H2V-2H6V2H2V6H-2V2H-6V-2H-2Z'
  ];
  const glass = 'M30 17C30 37 28 33 18 45Q11 53 12 67L12.6 146Q12 163 26 166Q48 171 74 166Q87 163 87.5 147L88 64Q88 51 81 44C70 34 70 33 70 17Z';
  const inside = 'M33 12L33 29C33 42 15 42 15 62L15.6 145Q15 158 27 160Q48 164 73 160Q84 158 84.5 145L85 61C85 42 67 42 67 29V12Z';
  const plates = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  plates.setAttribute('aria-hidden', 'true');
  plates.setAttribute('width', '0');
  plates.setAttribute('height', '0');
  plates.style.position = 'absolute';
  plates.innerHTML = `<defs>
    <clipPath id="inside"><path d="${inside}"/></clipPath>
    <filter id="pigment" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".082" numOctaves="5" seed="12" result="bloom"/>
      <feTurbulence type="fractalNoise" baseFrequency=".57" numOctaves="2"/>
      <feComposite in2="bloom" operator="arithmetic" k2=".35" k3=".65"/>
      <feColorMatrix values="1.4 1.4 1.4 0 -1.57  1.4 1.4 1.4 0 -1.57  1.4 1.4 1.4 0 -1.57  0 0 0 0 1"/>
    </filter>
    <pattern id="wash" patternUnits="userSpaceOnUse" width="100" height="180">
      <rect width="100" height="180" filter="url(#pigment)"/>
    </pattern>
    <radialGradient id="shadow">
      <stop stop-color="#846342" stop-opacity=".44"/><stop offset=".58" stop-color="#a37d51" stop-opacity=".22"/><stop offset="1" stop-color="#bb905a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="light">
      <stop stop-color="#759289" stop-opacity=".54"/><stop offset=".055" stop-color="#e6e2b8" stop-opacity=".2"/>
      <stop offset=".19" stop-color="white" stop-opacity=".55"/><stop offset=".44" stop-color="#fff4cb" stop-opacity=".06"/>
      <stop offset=".82" stop-color="#a2c8be" stop-opacity=".13"/><stop offset=".95" stop-color="#97b5a7" stop-opacity=".25"/><stop offset="1" stop-color="#e1c28b" stop-opacity=".52"/>
    </linearGradient>
    <linearGradient id="depth">
      <stop stop-color="#594b28" stop-opacity=".42"/><stop offset=".08" stop-color="#725632" stop-opacity=".06"/>
      <stop offset=".27" stop-color="#fffadf" stop-opacity=".08"/><stop offset=".55" stop-color="white" stop-opacity=".21"/>
      <stop offset=".85" stop-color="#f9fbd7" stop-opacity=".01"/><stop offset="1" stop-color="#464d36" stop-opacity=".34"/>
    </linearGradient>
    <linearGradient id="pool" x2="0" y2="1">
      <stop stop-color="#603925" stop-opacity=".09"/><stop offset=".35" stop-color="#fff8d9" stop-opacity=".02"/><stop offset=".85" stop-color="#ffefd3" stop-opacity=".19"/><stop offset="1" stop-color="#86552b" stop-opacity=".08"/>
    </linearGradient>
    <g id="foot">
      <ellipse cx="53" cy="168.5" rx="48" ry="8" fill="url(#shadow)"/>
      <ellipse cx="48" cy="168" rx="35" ry="3.6" fill="url(#shadow)"/>
      <path d="M7 170q8-2 15-2m-8 3 6-1m52 2 14-2m-2-2 11-1" fill="none" stroke="#b49a73" stroke-width=".6" opacity=".52"/>
    </g>
    <g id="back-glass">
      <path d="${glass}" fill="url(#light)"/>
      <path d="M31 20Q29 34 24 38L16 48Q31 37 36 22M69 21Q66 36 79 44q8 5 8 18L84 148Q82 157 71 161Q91 161 88 128L87 58Q87 49 76 40Q69 33 69 21" fill="#c7cbaa" opacity=".55"/>
      <path d="M16 150Q28 137 65 143Q84 144 84 151Q79 164 44 163Q16 161 16 150" fill="#e4d5ac" opacity=".27"/>
      <path d="M16 151C21 142 63 139 79 147M35 24q-1 13-10 19m40-21q5 1 11-2" fill="none" stroke="#9e9775" stroke-width=".7" opacity=".64"/>
    </g>
    <g id="front-glass" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="${glass}" stroke="#696a54" stroke-width="1.12"/>
      <path d="M29 20Q31 31 25 37L16 47Q10 54 11 75L12 139M69 27Q69 34 79 43Q89 50 88 67l-1 70M85 158Q83 165 72 167Q47 172 28 167" stroke="#8c6f50" stroke-width=".56" opacity=".77"/>
      <path d="${inside}" stroke="#7f8e77" stroke-width=".76" opacity=".72"/>
      <path d="M16 153Q22 162 48 161C67 162 82 158 84 151Q85 166 58 167L33 166Q16 163 16 153" fill="#99b5a5" opacity=".55"/>
      <path d="M20 155q5-4 13-4m36 0 10 3M20 157q23 8 60-1M25 163q18 6 48 .2" stroke="#ffffee" opacity=".67" stroke-width="1.2"/>
      <path d="M39 20Q38 33 30 42Q20 51 20 65L21 116 24 102 26 62Q26 54 33 45Q43 34 43 20" fill="#fffffa" opacity=".55"/>
      <path d="M36 22q2 12-12 26M21 59l-.7 8m1 7 .3 16M23 123l.3 16m-2 5q0 8 5 10M63 23q-3 11 7 19m4 5q7 7 6 16l.5 16m-.6 8 .1 38m-2 12q1 10-2 14" stroke="#fffef3" stroke-width="1.7" opacity=".85"/>
      <path d="M13.5 62v47m.5 12 .8 24m7 14 5 3m2-2 5 2m47-5 3-4m1-17 .5-32M67 29q0 5 4 10" stroke="#748778" stroke-width=".9"/>
      <path d="M15 56h6m-6 26h6m-6 26h6m-6 26h6" stroke="#64634b" stroke-width="1" opacity=".76"/>
      <path d="M26 12L27 18Q30 24 51 23Q70 23 73 18L74 12" fill="#e4e3c7" fill-opacity=".73" stroke="#766e50" stroke-width="1.1"/>
      <ellipse cx="50" cy="12" rx="24" ry="5" fill="#fff4d6" fill-opacity=".8" stroke="#6d7159" stroke-width="1"/>
      <ellipse cx="50" cy="12" rx="19.5" ry="3.1" fill="#c5cdb3" fill-opacity=".7" stroke="#979579" stroke-width=".8"/>
      <path d="M29 17q3 4 17 4m8 0q15-.4 18-4m-7-7 4 2m-40 0q1-3 9-3" stroke="#97a18a" stroke-width="1.4"/>
      <path d="M31 12q5-3 20-3M35 16l6 1m-9 0 2 2m9 1h13m7-5 6-1m-4 6 4-2" stroke="#fffffa" stroke-width="1.8"/>
    </g>
    <g id="stopper" stroke="#755737" stroke-width=".85">
      <path d="M34 4 36 14Q50 18 64 14L66 4" fill="#daa063"/>
      <ellipse cx="50" cy="4" rx="16" ry="3.6" fill="#f1c78d"/>
      <path d="m38 9 1 3m3-1 1-1m5 3 2-2m8 3 1-2m3-2 2-3M45 3l3 1m7 0 2-1" opacity=".7"/>
    </g>
  </defs>`;
  document.body.prepend(plates);

  // Same-color pours form one wash, with one optional mark per unit.
  function water(bottle, index) {
    let paint = '', symbols = '';
    for (let i = bottle.length - 1; i >= 0; i--) {
      const color = bottle[i], y = 134 - i * 26;
      symbols += `<path transform="translate(50 ${y + 14})" d="${marks[color]}"/>`;
      if (color === bottle[i + 1]) continue;
      paint += `<g transform="translate(0 ${y})" fill="${colors[color]}">
        <path d="M14 0Q47 6 86 0V${165 - y}H14Z"/>
        <path d="M14 0Q47 6 86 0V${165 - y}H14Z" fill="url(#pool)"/>
        <ellipse cx="50" rx="36" ry="3.4"/>
        <ellipse cx="50" rx="36" ry="3.4" fill="#fffbea" opacity="${i === bottle.length - 1 ? '.43' : '.18'}"/>
        <path d="M16 0Q47 7 84 0M30 0q9-2 22-1m14 1 7-.3" stroke="#fffcf2" opacity=".74" stroke-width=".85" fill="none"/>
      </g>`;
    }
    if (!paint) return '';
    const y = 160 - bottle.length * 26;
    return `<g clip-path="url(#inside)">
      ${paint}
      <path d="M14 ${y}Q47 ${y + 6} 86 ${y}V165H14Z" fill="url(#depth)"/>
      <g fill="#fffff2" opacity=".68" transform="${index % 2 ? 'translate(100 0) scale(-1 1)' : ''}">
        <circle cx="70" cy="${y + 9}" r="1.4"/><circle cx="67" cy="${y + 13}" r=".7"/>
        <circle cx="32" cy="144" r=".85"/><circle cx="35" cy="149" r="1.3"/>
      </g>
      <path d="M14 ${y}H86V165H14Z" fill="url(#wash)" opacity=".25" style="mix-blend-mode:soft-light"/>
      <g class="bottle-mark">${symbols}</g>
    </g>`;
  }

  function bottleArt(index, bottle) {
    const cork = window.WaterSortEngine.complete(bottle) ? '<use href="#stopper"/>' : '';
    return `<svg viewBox="0 0 100 180" aria-hidden="true">
      <use class="shadow" href="#foot"/>
      <use href="#back-glass"/>${water(bottle, index)}<use href="#front-glass"/>${cork}
    </svg>`;
  }
  // Project the 70 × 120 reservoir onto the vertical axis as it tilts.
  // At either end the liquid occupies a triangle, then a trapezoid.
  function surface(units, radians) {
    const cos = Math.cos(radians), sin = Math.sin(radians);
    const width = 70 * sin, height = 120 * Math.abs(cos);
    const fraction = units * 26 / 120;
    const end = Math.min(fraction, 1 - fraction);
    const area = end * width * height;
    const short = Math.min(width, height), long = Math.max(width, height);
    const depth = area < short * short / 2 ? Math.sqrt(2 * area) : long * end + short / 2;
    return 12 + 88 * cos + Math.sign(.5 - fraction) * ((width + height) / 2 - depth);
  }

  function pourFrame(source, target, move, board, effects) {
    const a = source.getBoundingClientRect(), b = target.getBoundingClientRect();
    const scale = a.width / 100, center = b.left + b.width / 2;
    const from = board[move.from], to = board[move.to];
    // Tilt towards the destination, leaving room for the base near the edges.
    const direction = center < 1.7 * a.width ? -1 :
      innerWidth - center < 1.7 * a.width ? 1 : a.left > b.left ? -1 : 1;
    const ghost = document.createElement('div');
    ghost.className = 'pour-bottle';
    Object.assign(ghost.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    ghost.innerHTML = `<svg viewBox="0 0 100 180">
      <path d="${glass}" fill="#fffcf2" opacity=".94"/>
      <use href="#back-glass"/>
      <g clip-path="url(#inside)"><g class="liquid">
        ${from.map(color => `<rect x="-160" width="420" height="230" fill="${colors[color]}"/>`).reverse().join('')}
        <rect x="-160" width="420" height="230" fill="url(#wash)" opacity=".22" style="mix-blend-mode:soft-light"/>
      </g><path d="${inside}" fill="url(#depth)"/></g>
      <use href="#front-glass"/>
    </svg>`;
    const liquid = ghost.querySelector('.liquid');
    const layers = [...liquid.children].reverse();
    const texture = layers.shift();
    const stream = document.createElementNS(plates.namespaceURI, 'svg');
    stream.classList.add('pour-stream');
    stream.innerHTML = `<path stroke="${colors[move.color]}" stroke-width="${Math.max(3, scale * 5)}" opacity=".94"/>`;
    const fill = document.createElementNS(plates.namespaceURI, 'g');
    fill.setAttribute('clip-path', 'url(#inside)');
    fill.innerHTML = `<g fill="${colors[move.color]}">
      <rect x="14" width="72"/>
      <rect x="14" width="72" fill="url(#depth)"/>
      <rect x="14" width="72" fill="url(#wash)" opacity=".25" style="mix-blend-mode:soft-light"/>
      <ellipse cx="50" rx="36" ry="3.3" stroke="#fffbed" stroke-width=".9"/>
    </g>`;
    const fillLayers = fill.querySelectorAll('rect');
    target.lastElementChild.before(fill);
    effects.append(ghost, stream);
    source.style.visibility = 'hidden';
    const ease = t => t * t * (3 - 2 * t);
    const clamp = t => Math.max(0, Math.min(1, t));
    // Contact angle at the lower lip, indexed by units left in the bottle.
    const angles = [114, 92, 82, 72, 56];
    return time => {
      const lift = ease(clamp(Math.min(time, 1 - time) / .31));
      const flow = clamp((time - .31) / .38);
      const remaining = from.length - move.amount * flow;
      const low = Math.floor(remaining);
      const angle = lift * (angles[low] + ((angles[low + 1] ?? angles[low]) - angles[low]) * (remaining - low));
      const rad = angle * Math.PI / 180;
      const offset = direction * 18 * Math.cos(rad) * scale;
      const x = (center - offset - a.left - a.width / 2) * lift;
      const y = (b.top - a.top - scale * (23 + 18 * Math.sin(rad))) * lift;
      ghost.style.transform = `translate(${x}px,${y}px) rotate(${direction * angle}deg)`;
      liquid.setAttribute('transform', `rotate(${-direction * angle} 50 12)`);
      layers.forEach((layer, i) => {
        layer.setAttribute('y', i < remaining ? surface(Math.min(i + 1, remaining), rad) : 200);
      });
      texture.setAttribute('y', remaining ? surface(remaining, rad) : 200);
      const level = 160 - (to.length + flow * move.amount) * 26;
      fill.style.visibility = flow ? 'visible' : 'hidden';
      fillLayers.forEach(layer => layer.setAttribute('height', 26 * flow * move.amount + 3));
      fill.firstChild.setAttribute('transform', `translate(0 ${level})`);
      stream.style.visibility = flow > 0 && flow < 1 ? 'visible' : 'hidden';
      const start = b.top - 11 * scale;
      const end = b.top + level * scale;
      stream.firstChild.setAttribute('d', `M${center} ${start}Q${center + direction * 3 * scale} ${b.top} ${center} ${end}`);
    };
  }
  window.WaterArt = { bottleArt, colors, marks, pourFrame };
})();
