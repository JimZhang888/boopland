// Draw in paper coordinates. The pan floor and its moving contents have
// separate transforms so flat sediment foreshortens but small finds stay legible.
window.BearArt = (() => {
  'use strict';
  const { random, clamp } = Prospect;
  const pi = Math.PI,
    tau = pi * 2,
    cos = Math.cos,
    sin = Math.sin;
  const ink = '#795238',
    sun = '#fff3cf';
  const sites = [
    ['#62bcb7', '#bcf0da', '#e6b36d', '#c78d53', '#987052'],
    ['#78b4d4', '#ddf4ff', '#cbb6a0', '#a69080', '#746861'],
    ['#4cb4bf', '#a5f5dd', '#f6c674', '#e49749', '#ac6446'],
    ['#7fafa5', '#d7efd4', '#b28371', '#876161', '#5d5152'],
    ['#669cb3', '#a0e1e2', '#aba1bc', '#7d7490', '#554f6d']
  ];
  let c;
  function use(ctx) {
    c = ctx;
    c.lineJoin = 'round';
    c.lineCap = 'round';
  }
  function paint(p, fill, stroke, w) {
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.lineWidth = w || 1.8;
      c.strokeStyle = stroke;
      c.stroke(p);
    }
    return p;
  }
  function path(d, ...args) {
    return paint(new Path2D(d), ...args);
  }
  function line(d, color, w) {
    return path(d, null, color, w);
  }
  function oval(x, y, rx, ry, fill, stroke, w, a = 0) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, a, 0, tau);
    return paint(p, fill, stroke, w);
  }
  function arc(x, y, r, a, b, color, w = 2) {
    const p = new Path2D();
    p.arc(x, y, r, a, b);
    paint(p, null, color, w);
  }
  function grad(g, colors) {
    colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
    return g;
  }
  function down(top, bottom, ...colors) {
    return grad(c.createLinearGradient(0, top, 0, bottom), colors);
  }
  function shade(x, y, r, ...colors) {
    return grad(c.createRadialGradient(x, y, 0, x, y, r), colors);
  }
  function at(x = 0, y = 0, angle = 0, sx = 1, sy = sx) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(sx, sy);
  }
  function end() {
    c.restore();
  }
  function star(x, y, r, col = '#fff9d1', border) {
    at(x, y, 0, r / 10);
    path('M0 -13 Q1 -2 9 0 Q1 1 0 13 Q-2 2 -9 0 Q-1 -1 0 -13Z', col, border, 1);
    end();
  }
  function leaf(x, y, rot, s = 1) {
    at(x, y, rot, s);
    path('M0 0 Q-14 -17 3 -33 Q17 -9 0 0Z', '#9cae63', '#566d42', 1.6);
    line('M0 3 2 -23 M1 -9 6 -15', '#65783d', 1.3);
    end();
  }

  // Miniatures share the same silhouette in the pan, display case and field notes.
  function nugget(x, y, s, r = 0) {
    at(x, y, r, s);
    path(
      'M-28 3 Q-30 -7 -19 -11 L-11 -22 Q-7 -27 4 -24 L15 -20 L19 -10 Q33 -5 27 8 L19 18 Q16 23 7 23 L-3 21 Q-10 26 -20 19Z',
      down(-23, 20, '#fff488', '#ffbf20', '#dc7a0e'),
      '#955414',
      2.5
    );
    path('M-26 -2L-15 -9 -10 -18 2 -21 11 -16 -1 -14 -7 -3 -17 -5 -21 2Z', '#fff9bd');
    path('M-16 17L-8 8 -2 12 6 6 21 6 14 16 2 15 -7 19Z', '#ffdb40');
    line('M2 -10 10 -12 15 -6 M-20 10l4 4 M17 1l5 1', '#b6711d', 2);
    oval(-7, -15, 3, 2, 'white');
    end();
  }
  function crab(t) {
    const red = '#b54522',
      peel = '#ff8348';
    for (const s of [-1, 1]) {
      at(0, 0, 0, s, 1);
      for (let i = 0; i < 3; i++) line(`M16 ${5 + i * 5} q11 -4 14 ${2 + i * 3}`, red, 3);
      at(20, 0, sin(t * 5 + s) * 0.22);
      line('M-2 8 Q11 4 5 -12', red, 4);
      path('M1 -6 Q-12 -10 -5 -26 L2 -19 L8 -27 Q19 -10 1 -6Z', peel, red, 2);
      line('M10 -17 9 -13', '#ffd7a1', 2);
      end();
      line('M10 3 10 -8', red, 4);
      oval(10, -8, 5, 6, '#fff8e1', red, 1.5);
      oval(9, -8, 2.7, 3.5, '#502e24');
      end();
    }
    oval(0, 10, 22, 14, down(-3, 24, '#ffae60', '#ee542e'), red, 2.4);
    line('M-5 7Q0 14 5 7', '#713227', 2);
    oval(-12, 10, 3, 2, '#ffcf95');
    oval(12, 10, 3, 2, '#ffcf95');
  }
  const gems = [
    ['#247456', '#71eb96', '#bae984'],
    ['#36548e', '#64abff', '#a1efff'],
    ['#8c3823', '#ee803b', '#ffca69'],
    ['#9d234a', '#ff5966', '#ffc281'],
    ['#583589', '#b282ed', '#f7bfff']
  ];
  function item(id, t = 0) {
    if (id === 0) {
      nugget(-13, -6, 0.46, -0.5);
      nugget(13, 6, 0.47);
      nugget(-10, 14, 0.21);
      star(10, -16, 9, sun, '#c07414');
      return;
    }
    if (id === 1) {
      nugget(-3, 1, 0.98, -0.32);
      star(17, -18, 10, sun, '#cb7e15');
      return;
    }
    if (id === 2) {
      crab(t);
      return;
    }
    const z = Math.floor((id - 3) / 3),
      [dark, mid, light] = gems[z];
    at(0, 0, -0.23);
    if (id % 3 === 0) {
      const d = [
        'M-29 -8L-15 -24 14 -24 29 -8 0 27Z',
        'M-21 4L0 -32 21 4 14 23 0 29 -16 22Z',
        'M-26 -5L-10 -27 16 -20 25 4 10 27 -17 20Z',
        'M-29 -6L-19 -23 18 -23 29 -6 0 27Z',
        'M-17 -9L0 -31 17 -9 17 18 0 28 -17 18Z'
      ][z];
      path(d, down(-28, 23, light, mid, dark), dark, 2.6);
      if (z === 0 || z === 3) {
        path('M-27 -8L-7 -8 0 25Z', light);
        path('M28 -8L12 -8 0 25Z', mid);
        path('M-8 -8L0 -23 12 -8Z', light);
        line('M-27 -8H28M-15 -22L-8 -8 0 25 12 -8 16 -21', dark, 1.4);
      } else {
        path('M0 -24L-8 -4 -1 23 9 -4Z', light);
        line('M-15 -2 0 3 16 -3 M0 3V24', dark, 1.7);
      }
      star(-12, -13, 11, '#ffffed');
      oval(17, 1, 2, 2, sun);
    } else if (id % 3 === 1) {
      const rim = ['#ab6935', '#797f91', '#a36424', '#964b33', '#5c6f65'][z];
      oval(0, 3, 27, 27, rim, ink, 2.4);
      oval(
        0,
        -1,
        27,
        26,
        down(-24, 23, sun, ['#f8bb63', '#d0e0e0', '#ffd655', '#e99a71', '#afcfa5'][z], rim),
        ink,
        2
      );
      oval(0, -1, 21, 20, null, rim, 2.6);
      for (let k = 0; k < 16; k++) oval(24 * cos((k * pi) / 8), -1 + 23 * sin((k * pi) / 8), 1.3, 1.3, rim);
      if (z === 0) {
        oval(0, 4, 9, 7, rim);
        for (let k = -1; k <= 1; k++) oval(k * 9, -9 + 3 * k * k, 3.4, 4.6, rim);
      }
      if (z === 1)
        for (let j = 0; j < 3; j++) {
          at(0, 0, (j * pi) / 3);
          line('M0 -15V15M-4 -10L0 -6 4 -10M-4 10L0 6 4 10', rim, 2);
          end();
        }
      if (z === 2) {
        oval(0, -1, 8, 8, rim);
        for (let j = 0; j < 8; j++) {
          at(0, 0, (j * pi) / 4);
          line('M0 -12v-4', rim, 2.5);
          end();
        }
      }
      if (z === 3) path('M-12 11Q-14 2 2 -16 Q2 -5 9 -6 Q20 10 1 14 L0 4 -4 13Z', rim);
      if (z === 4) path('M3 -16 A16 16 0 1 0 12 11 Q-8 8 3 -16Z', rim);
      arc(0, -1, 23, 3.8, 4.65, sun, 2.3);
    } else {
      path(
        'M-26 10 Q-35 -11 -13 -24 Q5 -30 20 -19 Q34 -1 22 16 Q12 28 -6 25 Q-23 24 -26 10Z',
        down(-22, 26, '#cfae89', '#95755c', '#775443'),
        '#674934',
        2
      );
      if (z === 0) {
        path('M-10 15Q-23 -8 13 -21 Q24 5 -10 15Z', '#ecd196', '#754932', 1.5);
        line('M-14 19 10 -15M-6 7 -8 -4 M-4 5 9 2 M1 -4 0 -10 M3 -6 11 -9', ink, 1.8);
      } else if (z === 1) {
        path('M-7 16Q-40 -11 -3 -18 Q19 -22 19 -4 L9 15Z', '#f8dfae', ink, 2);
        for (let i = -2; i <= 2; i++) line(`M1 12 L${i * 8} ${-14 + i * i * 2}`, '#956445', 2);
      } else if (z === 2) {
        line('M-18 0 H18 M-15 0 -20 -6 M-15 0 -20 6 M-9 -7 -5 0 -9 7M-1 -9 3 0 -1 9', '#f9dea4', 3);
        path('M8 9 L8 -9 Q28 0 8 9', '#ffe4ae');
        oval(12, -2, 1.6, 1.6, ink);
      } else if (z === 3) {
        line('M-21 11Q6 18 20 -13', '#ffe4ae', 5);
        for (let i = -2; i <= 2; i++) oval(i * 7, 4 - i * 4 - i * i, 4, 8, '#ffe4ae', ink, 1.2, i * 0.41);
      } else {
        line(
          'M2 0 Q-2 -6 -6 0 Q-9 10 3 9 Q17 5 11 -8 Q0 -24 -15 -10 Q-29 13 -1 19 Q15 20 20 4',
          '#fae4ba',
          5
        );
        line('M-18 6l6 -2M-15 14l5 -5M-8 20l1 -7 M5 17 3 11', '#79513b', 1.8);
      }
    }
    end();
  }
  function picture(id) {
    if (typeof id === 'number') {
      item(id);
      return;
    }
    if (id === 'purse') {
      nugget(-6, 4, 0.79);
      nugget(16, 13, 0.4);
      star(9, -17, 9, sun, ink);
      return;
    }
    if (id === 'box') {
      path(
        'M-30 -10Q-31 -26 -19 -26L22 -24Q31 -22 30 -10V19Q30 27 24 27L-24 26Q-30 26 -30 20Z',
        down(-25, 28, '#ffe1a5', '#e4a761', '#ae6437'),
        ink,
        2.4
      );
      path('M-30 -6L30 -5 30 1 -30 0Z', '#933f22', ink, 2);
      for (const x of [-19, 14]) {
        path(`M${x} -24v49h6v-49Z`, '#f9cb6d', ink, 1.6);
        oval(x + 3, 17, 1.5, 1.5, ink);
      }
      path('M-7 -9h14V5Q0 10 -7 5Z', '#ffda72', ink, 2);
      oval(0, -2, 2, 3, ink);
      line('M-10 15q7 -2 18 0M-9 19l8 1 M-10 -17h10', '#ab6437', 1.4);
      return;
    }
    if (id === 'water') {
      at(0, 5, -0.23);
      path('M-24 -14L-19 19Q1 27 20 19L25 -14Z', down(-15, 23, '#b3d7d0', '#5899a0'), '#3d6165', 2.5);
      oval(0, -14, 25, 7, '#6fc5da', '#3d6165', 2.4);
      line('M-18 -10Q-7 -5 12 -9 M-15 -4l2 17', '#fffbd8', 3);
      line('M-21 -5C-39 -40 39 -40 21 -5', ink, 2.4);
      end();
      path('M21 -29 Q8 -16 18 -11 Q34 -8 21 -29', '#6ac3d6', '#457f91', 1.8);
      return;
    }
    const z = +id.slice(1);
    if (!z) {
      for (let i = 0; i < 2; i++) {
        at(i ? 10 : -12, i ? 0 : 6, 0, i ? 1 : 0.77);
        line('M0 9V26', ink, 5);
        path(
          'M-2 -29L-15 -8 -9 -9 -20 6 -12 5 -23 18 Q0 23 22 17L12 5 18 6 9 -8 15 -7 2 -29Z',
          down(-30, 19, '#b0c885', '#5f8b59'),
          '#466045',
          2
        );
        line('M0 18V-14 M-7 0 0 5 7 -1', '#63824d', 1.9);
        end();
      }
    } else if (z === 2) {
      line('M1 24Q14 -3 -3 -15', ink, 6);
      for (let i = -2; i <= 2; i++) leaf(-3, -12, i * 1.2, 0.8);
      oval(0, 24, 26, 4, '#e0a45a', ink);
    } else if (z === 4) {
      at(0, 0, 0.24);
      item(15);
      end();
    } else {
      path('M-32 21L-14 -9 -9 -3 3 -24 10 -24 32 21Z', z === 3 ? '#925d51' : '#7d9ba8', ink, 2);
      path('M-5 -10L3 -24 10 -24 21 -1 7 -9 3 1 -1 -11Z', z === 3 ? '#ff8343' : '#fffaf0', ink, 1);
      if (z === 3) line('M2 -26l-4 -5 M14 -24l4 -6', '#cb6740', 3);
    }
  }
  function icon(canvas, id) {
    use(canvas.getContext('2d'));
    c.clearRect(0, 0, canvas.width, canvas.height);
    at(canvas.width / 2, canvas.height / 2, 0, canvas.width / 76);
    picture(id);
    end();
  }

  const fur = '#94502c',
    wool = '#f9ca86',
    nose = '#52301f';
  function bear(t, dx, dy, happy, rough) {
    at(330 + dx * 7, 154 + sin(t * 2) * 2 + dy * 4, dx * 0.072 + 0.027 * sin(t * 1.4));
    // Rust scarf and rolled neck.
    path('M-122 138 Q-125 26 -60 10 L68 16 Q134 61 128 138Z', down(0, 130, wool, '#cb773f'), ink, 2.5);
    path('M-59 49Q-111 25 -135 68L-94 77Q-130 79 -138 117Q-90 130 -48 67Z', '#c65336', '#843e25', 2.4);
    line('M-116 58Q-103 58 -83 68 M-117 109Q-111 99 -88 91', '#f58c61', 3);
    path('M-93 38 Q-80 103 -3 112 Q92 94 94 32Z', down(45, 100, '#a23724', '#ee6945'), '#853925', 2);
    line('M-81 66Q-28 94 58 75', '#fca473', 2.5);
    // Ears.
    for (const s of [-1, 1]) {
      at(98 * s, -48, 0.18 * s, s, 1);
      oval(0, 0, 36, 39, down(-33, 32, '#ffcd89', '#cf7944'), fur, 2.5);
      oval(0, 0, 23, 26, down(-25, 21, '#9f512e', '#e69a67'), fur, 1.8);
      line('M17 -27 q7 5 9 13 M22 -28 l1 3', sun, 2);
      end();
    }
    const face = path(
      'M-104 7 Q-103 -72 -26 -82 Q77 -102 101 -12 L107 10 L112 8 L110 24 L114 23 C116 44 96 68 73 70 L77 74 Q32 90 -28 84 Q-56 83 -80 73 L-75 71 Q-112 64 -114 27 L-110 28 L-114 13 L-108 15Z',
      shade(-17, 13, 125, '#ffda99', '#f0ac64', '#bc6637'),
      fur,
      2.5
    );
    at();
    c.clip(face);
    oval(2, -49, 108, 41, '#91471d28', null, 0, -0.09);
    const roll = random(78);
    for (let i = 0; i < 145; i++) {
      const x = roll() * 225 - 112,
        y = roll() * 150 - 68;
      if (Math.abs(x) > 72 || y > 63 || y < -26)
        line(`M${x} ${y}l${x * 0.048} ${roll() * 4 + 2}`, i % 2 ? '#ffc78588' : '#984e2336', 1.35);
    }
    end();
    for (const s of [-1, 1]) {
      at(72 * s, 32, 0, s, 1);
      oval(0, 0, 23, 14, shade(0, 0, 21, '#f5825b', '#ef875c00'));
      line('M-10 3l3 -6 M-3 4l3 -6 M5 3l2 -5', '#e37d54', 1.9);
      line('M-30 -40q6 -5 13 -2', fur, 3.2);
      if (happy || rough || t % 4.6 > 4.43)
        line(happy ? 'M-35 -13q8 -16 19 -1' : 'M-35 -13l18 -4', nose, 4.5);
      else {
        at(-26 + dx * s * 5, -17 + dy * 3);
        oval(0, 0, 7.7, 10.6, nose);
        oval(-1.7, -4, 2.8, 3.1, '#fff7e2');
        oval(2, 4, 1.1, 1.1, '#edb980');
        end();
      }
      end();
    }
    at(dx * 5, dy * 2);
    path(
      'M-39 45 Q-43 12 -9 12 Q28 7 38 37 Q44 68 4 72 Q-35 73 -39 45Z',
      down(12, 74, '#fff1c9', '#ffdfaa'),
      '#c48149',
      1.5
    );
    if (happy || rough) oval(0, 53, rough ? 6 : 11, rough ? 8 : 10, nose);
    if (happy) oval(0, 58, 7, 4, '#f69577');
    line('M-16 44Q-8 53 0 41 Q8 53 16 44 M0 41v-7', nose, 2.6);
    path('M-14 26 Q-13 19 1 20 Q19 20 13 29 Q9 35 0 36 Q-14 32 -14 26Z', nose, nose, 1.8);
    oval(-5, 24, 4, 1.8, '#fedfb5');
    end();
    // Soft sage field hat with ochre ribbon and a stitched brim.
    at(-7, -66, -0.088);
    path(
      'M-87 2Q-83 -43 -64 -50 Q-58 -56 -31 -52 Q-7 -49 15 -55 C65 -68 78 -39 84 1Z',
      down(-54, -1, '#b7c488', '#8da569', '#738148'),
      '#615333',
      2.4
    );
    line('M-46 -43 Q-15 -37 10 -48 M-66 -29 Q-65 -39 -54 -42', '#d3d997', 3);
    line('M25 -46 Q47 -50 53 -29', '#718651', 2);
    path('M-83 -23 Q-12 -5 80 -22L85 1Q28 19 -87 0Z', '#e5a351', ink, 2);
    line('M-75 -18 Q1 -2 75 -17', '#ffd78c', 2);
    path(
      'M-120 0Q-102 -8 -85 -11 Q-72 4 2 2 Q64 3 83 -11 Q138 -2 116 13 C65 36 -50 36 -114 14Q-130 8 -120 0Z',
      down(-10, 28, '#d1d68e', '#9ba964', '#778250'),
      '#62512e',
      2.4
    );
    line('M-116 5Q-77 23 15 22Q98 19 114 6', '#6d7540', 1.7);
    c.setLineDash([4, 5]);
    line('M-109 4Q0 33 109 5', '#f5e3a0', 1.5);
    c.setLineDash([]);
    at(69, -12, 0.6);
    path('M0 6 Q-23 -34 2 -62 Q22 -45 4 -24L9 -25Q11 -8 0 6Z', down(-60, 0, '#ffae79', '#cb4c2e'), ink, 1.9);
    line('M0 7Q-5 -27 2 -55 M-2 -23l-7 -9 M-2 -14l7 -7', '#ffdb99', 1.9);
    end();
    oval(67, -9, 7, 7, '#ffd267', ink, 1.8);
    end();
    end();
  }
  function paw(s) {
    at(0, 0, 0.52 * s, s, 1);
    path(
      'M-43 -11 C-39 -38 11 -44 31 -23 Q54 -5 37 22 Q30 38 14 35 Q3 46 -10 38 Q-27 40 -29 25 Q-51 19 -43 -11Z',
      down(-35, 41, '#ca7743', '#f7b66d', '#e18c51'),
      ink,
      2.6
    );
    line('M-28 26 Q-29 19 -27 14 M-10 38 Q-14 29 -10 23 M14 35 Q19 29 17 20', fur, 2.3);
    line('M-18 -12l-4 5 M-11 -14l-3 6 M22 0l-2 4', '#ffcd87', 2);
    for (let j = -1; j <= 1; j++) oval(20 * j + 2, 29 - j * j * 5, 3, 4, '#fff0c3', '#ac6235', 1.2, -0.2 * j);
    end();
  }

  function rim() {
    oval(0, 13, 299, 297, down(-12, 310, '#4b8079', '#3d746d', '#215652'), '#384e44', 3);
    arc(0, 9, 294, 0.8, 2.4, '#99bca0', 2.7);
    oval(0, 0, 299, 299, down(-299, 299, '#f5f2cb', '#92b7a1', '#d5e3ba'), '#3d5b50', 2.5);
    oval(0, 0, 287, 287, down(-270, 260, '#295851', '#57998b', '#79b7a7', '#508978'), '#375d52', 2.5);
    oval(0, 4, 205, 203, down(-200, 200, '#3d776f', '#589887'), '#3b6b62', 2.5);
    for (const s of [-1, 1]) {
      at(0, 0, 0, s, 1);
      for (let j = 0; j < 3; j++) {
        const r = 224 + 21 * j;
        arc(0, 0, r, -0.33, 0.35, '#31655d', 9);
        arc(0, 0, r + 3, -0.33, 0.35, '#8dc0a5', 5);
      }
      arc(0, 0, 294, 0.18, 0.93, '#fff7d5', 3.3);
      arc(0, 0, 294, 0.99, 1.06, '#fff7d5', 3.3);
      arc(0, 0, 282, -1.35, -1.14, '#a7c4a5', 2);
      end();
    }
    arc(0, 0, 294, -1.95, -1.1, '#fffbe0', 3);
    arc(0, 0, 289, 1.2, 1.9, '#537b69', 1.7);
    const roll = random(516);
    for (let k = 0; k < 95; k++) {
      const a = roll() * tau;
      arc(
        0,
        0,
        225 + roll() * 56,
        a,
        a + 0.002 + roll() * 0.04,
        k % 2 ? '#28503d3a' : '#d4ecd739',
        roll() * 1.8 + 0.6
      );
    }
  }

  function bank(p, z, k, flow, t) {
    const palette = sites[z];
    const from = [0, 35, 72][k],
      to = [35, 72, 100][k];
    const f = clamp((p.clean - from) / (to - from));
    if (f >= 1) return;
    const a = flow.spin * (0.7 - 0.17 * k) + (p.seed % 11) + 2 * k;
    const size = (214 - k * 34) * Math.pow(1 - f, 0.63);
    const shift = flow.energy * 28 + f * 60;
    at(flow.x * shift + cos(a) * f * 62, flow.y * shift + sin(a) * f * 54, a, size / 200);
    const rock = palette[2 + k];
    const outline = new Path2D();
    for (let i = 0; i <= 128; i++) {
      const u = (i * tau) / 128;
      const r =
        194 +
        10 * sin(3 * u + flow.spin) +
        11 * cos(5 * u) +
        5 * cos(9 * u + flow.spin * 2) +
        4 * sin(17 * u);
      outline.lineTo(r * cos(u), 0.85 * r * sin(u));
    }
    outline.closePath();
    at(1, 6);
    paint(outline, '#633b234a', '#683d1830', 5);
    end();
    paint(
      outline,
      shade(-30, -45, 245, palette[2 + Math.max(0, k - 1)], rock, palette[Math.min(4, 3 + k)]),
      '#71411e77',
      1.7
    );
    c.clip(outline);
    c.globalAlpha = 0.28;
    for (let i = 0; i < 6; i++) {
      at(0, 0, 1.05 * i);
      path('M-180 -95Q-151 -154 -80 -142Q-156 -120 -182 -30Z', i % 2 ? '#51331c80' : '#ffefb5');
      end();
    }
    c.globalAlpha = 1;
    const roll = random(p.seed + k);
    // Narrow streams carve crescents across the moving top of each bank.
    for (let n = 0; n < 4; n++) {
      const theta = flow.spin + n * 1.73;
      arc(0, 0, 145 + n * 12, theta, theta + 1.18, '#fff6d83c', 5 + (n % 2) * 7);
      arc(0, 0, 141 + n * 12, theta, theta + 0.79, '#744f3933', 1.5);
    }
    for (let j = 0; j < 390 - k * 55; j++) {
      const x = roll() * 400 - 200,
        y = roll() * 354 - 177,
        r = roll() * 2.25 + 0.65;
      c.fillStyle = ['#633a246b', '#733b213d', '#fff4c997', '#ffdf968c'][j % 4];
      c.fillRect(x, y, r * 1.3, r);
    }
    for (let j = 0; j < (k === 1 ? 37 : k === 2 ? 7 : 18); j++) {
      const x = roll() * 340 - 170,
        y = roll() * 286 - 143,
        r = roll() * 8 + (k === 1 ? 7 : 3);
      at(x, y, roll() * pi, r / 10);
      oval(0, 2, 11, 8, '#79422840');
      path(
        'M-11 1Q-10 -7 0 -8Q11 -8 11 2Q6 10 -6 6Z',
        j % 4 === 2
          ? ['#879087', '#eaf8ff', '#b06842', '#585653', '#9c7da5'][z]
          : j % 3
            ? '#b88760'
            : '#eac18d',
        '#73462899',
        1.25
      );
      line('M-7 -2Q-4 -6 1 -5', '#fff3cc99', 1.8);
      end();
    }
    for (let j = 0; j < 4; j++) {
      const x = roll() * 215 - 115,
        y = roll() * 200 - 100;
      nugget(x, y, 0.15, roll() * 2);
      star(x - 3, y - 3, 4 + 2 * sin(t * 3 + j * 2));
    }
    end();
  }

  function water(p, z, flow, t) {
    const w = p.water / 100;
    if (!w) return;
    const [deep, light] = sites[z];
    const radius = 161 + Math.sqrt(w) * 108;
    const off = 148 - 98 * w;
    at(flow.x * off + 6 * cos(t * 2) * flow.energy, flow.y * off + 5 * sin(t * 3) * flow.energy);
    const surface = new Path2D();
    for (let i = 0; i <= 96; i++) {
      const a = (i * tau) / 96;
      const r = radius + (3 + flow.energy * 9) * cos(4 * a + t * 2) + 4 * sin(7 * a - t * 2.5);
      surface.lineTo(cos(a) * r, sin(a) * r);
    }
    surface.closePath();
    c.globalAlpha = Math.min(1, w * 5);
    paint(surface, shade(12, 8, radius, deep + '8a', deep + 'dd', light + 'ef'), '#e9ffffb5', 3);
    c.clip(surface);
    for (let j = 0; j < 15; j++) {
      const a = j * 2.4 + flow.spin * 1.6 + t * 0.1,
        r = radius - 14 - (j % 6) * 10 + 4 * sin(j + t * 2);
      arc(0, 0, r, a, a + 0.12 + (j % 4) * 0.11, j % 4 === 0 ? '#fdffffcc' : '#ffffff67', j % 3 ? 2 : 5);
      if (j % 2 === 0) oval(r * cos(a - 0.05), r * sin(a - 0.05), 3, 3, '#fff7dc');
    }
    for (let i = 0; i < (z === 3 ? 27 : 11); i++) {
      const r = radius - 20 - ((i * 23) % 68),
        a = i * 2.7 + t * 0.12 + flow.spin;
      const sz = 3 + 3 * cos(i * 13 + t * 2);
      oval(r * cos(a), r * sin(a), sz + 0.5, sz + 0.5, '#f2ffff42', '#fffbe7af', 1.2);
    }
    end();
  }
  function current(p, z, flow, t) {
    if (p.water <= 0) return;
    const visible = clamp(p.loose / 18);
    const roll = random(p.seed + 24);
    for (let j = 0; j < 5; j++) {
      const a = j * 1.41 + flow.spin * 2 + t * 0.22;
      arc(0, 0, 207 - j * 24, a, a + 0.4 + visible * 0.7, '#f3fffc55', 1.8 + 2.5 * flow.energy);
    }
    c.globalAlpha = clamp(visible * 2);
    for (let i = 0; i < 156; i++) {
      const a = roll() * tau + flow.spin * 2,
        r = 76 + roll() * 180;
      const x = r * cos(a) + flow.x * 52,
        y = r * sin(a) + flow.y * 52;
      const sz = 1 + roll() * 3;
      oval(x, y, sz * 1.4, sz, i % 3 ? sites[z][2] : '#ffecb9', '#80532c51', 0.9, a);
    }
    c.globalAlpha = 1;
    if (flow.pour > 0) {
      const a = flow.pour;
      for (let j = 0; j < 4; j++)
        oval(
          99,
          -47,
          20 + 150 * ((1 - a + j / 4) % 1),
          20 + 150 * ((1 - a + j / 4) % 1),
          null,
          '#fcfff6bb',
          3
        );
    }
  }
  function spout(flow, t) {
    if (flow.spill < 0.045) return;
    const angle = Math.atan2(flow.y, flow.x);
    const s = flow.spill;
    at(0, 0, angle);
    c.globalAlpha = clamp(s * 2);
    at(228, 0, 0, 0.79 + s * 0.16, 0.25 + s * 0.82);
    const ribbon = grad(c.createLinearGradient(-76, 0, 94, 0), [
      '#a5e9df00',
      '#86ded384',
      '#8ecfc7ed',
      '#cdf3e6'
    ]);
    path(
      'M-82 -69 Q-53 -33 22 -42 C40 -44 68 -37 77 -24 Q98 -5 74 -11 Q93 0 77 19 Q67 38 17 28 Q-37 19 -85 59 Q-46 6 -82 -69',
      ribbon
    );
    line('M-30 -39 C8 -40 52 -51 77 -24 Q91 -6 74 -11 M78 16Q63 33 23 29', '#eefff9cd', 2.5);
    line('M-17 -21Q20 -33 51 -20 M60 -17l5 4 M-42 16Q55 31 64 10', '#e5ffffbb', 3);
    for (let j = 0; j < 3; j++) {
      const f = (t * 2.1 + j * 0.34) % 1;
      oval(80 + f * 13, 12 - j * 19 + f * 7, 7 - f * 4, 3.2, '#a0dfd9', '#69afa6', 1.2);
    }
    for (let k = 0; k < 27; k++) {
      const u = (t * 2 + k * 0.67) % 1;
      const r = (1 - u) * 3 + 1;
      oval(-52 + u * 133, 22 * sin(k * 4 + u), r, r * 0.87, k % 3 ? '#cf9d6b' : '#ffdd89');
    }
    end();
    end();
  }

  // A fixed, very fine paper grain on the illustration. Reuse between frames.
  let grain;
  function texture() {
    if (!grain) {
      const paper = document.createElement('canvas');
      paper.width = paper.height = 256;
      const g = paper.getContext('2d'),
        data = g.createImageData(256, 256),
        roll = random(16);
      for (let i = 0; i < data.data.length; i += 4) {
        const v = roll() > 0.5 ? 255 : 35;
        data.data.set([v, v, v, Math.floor(roll() * 24)], i);
      }
      g.putImageData(data, 0, 0);
      grain = c.createPattern(paper, 'repeat');
    }
    at();
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = grain;
    c.fillRect(0, 0, 660, 900);
    end();
  }
  // Gestures are measured against the resting ellipse even while the pan tilts.
  function guide(world, p, z, finger) {
    if (p.water <= Prospect.lowWater) return;
    const { inner, outer } = Prospect.band(z);
    const r = (inner + outer) / 2;
    const good = finger && Prospect.onTarget(p, z, finger.r);
    at(330, world.cy, 0, 1, world.ry / 299);
    const turn = finger?.turn || 0;
    if (!finger || finger.r < inner || turn) {
      c.setLineDash([7, 12]);
      oval(0, 0, 114, 114, null, '#fffbd0cf', 4);
      c.setLineDash([]);
      if (turn) {
        const theta = Math.atan2(finger.y, finger.x);
        const amount = Math.abs(turn);
        const start = turn > 0 ? theta - 2 * amount : theta;
        arc(0, 0, 114, start, start + 2 * amount, '#805423', 11);
        arc(0, 0, 114, start, start + 2 * amount, '#ffdf78', 6);
        if (amount >= pi) for(let i = 0; i < 6; i++) star(cos(i*pi/3)*114, sin(i*pi/3)*114, 13, '#ffdc6d', '#975e28');
      }
    }
    const ring = oval(0, 0, 299 * r, 299 * r);
    paint(ring, null, good ? '#a2ffb75c' : '#c3ffc535', 27);
    c.setLineDash([13, 12]);
    paint(ring, null, '#fffae6e0', 8);
    paint(ring, null, good ? '#16744b' : '#42814d', 4.5);
    c.setLineDash([]);
    if (finger) {
      const a = Math.atan2(finger.y, finger.x);
      at(0, 0, a);
      const distance = Math.min(299 * finger.r, 310);
      if (!good) {
        line('M' + distance + ' 0H' + 299 * r, '#fff7d3', 8);
        line('M' + distance + ' 0H' + 299 * r, '#b45927', 4);
      }
      oval(299 * r, 0, 15, 15, good ? '#228453' : '#a6542c', '#fffde1', 4);
      at(299 * r, 0, good ? -a : finger.r < inner ? 0 : pi);
      line(good ? 'M-7 0l5 5 10-11' : 'M-3 -7l7 7-7 7', '#fffbe4', 4);
      end();
      end();
    }
    end();
  }
  function draw(canvas, world, p, z, pieces, flow, t, finger) {
    use(canvas.getContext('2d'));
    c.setTransform(canvas.width / 660, 0, 0, canvas.height / world.h, 0, 0);
    c.clearRect(0, 0, 660, world.h);
    const done = p.clean === 100;
    const { x, y, energy } = flow;
    const dx = x * 8,
      dy = y * 12,
      tilt = x * 0.11;
    const squash = (world.ry / 299) * (1 - y * 0.105);
    const pawY = world.cy - 181 * squash + dy;
    oval(330, world.h - 39, 245, 26, '#89613a0e');
    oval(330, world.h - 43, 202, 21, '#81502812');
    // Arms extend from behind the bowl to the two grips.
    for (const s of [-1, 1]) {
      at(330, 0, 0, s, 1);
      const ay = pawY + tilt * s * 219;
      path(
        `M44 210Q165 161 ${220 + s * dx} ${ay - 30}L${227 + s * dx} ${ay + 37}L64 ${ay + 80}Z`,
        down(188, ay + 30, '#f5b66d', '#a85933'),
        ink,
        2.4
      );
      end();
    }
    bear(t, x, y, done, flow.rough);
    at(330 + dx, world.cy + dy, tilt, 1, squash);
    rim();
    at();
    c.clip(oval(0, 0, 285, 285));
    water(p, z, flow, t);
    for (let i = 2; i >= 0; i--) bank(p, z, i, flow, t);
    current(p, z, flow, t);
    end();
    for (const [j, f] of pieces.entries()) {
      const seen = p.clean - f.at;
      if (seen < -4) continue;
      const a = flow.spin * 0.09;
      const px = (f.x * cos(a) - f.y * sin(a)) * 290 + 12 * x,
        py = (f.x * sin(a) + f.y * cos(a)) * 290 + 14 * y;
      const size = (f.id < 2 ? 0.94 : f.id === 2 ? 1.08 : 1.61) * (0.24 + 0.76 * clamp((seen + 4) / 8));
      const walk = f.id === 2 ? sin(t * 4) * 10 : 0;
      at(px + walk, py, 0, size, size / squash);
      oval(0, 14, 30, 13, '#60381838');
      at(0, energy * sin(j + t * 6) * 2, cos(j * 6 + t) * 0.09);
      item(f.id, t);
      end();
      star(-16, -15, 5 + 5 * sin(t * 3 + j));
      if (seen < 6 || f.id === p.item) {
        const b = 1 + sin(t * 4) * 0.35;
        star(30, -20, 9 * b);
        star(-29, 10, 6 * b);
      }
      end();
    }
    spout(flow, t);
    for (const s of [-1, 1]) {
      at(221 * s, -189, 0, 1, 1 / squash);
      oval(0, 12, 51, 34, '#54342236');
      paw(s);
      end();
    }
    end();
    if (!done) guide(world, p, z, finger);
    if (done) {
      for (let j = 0; j < 4; j++) {
        const sign = j < 2 ? -1 : 1;
        star(
          330 + sign * (156 + (j % 2) * 37),
          103 + (j % 2) * 48,
          10 + 6 * cos(t * 4 + j),
          '#ffce51',
          '#c57a19'
        );
      }
    }
    texture();
  }
  return { draw, icon };
})();
