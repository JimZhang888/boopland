'use strict';
// Coordinates are in a 420 × 440 sketchbook. Covers use the same pieces, composed independently.
const cv = document.querySelector('canvas'),
  c = cv.getContext('2d');
const ink = '#634934',
  paper = '#fff8e8',
  leaf = '#74976a',
  pine = '#356554',
  blue = '#72a5b7',
  sky = '#dbede8',
  pink = '#e78876',
  red = '#ba5237',
  honey = '#edb857',
  oak = '#cf8951',
  tan = '#f3d4a0',
  lilac = '#aa97bd',
  tau = Math.PI * 2;
const { sin, cos, hypot, round, floor, abs, min, max, atan2, sqrt, PI } = Math;
function clamp(a, l = 0, h = 1) {
  return min(h, max(l, a));
}
function mix(a, b, k) {
  return a + (b - a) * k;
}
function seq(n, f = (i) => i) {
  return Array.from({ length: n }, (_, i) => f(i));
}
function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
function shuffle(a, r) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    let j = floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function near(x, y, X, Y, r) {
  return hypot(x - X, y - Y) <= r;
}
function at(x, y, k, rot, fn) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(k, k);
  fn();
  c.restore();
}
function fade(k, fn) {
  c.save();
  c.globalAlpha *= clamp(k);
  fn();
  c.restore();
}
function wash(y, h, color) {
  if (typeof color != 'string' || !/^#[0-9a-f]{6}$/i.test(color) || h < 9) return color;
  let g = c.createLinearGradient(0, y, 0, y + h);
  const dye = (aim, k) =>
    'rgb(' + [1, 3, 5].map((i) => round(mix(parseInt(color.slice(i, i + 2), 16), aim, k))).join(',') + ')';
  g.addColorStop(0, dye(255, 0.23));
  g.addColorStop(0.45, color);
  g.addColorStop(1, dye(60, 0.13));
  return g;
}
function paint(f, b, w = 1.6, p) {
  if (f) {
    c.fillStyle = f;
    p ? c.fill(p) : c.fill();
  }
  if (b) {
    c.strokeStyle = b;
    c.lineWidth = w;
    p ? c.stroke(p) : c.stroke();
  }
}
function rect(x, y, w, h, f, b = ink, r = 10, l = 1.6) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(wash(y, h, f), b, l);
}
function dot(x, y, r, f, b = ink, l = 1.6, ry = r) {
  if (r <= 0 || ry <= 0) return;
  c.beginPath();
  c.ellipse(x, y, r, ry, 0, 0, tau);
  paint(wash(y - ry, 2 * ry, f), b, l);
}
function path(d, f, b = ink, w = 1.6) {
  paint(f, b, w, new Path2D(d));
}
function line(x, y, u, v, b = ink, w = 2) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  paint(null, b, w);
}
function dash(fn) {
  c.save();
  c.setLineDash([5, 5]);
  fn();
  c.restore();
}
function arc(x, y, r, a, z, b = ink, w = 2) {
  c.beginPath();
  c.arc(x, y, r, a, z);
  paint(null, b, w);
}
function arrow(x, y, u, v, b = ink, w = 2) {
  line(x, y, u, v, b, w);
  at(u, v, 1, atan2(v - y, u - x), () => path('M-8 -5L0 0L-8 5', null, b, w));
}
function txt(t, x, y, size = 18, b = ink, width = 400, weight = 650) {
  c.font = weight + ' ' + size + 'px "Segoe UI","Microsoft Yahei",sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = b;
  c.fillText(t, x, y, width);
}
function shade(x, y, r) {
  dot(x, y, r, '#79512d22', null, 0, r * 0.21);
}
function star(x, y, r = 12, b = honey) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    let a = (PI * i) / 5,
      R = r * (i % 2 ? 0.53 : 1);
    c.lineTo(x + sin(a) * R, y - cos(a) * R);
  }
  c.closePath();
  paint(b, '#996429', 1.4);
}
function gleam(x, y, r = 7) {
  line(x - r, y, x + r, y, paper, 2.4);
  line(x, y - r, x, y + r, paper, 2.4);
}
function tile(x, y, w, h, col = paper, edge = ink, r = 12) {
  rect(x, y + 4, w, h, '#754d2820', null, r);
  rect(x, y, w, h, col, edge, r);
  rect(x + 3, y + 3, w - 6, h - 6, null, '#ffffff85', max(1, r - 2), 1);
}
function halo(x, y, r, b = pine) {
  dot(x, y, r, '#ffefad55', b, 2.5);
  dot(x, y, r + 4, null, '#b68e4844', 1);
}
function plank(x, y, w, h, f = tan) {
  rect(x, y, w, h, f, '#895837', 4);
  for (let i = 1; i <= 3; i++) {
    let u = x + (w * i) / 6,
      v = y + (h * i) / 4;
    path('M' + u + ' ' + v + 'q ' + w * 0.1 + ' -2 ' + w * 0.24 + ' 0', null, '#7f402847', 1.2);
  }
  for (let a of [x + 6, x + w - 6]) dot(a, y + h / 2, 1.8, ink, null);
}
function sticker(x, y, r, kind = 'otter', turn = 0, mood = 0) {
  at(x, y, r / 30, turn, () => {
    let bunny = kind === 'bun',
      dog = kind === 'dog',
      fox = kind === 'fox',
      cat = kind === 'cat',
      bird = kind === 'duck',
      pup = kind === 'pup',
      bear = kind === 'bear',
      hog = kind === 'hog',
      frog = kind === 'frog';
    let coat = bunny
      ? paper
      : dog
        ? '#ffc675'
        : cat || fox
          ? '#ed9950'
          : bear
            ? '#ce8860'
            : bird
              ? '#ffcf57'
              : frog
                ? '#a4c481'
                : hog
                  ? '#aa8071'
                  : pup
                    ? '#ffebb8'
                    : '#ce9161';
    if (hog) {
      for (let j = -3; j <= 3; j++) at(0, 3, 1, j * 0.41, () => path('M-10 -20L-3 -37Q-2 -39 8 -22', coat));
    }
    if (bird) path('M-7 -19Q-18 -35 -4 -25Q-5 -35 7 -20', coat);
    for (let d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      if (bunny) {
        at(12, -26, 1, 0.18, () => {
          dot(0, 0, 8, coat, ink, 1.6, 20);
          dot(0, -2, 4, '#f4b2a0', null, 0, 13);
        });
      } else if (cat || fox) {
        path('M8 -19Q17 -31 24 -30Q28 -28 26 -6', coat);
        path('M13 -18L22 -26L23 -12', '#f6b6a0', null);
      } else if (dog) {
        at(24, -4, 1, -0.33, () => dot(0, 0, 11, '#b67242', ink, 1.6, 21));
      } else if (!bird && !hog) {
        dot(frog ? 14 : 21, -16, 9, coat);
        dot(frog ? 14 : 21, -16, 5, '#eead8d', null);
      }
      c.restore();
    }
    path(
      'M-27 -4C-25 -18 -16 -24 0 -23C17 -24 24 -16 27 -5C36 14 22 24 1 24C-20 25 -36 15 -27 -4Z',
      wash(-23, 50, coat),
    );
    if (!bird && !frog)
      path('M-26 8Q-16 -2 -9 4Q0 -4 10 4Q19 -2 27 9Q24 22 0 23Q-23 22 -26 8', '#fff1d5', null);
    if (cat) {
      for (let j of [-1, 0, 1]) path('M' + j * 7 + ' -21l2 0 -2 9 -3 -8', '#bd632c', null);
    }
    for (let d of [-1, 1]) {
      if (mood) arc(11 * d, 1, 3.5, PI + 0.2, tau - 0.2, ink, 2.3);
      else {
        dot(11 * d, -1, 2.75, '#493425', null, 0, 3.6);
        dot(11 * d - 0.6, -2.3, 1, '#fff', null);
      }
      dot(18 * d, 6, 4.8, '#ec9277a1', null, 0, 2.7);
      if (cat || fox) for (let j of [0, 1]) line(21 * d, 6 + j * 4, 33 * d, 3 + j * 6, ink, 1.1);
    }
    if (bird) {
      path('M-10 7Q0 -1 10 7Q1 16 -10 7', '#e98237');
      line(-6, 7, 6, 7, '#a34c20', 1);
    } else if (frog) arc(0, 1, 9, 0.25, PI - 0.25);
    else {
      dot(0, 5, 3.6, ink, null, 1, 2.6);
      path('M0 7q-3 6 -7 1M0 7q3 6 7 1', null, ink, 1.5);
      if (dog) path('M-3 11q3 10 6 0', pink, ink, 1);
    }
    for (let i = 0; i < 3; i++) line(-17 + i * 3, -13, -15 + i * 3, -16, '#fff5ce9a', 1.3);
  });
}
function animal(x, y, r, kind = 'otter', rot = 0, pose = 0) {
  at(x, y, r / 32, rot, () => {
    let color =
      { duck: honey, cat: '#ea9750', bun: paper, dog: '#f3ba70', frog: leaf, fox: oak }[kind] || '#c88d58';
    for (let d of [-1, 1]) dot(d * 12, 23, 9, kind === 'duck' ? oak : paper, ink, 1.4, 5);
    dot(0, 8, 21, color, ink, 1.6, 18);
    dot(0, 12, 14, paper, null, 0, 12);
    path('M-12 1L-18 19L-5 12L0 1', pine);
    for (let d of [-1, 1])
      at(18 * d, 8 - pose * 11, 1, d * (0.42 + pose), () => dot(0, 0, 6.4, color, ink, 1.6, 10));
    sticker(0, -11, 25, kind, -pose * 0.12, pose > 0.8 ? 1 : 0);
    path('M-17 6Q0 14 17 6L18 10Q0 19 -18 10Z', kind === 'duck' ? blue : pine, ink, 1.15);
  });
}
function gift(x, y, r) {
  at(x, y, r / 26, 0, () => {
    rect(-25, -19, 50, 42, tan, ink, 4);
    rect(-27, -22, 54, 11, '#f6c988', ink, 3);
    rect(-5, -22, 10, 44, pink, red, 2);
    path('M0 -22C-28 -42 -24 -16 0 -22C23 -16 28 -42 0 -22', pink, red, 2);
  });
}
function letter(x, y, r) {
  at(x, y, r / 24, -0.13, () => {
    rect(-23, -15, 46, 31, paper, ink, 3);
    path('M-21 -13L0 4L21 -13', null, oak, 1.7);
    dot(0, 3, 4, pink, red);
  });
}
function fruit(x, y, r) {
  at(x, y, r / 18, 0, () => {
    path('M0 17C-8 15 -26 -6 -13 -12Q-8 -16 0 -12Q9 -16 14 -10Q23 -2 0 17', wash(-14, 32, '#f06e54'));
    path('M0 -10Q-15 -10 -8 -16L-11 -20Q-2 -21 0 -15Q6 -22 11 -16L7 -12Z', leaf);
    for (let i of [-1, 1]) {
      dot(i * 7, -3, 1.4, paper, null);
      dot(i * 3, 5, 1.4, paper, null);
    }
  });
}
function token(x, y, r, n, col = paper, edge = ink) {
  dot(x, y + 3, r, '#77412226', null);
  dot(x, y, r, col, edge, 2);
  dot(x, y, r - 4, null, '#ffffff97', 1);
  txt(n, x, y, r * 0.94, ink, r * 1.7);
}
