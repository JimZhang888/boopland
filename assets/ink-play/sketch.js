// Paper pieces shared by the turn-based games. Coordinates are logical paper units.
window.Ink = (() => {
  const K = '#684832',
    W = '#fff8e6',
    P = '#efa291',
    Y = '#f2bf58',
    O = '#dc8047',
    R = '#c45442',
    B = '#78b1ba',
    G = '#79a479',
    J = '#345d4d',
    L = '#ccb18c',
    T = '#e3ae74',
    N = 'none';
  const loop = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const pen = (fill, k, w) => `fill="${fill}" stroke="${k}" stroke-width="${w}"`;
  const d = (p, fill = N, k = K, w = 1.75, attr = '') => `<path d="${p}" ${pen(fill, k, w)} ${attr}/>`;
  const li = (p, k = K, w = 1.75) => d(p, N, k, w);
  const dash = (p, k = L, w = 1.6) => d(p, N, k, w, 'stroke-dasharray="3.7 5.8"');
  const g = (x, y, body, z = 1, r = 0, opacity = 1, attrs = '') =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${z})" opacity="${opacity}" ${attrs}>${body}</g>`;
  const e = (x, y, rx, ry, color = W, k = K, w = 1.7) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${pen(color, k, w)}/>`;
  const c = (x, y, r, f = W, k = K, w = 1.7) => e(x, y, r, r, f, k, w);
  const dot = (x, y, r = 2, f = K) => c(x, y, r, f, N);
  const q = (x, y, w, h, f = W, r = 9, k = K, b = 1.65) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${pen(f, k, b)}/>`;
  const t = (x, y, v, size = 19, k = K, b = 700) =>
    `<text x="${x}" y="${y}" font-family="system-ui, sans-serif" font-weight="${b}" font-size="${size}" text-anchor="middle" fill="${k}">${v}</text>`;
  const stroke = (x, y, v, z = 1, rot = 0) => g(x, y, v, z, rot, 1, 'class="stroke"');
  const hit = (m, body, label = '', pressed) => {
    const name = String(label || m).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
    const state = typeof pressed === 'boolean' ? ` aria-pressed="${pressed}"` : '';
    return `<g role="button" aria-label="${name}"${state} tabindex="0" data-choice="${m}">${body}</g>`;
  };
  const shade = (x, y, w = 26) =>
    e(x, y, w, w * 0.16, '#80512925', N) + e(x + 2, y - 1, w * 0.72, w * 0.092, '#85512c1a', N);
  const glint = (x, y, z = 1) =>
    g(x, y, d('M0 -13Q1 -2 9 0Q1 2 0 13Q-2 1 -9 0Q-1 -2 0 -13', Y, '#b97335', 1.4), z);
  const star = (x, y, z = 1, f = Y) =>
    g(
      x,
      y,
      d(
        'M-3 -13Q0 -20 3 -13L6 -6 14 -5Q20 -4 14 1L9 6 11 14Q11 18 5 15L0 12 -8 16Q-13 18 -11 11L-10 6 -15 0Q-19 -5 -11 -5L-6 -6Z',
        f,
        '#af6c32',
        1.7,
      ) + li('M-7 -2l4 -1 3 -7', W, 1.7),
      z,
    );
  const arr = (x, y, r = 0, k = J, z = 1) => g(x, y, d('M-15 -3H0V-10L15 0 0 10V3H-15Z', k, k, 1), z, r);
  const heart = (x, y, z = 1, f = R) =>
    g(
      x,
      y,
      d('M0 12C-31 -8 -8 -21 0 -8C10 -21 30 -8 0 12Z', f, '#a44d37', 1.6) + li('M-10 -5q0 -3 4 -3', W, 1.9),
      z,
    );
  const tick = (x, y, z = 1) => g(x, y, c(0, 0, 13, J, W, 2) + li('M-6 0l4 5 9 -10', W, 3), z);
  const cross = (x, y, z = 1) => g(x, y, c(0, 0, 13, R, W, 2) + li('M-5 -5l10 10M5 -5L-5 5', W, 3), z);
  const blush = (x, y) => g(x, y, e(0, 0, 6, 3.6, '#ed957e99', N) + li('M-3 0l1 -1M0 1l2 -2', '#cf7767', 0.85));
  function animal(x, y, kind = 0, z = 1, face = 0, r = 0) {
    const fur = ['#fff8e8', '#e7b979', '#eb9a5e', '#c5b6ab', '#97bfa0', '#b59bc0', '#e69171'][kind],
      rabbit = kind === 0,
      cat = kind === 2 || kind === 3,
      dragon = kind >= 4;
    let ears = loop(2, i =>
      g(
        i ? 17 : -17,
        -17,
        rabbit
          ? e(0, -10, 8, 21, fur) + e(0, -11, 3.5, 14, '#efb5a0', N)
          : cat
            ? d('M-10 3L-6 -17Q-5 -22 0 -19L13 -3Z', fur) + d('M-6 -3L-5 -14 4 -5Z', '#f5bf9b', N)
            : dragon
              ? d('M-7 6Q-4 -8 6 -15Q4 -6 10 3Z', '#e9c578') + li('M-2 -4l7 2M0 -8l5 1', '#ac7b48', 1.2)
              : c(0, 0, 11, fur) + c(0, 0, 6, '#bf7952', '#a46145', 1.2),
        i ? '1 1' : '-1 1',
        i ? 15 : -15,
      ),
    );
    if (dragon) ears += d('M-20 -10Q-42 -18 -29 6L-20 9M20 -10Q42 -18 29 6L20 9', fur);
    const muzzle = cat || kind === 1 ? e(0, 9, 14, 10, '#ffe8bd', N) : '';
    const eyes = loop(2, i =>
      g(
        i ? 11 : -11,
        1,
        face === 1
          ? li('M-4 0Q0 -6 4 0', K, 2.1)
          : face === 2
            ? li('M-4 0Q0 5 4 0', K, 2.1)
            : e(0, 0, 2.6, 3.7, '#4a3830', N) + dot(1, -1.6, 1, W),
      ),
    );
    return g(
      x,
      y,
      ears +
        d('M-28 3C-28 -12 -21 -22 -4 -23L0 -26 3 -23Q24 -24 28 -3L30 5Q27 23 0 23Q-27 23 -29 7Z', fur) +
        d('M-27 8Q-4 27 29 5Q26 23 0 22Q-23 22 -27 8', '#9c572d21', N) +
        li('M-19 -12q5 -6 13 -6', '#ffffff94', 2.4) +
        muzzle +
        (cat
          ? li('M-6 -21l2 6M1 -22v9M8 -21l-1 6M-26 -4l7 2M26 -4l-6 2', '#a65a37', 2.8) +
            li('M-22 6l-14 -2M-23 10l-12 4M22 6l14 -2M23 10l12 4', K, 1.15)
          : '') +
        (dragon ? li('M-16 -7l10 3M16 -7l-10 3', K, 2.4) + d('M-9 9l3 7 4 -5M9 9l-3 7 -4 -5', W, K, 1.2) : '') +
        eyes +
        blush(-18, 7) +
        blush(18, 7) +
        d('M-3 5Q0 3 3 5L0 8Z', K, K, 1) +
        li(face === 2 ? 'M-5 13Q0 8 5 13' : 'M0 8q-4 7 -7 2M0 8q4 7 7 2', K, 1.55) +
        li('M-21 14l2 -2M-18 16l2 -2M18 16l2 -2M21 14l2 -2', '#935f474f', 1),
      z,
      r,
    );
  }
  function buddy(x, y, k, z = 1, face = 0, tilt = 0) {
    let coat = [G, B, O, '#9a89a5', O, R, '#798b9e'][k];
    return g(
      x,
      y,
      shade(0, 44, 33) +
        e(-13, 40, 10, 5, W) +
        e(13, 40, 10, 5, W) +
        d('M-19 13Q-34 46 1 40Q33 45 19 13Z', coat) +
        li('M-13 35h20m4 -2 4 -1', '#fff4cb99', 1.4) +
        e(-20, 27, 7, 8, '#ffe6bc') +
        e(20, 27, 7, 8, '#ffe6bc') +
        q(-20, 15, 41, 9, Y, 4) +
        li('M-10 19h7m6 0h6', '#e78b37', 1.5) +
        animal(0, 0, k, 1, face, tilt),
      z,
    );
  }
  const fruit = (x, y, id, z = 1) =>
    g(
      x,
      y,
      [
        d('M0 17C-25 10 -20 -10 -5 -11L0 -17 4 -11C23 -14 24 13 0 17Z', '#f6aa97') +
          li('M1 -13q12 13 1 21', '#bf6960', 1.4) +
          d('M-5 15Q-22 18 -21 5Z', G),
        d('M-7 -8Q-4 -18 4 -12L8 -5Q27 18 0 17Q-25 17 -7 -8Z', Y) +
          li('M0 -12l5 -9', K, 2) +
          dot(6, 6, 1.2) +
          dot(9, 9, 1.1),
        d('M0 -9C-19 -21 -22 11 -7 16L0 15C21 24 24 -21 0 -9Z', '#df7050') +
          li('M0 -8q-2 -7 2 -12') +
          d('M2 -13Q15 -10 14 -20Q3 -21 2 -13', G),
        d('M-18 3Q-4 -17 18 -10Q21 13 -6 16Z', '#ec9c44') +
          li('M-9 -2L1 12M1 -6l9 13', '#b9672b') +
          d('M11 -7L13 -21 18 -15 24 -17 20 -5Z', G),
        d('M-8 -12q12 -5 13 5', G) +
          loop(6, i => c([-10, 0, 10, -5, 5, 0][i], [-6, -6, -6, 3, 3, 12][i], 6.7, '#aa91bf', K, 1.2)) +
          d('M-5 -11Q2 -24 11 -18L2 -12Z', G),
      ][id] + li('M-9 1q1 -4 4 -5', '#fff7e6b0', 2.6),
      z,
    );
  const gear = (x, y, id, z = 1) =>
    g(
      x,
      y,
      [
        li('M-17 24L12 -21', K, 8) +
          li('M-17 24L12 -21', T, 4.5) +
          d('M-15 -23Q-4 -10 9 -18Q17 -5 28 -6Q18 17 7 9L3 -2Q-20 2 -15 -23', '#9ebec5') +
          li('M14 7l8 -8M-12 -17l2 9', W, 2) +
          dot(6, -11, 3, Y),
        d('M0 -25L22 -17Q25 13 0 26Q-24 13 -22 -17Z', T) +
          d('M0 -19L16 -13Q16 8 0 19Q-16 10 -16 -13Z', B) +
          star(0, -1, 0.65),
        d('M-5 25L-8 -7 6 -6 6 24Z', T) +
          d('M-22 -20L-18 -9 -12 -6 17 -5 23 -11 22 -21Q8 -30 -22 -20Z', '#99a6ab') +
          li('M-14 -20l-1 11M14 -21v13', W, 2.5) +
          glint(0, -14, 0.8),
        d('M-9 -18H9V-6C32 2 21 25 0 24C-20 25 -32 2 -9 -6Z', '#e6ede0') +
          q(-12, -24, 24, 9, T, 3) +
          heart(0, 8, 0.92) +
          li('M-14 2l-2 8', W, 3),
      ][id],
      z,
    );
  const defs = `<defs><pattern id="linen" width="23" height="29" patternUnits="userSpaceOnUse"><path d="M2 1l4 1M19 12l1 1M8 20l-2 2M15 5l1 -1M11 24h4" fill="none" stroke="#896039" opacity=".12" stroke-width=".7"/></pattern></defs>`;
  return {
    K,
    W,
    P,
    Y,
    O,
    R,
    B,
    G,
    J,
    L,
    T,
    N,
    loop,
    d,
    li,
    dash,
    g,
    e,
    c,
    dot,
    q,
    t,
    stroke,
    hit,
    shade,
    glint,
    star,
    arr,
    heart,
    tick,
    cross,
    animal,
    buddy,
    fruit,
    gear,
    defs,
  };
})();
