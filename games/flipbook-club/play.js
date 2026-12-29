'use strict';
(() => {
  let grabbed = -1;
  function otter(i, x, y, k) {
    let a = i ? 325 : 95,
      b = 212;
    shade(a, 285, 61);
    dot(a, 222, 54, i ? '#b36f4e' : '#cc8d55', ink, 2, 62);
    dot(a, 242, 36, paper, ink, 1.4, 37);
    for (let d of [-1, 1]) dot(a + 33 * d, 282, 16, oak, ink, 1.7, 9);
    let d = i ? -1 : 1;
    let ax = a + 38 * d;
    let bend = 'M' + ax + ' ' + b + 'Q' + (ax + 24 * d) + ' ' + (y + 28) + ' ' + x + ' ' + y;
    path(bend, null, ink, 31);
    path(bend, null, i ? '#b67554' : '#ce935c', 27);
    sticker(a, 165, 60, i ? 'bear' : 'otter', k * 0.21 * d, k > 0.77);
    dot(x, y, 23, i ? '#e4ac76' : '#eab880');
    dot(x, y + 4, 9, pink, null, 1, 7);
    for (let j of [-1, 0, 1]) dot(x + j * 10, y - 7 - 4 * (j === 0), 4, pink, null);
  }
  function frameAt(a, u) {
    let len = a.reduce((q, z) => q + z[2], 0);
    u = u % len;
    for (let i = 0; i < a.length; i++) {
      let p = a[i],
        b = a[(i + 1) % a.length];
      if (u < p[2]) {
        let k = clamp((u / p[2] - 0.63) / 0.37);
        return [mix(p[0], b[0], k), mix(p[1], b[1], k), i];
      }
      u -= p[2];
    }
    return [a[0][0], a[0][1], 0];
  }
  function point(i) {
    if (finished && s.clap) return s.clap[i];
    return s.go ? frameAt(s.frames[i], s.u) : s.frames[i][s.index];
  }
  function play() {
    s.go = true;
    s.u = s.got = 0;
    s.length = max(...s.frames.map((a) => a.reduce((q, p) => q + p[2], 0)));
  }
  function target(i, x, y) {
    return [x + (i ? 18 : -18), y];
  }
  function exportClip() {
    const prior = clone(s);
    s.free = true;
    play();
    const image = document.createElement('canvas');
    image.width = 420;
    image.height = 300;
    let pen = image.getContext('2d');
    // Export only the moving illustration. Never record screen, microphone, or controls.
    const frames = Math.ceil(s.length * 12),
      keys = [],
      art = [],
      cache = new Map();
    for (let i = 0; i < frames; i++) {
      s.u = i / 12;
      const pose = [0, 1].flatMap((n) => point(n).slice(0, 2).map(round)).join(',');
      if (!cache.has(pose)) {
        draw();
        pen.fillStyle = '#fff7e8';
        pen.fillRect(0, 0, 420, 300);
        pen.drawImage(cv, 0, 0, cv.width, (cv.height * 300) / 440, 0, 0, 420, 300);
        cache.set(pose, art.length);
        art.push(
          '<image id="p' +
            art.length +
            '" width="420" height="300" href="' +
            image.toDataURL('image/webp', 0.9) +
            '"/>',
        );
      }
      keys.push('<use y="' + 300 * i + '" href="#p' + cache.get(pose) + '"/>');
    }
    const positions = seq(frames, (i) => '0 ' + -300 * i).join(';');
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="420" height="300" overflow="hidden" viewBox="0 0 420 300"><defs>' +
      art.join('') +
      '</defs><g>' +
      keys.join('') +
      '<animateTransform attributeName="transform" type="translate" calcMode="discrete" values="' +
      positions +
      '" dur="' +
      s.length +
      's" repeatCount="indefinite"/></g></svg>';
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    download(url, 'Boopland-Flipbook.svg');
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    s = prior;
    draw();
  }
  mount({
    count: 9,
    live: true,
    running: () => s.go,
    init() {
      s.targets = seq(1 + floor(L / 3), (i) => [210 + ((L % 3) - 1) * 25, 90 + ((i + L) % 3) * 64]);
      s.index = 1;
      s.frames = [0, 1].map((i) =>
        seq(5, (j) =>
          L === 0 && j === 1
            ? [...target(i, ...s.targets[0]), 0.5]
            : [i ? 287 : 133, 216 + sin(j * 1.26) * 54, !L && j === 0 && i ? 1.5 : 0.5],
        ),
      );
      s.free = false;
      s.got = 0;
      grabbed = -1;
    },
    buttons: () =>
      s.go
        ? ['stop', s.free ? 'export' : null]
        : ['replay', ['free', t('free'), s.free ? 'on' : ''], 'save', data.clip ? 'album' : null],
    act(k) {
      if (k === 'export') {
        exportClip();
        return;
      }
      if (k === 'replay') play();
      if (k === 'stop') s.go = false;
      if (k === 'free') s.free = !s.free;
      if (k === 'save') {
        data.clip = clone(s.frames);
        data.reel = [
          data.clip,
          ...(data.reel || []).filter((r) => JSON.stringify(r) !== JSON.stringify(data.clip)),
        ].slice(0, 8);
        s.cursor = 0;
        save();
        tell(stored ? 'saved' : 'store');
      }
      if (k === 'album') {
        let clips = data.reel || [data.clip];
        let index = (s.cursor || 0) % clips.length;
        s.frames = clone(clips[index]);
        s.cursor = index + 1;
        tell('album', index + 1 + ' / ' + clips.length);
        s.free = true;
        play();
      }
    },
    down(x, y) {
      if (s.go) return;
      if (y >= 309 && y <= 378) {
        s.index = clamp(floor((x - 10) / 80), 0, 4);
        return;
      }
      if (y > 378) {
        let f = point(+(x > 210));
        f[2] = f[2] >= 1.5 ? 0.5 : f[2] + 0.5;
        return;
      }
      let dist = (i) => hypot(x - point(i)[0], y - point(i)[1]);
      grabbed =
        [0, 1].sort((i, j) => dist(i) - dist(j) || (x < 210 ? i - j : j - i)).find((i) => dist(i) <= 40) ??
        -1;
    },
    move(x, y) {
      if (grabbed < 0) return;
      let f = point(grabbed);
      f[0] = clamp(x, grabbed ? 184 : 57, grabbed ? 363 : 236);
      f[1] = clamp(y, 62, 275);
    },
    up() {
      grabbed = -1;
    },
    cancel() {
      grabbed = -1;
    },
    step(d) {
      if (!s.go) return;
      s.u += d;
      if (s.free) return;
      let a = point(0),
        b = point(1),
        p = s.targets[s.got];
      if (p && near(a[0], a[1], b[0], b[1], 48) && near((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ...p, 23)) {
        s.got++;
        if (s.got === s.targets.length) s.clap = [a, b];
        flash(...p);
      }
      if (s.u >= s.length) {
        s.go = false;
        if (s.got === s.targets.length) end(true, 3, '★ ' + s.got + ' / ' + s.targets.length);
        else tell('edit', s.got + ' / ' + s.targets.length);
      }
    },
    hud: () => (s.free ? t('free') : '★ ' + s.got + ' / ' + s.targets.length),
    draw() {
      tile(7, 8, 406, 292, '#ffefcf', '#af966e');
      if (!s.free)
        s.targets.forEach(([x, y], i) => {
          star(x, y, 25, i < s.got ? leaf : honey);
          txt(i + 1, x, y, 15);
        });
      for (let i of [0, 1]) {
        let [x, y] = point(i);
        otter(i, x, y, clamp(1 - abs(x - 210) / 86));
        if (!s.go && !finished) dash(() => dot(x, y, 28, null, pine, 2));
      }
      if (!s.free)
        s.targets.forEach(([x, y], i) => {
          dash(() => dot(x, y, 22, null, i < s.got ? pine : red, 2));
          star(x, y, 13, i < s.got ? leaf : honey);
          txt(i + 1, x, y, 12);
        });
      seq(5, (j) => {
        let x = 12 + j * 80;
        tile(x, 314, 75, 57, j === s.index && !s.go && !finished ? honey : paper);
        for (let i of [0, 1]) {
          let [a, b] = s.frames[i][j];
          dot(x + 37 + (a - 210) * 0.18, 342 + (b - 170) * 0.15, 6, i ? blue : oak);
        }
        txt(j + 1, x + 11, 326, 13);
      });
      for (let i = 0; i < 2; i++) {
        tile(34 + i * 192, 384, 157, 47, i ? '#c7e2e8' : '#f5dbb0');
        const index = s.go || finished ? point(i)[2] : s.index;
        txt((i ? 'R  ' : 'L  ') + s.frames[i][index][2].toFixed(1) + ' s', 112 + i * 192, 407, 17);
        if (s.go || finished) line(19 + index * 80, 351 + i * 9, 78 + index * 80, 351 + i * 9, i ? blue : oak, 4);
      }
    },
    cover() {
      otter(0, 191, 164, 1);
      otter(1, 229, 164, 1);
      star(210, 108, 22);
    },
  });
})();
