'use strict';
(() => {
  let drag = false;
  const kinds = ['bun', 'otter', 'fox', 'dog', 'frog', 'cat'];
  function prop(k, x, y, r) {
    [fruit, letter, gift][k](x, y, r);
  }
  function pos(i) {
    return [78 + (i % 3) * 132 + 12 * sin(s.u + i), 153 + floor(i / 3) * 155 + 6 * cos(i + s.u * 2)];
  }
  function point(route, times) {
    let j = times.findIndex((u) => s.u < u + 0.66);
    if (j < 0) j = times.length;
    let a = pos(route[j]),
      b = pos(route[j + 1] ?? route[j]),
      p = clamp((s.u - times[j] + 0.66) / 1.32) || 0;
    return [mix(a[0], b[0], p) + 16, mix(a[1], b[1], p) - 12 - 70 * sin(p * PI), j, p];
  }
  function film(twins) {
    const remix=twins||data.grades[L];
    const roll=remix?Math.random:R;
    s.k=remix?floor(roll()*3):L%3;
    s.twins=twins;
    s.u=s.errors=0;
    s.stamps=[];
    s.route=shuffle(seq(6),roll);
    s.times=seq(2+floor(L/4), i=>1.6+7*i/(1+floor(L/4))+(roll()-.5)*.6);
    // Simultaneous parcels never have the same sender or recipient. At mid-flight
    // the column shift keeps their centres at least 42 sketch units apart.
    const offset=roll()<.5?1:2;
    s.decoy=twins?s.route.map(i=>3*floor(i/3)+(i+offset)%3):shuffle(seq(6),roll);
    drag=false;
  }
  function seek(x) {
    s.u = clamp((x - 34) / 352) * 10;
  }
  function screen(x, y, r) {
    dot(x, y, r, '#fffbe5aa', pine, 4);
    line(x + r * 0.68, y + r * 0.72, x + r * 1.35, y + r * 1.39, ink, 12);
  }
  mount({
    count: 12,
    live: true,
    running: () => s.auto,
    init() {
      film(Boolean(data.grades[L]));
      s.auto=true;
    },
    tip: () => t(s.twins?'twinsTip':'tip'),
    help: () => t('twinsGuide'),
    buttons: () => [
      ['play', s.auto ? 'Ⅱ' : '▶'],
      ['slow', t('slow'), rate < 1 ? 'on' : ''],
      ['back', '↶ 0s'],
      ['twins', t('twins'), s.stamps.length?'disabled':s.twins?'on':''],
    ],
    act(i) {
      if (i==='twins'&&!s.stamps.length) {
        film(!s.twins);
        s.auto=false;
      }
      if (i === 'play') {
        if (s.u >= 10) s.u = 0;
        s.auto = !s.auto;
      }
      if (i === 'slow') rate = rate < 1 ? 1 : 0.36;
      if (i === 'back') {
        s.u = 0;
        s.auto = true;
      }
    },
    step(d) {
      if (s.auto) {
        s.u = min(10, s.u + d);
        if (s.u >= 10) {
          s.auto = false;
          tell('replay', '↶');
        }
      }
    },
    down(x, y) {
      if (y > 362) {
        drag = true;
        s.auto = false;
        seek(x);
        return;
      }
      const stamp=s.stamps.findIndex((u,i)=>abs(x-168-61*i)<=24&&y>=22&&y<=61);
      if(stamp>=0){s.u=s.stamps[stamp];s.auto=false;return;}
      let [a, b, j, p] = point(s.route, s.times);
      if(s.twins){
        const [u,v]=point(s.decoy,s.times);
        if(hypot(a-u,b-v)<30&&near(x,y,a,b,42)){
          tell('overlap','',.55);return;
        }
        if(hypot(x-u,y-v)<hypot(x-a,y-b)){
          s.errors++;tell('wrong','',.7);return;
        }
      }
      if (near(x, y, a, b, 42) && j === s.stamps.length && p > 0.04 && p < 0.96) {
        noticeTime=0;
        s.stamps.push(s.u);
        flash(a, b);
        if (s.stamps.length === s.times.length)
          end(true, 3 - s.errors, s.stamps.map((q) => q.toFixed(1) + 's').join('  →  '));
      } else {
        s.errors++;
        tell('wrong', '', 0.7);
      }
    },
    move(x) {
      if (drag) seek(x);
    },
    up() {
      drag = false;
    },
    cancel() {
      drag = false;
    },
    hud: () => s.u.toFixed(1) + 's   ·   ' + s.stamps.length + ' / ' + s.times.length,
    draw() {
      tile(12, 12, 396, 345, '#f1dfc0', '#b19473');
      plank(14, 188, 392, 15);
      plank(14, 342, 392, 14);
      for (let j = 0; j < 6; j++) {
        let [x, y] = pos(j);
        shade(x, y + 28, 42);
        animal(x, y, 36, kinds[j], 0.13 * sin(s.u * 2 + j));
      }
      for (let j of [0, 1, 2]) {
        let x = 77 + 133 * j;
        rect(x - 25, 187, 50, 8, '#f2cab3');
        if (s.k === 0) {
          rect(x - 18, 171, 36, 16, paper, oak, 3);
          rect(x - 18, 173, 36, 5, pink, null);
          if (j === 0) fruit(x, 166, 8);
        } else if (s.k === 1) {
          letter(x, 174, 18);
        } else gift(x, 174, 15);
      }
      token(56, 49, 30, '', paper);
      prop(s.k, 56, 49, 21);
      if(s.twins){
        token(112,46,24,'',sky);
        sticker(112,45,21,kinds[s.route[0]]);
      }
      s.times.forEach((_, i) => {
        let x = 168 + 61 * i;
        tile(x - 22, 24, 47, 43, paper, oak, 4);
        if (s.stamps[i]) {
          sticker(x, 39, 14, kinds[s.route[i + 1]]);
          txt(s.stamps[i].toFixed(1) + '″', x, 57, 11, pine);
        } else txt(i + 1, x, 46, 15);
      });
      if(s.twins){
        const [a,b]=point(s.decoy,s.times);
        prop(s.k,a,b,22);
      }else if (L) {
        let [a, b] = point(s.decoy, [1.9, 4, 6, 8.3]);
        prop((s.k + 1) % 3, a - 22, b, 19);
      }
      let [x, y] = point(s.route, s.times);
      prop(s.k, x, y, 22);
      line(34, 399, 386, 399, '#ceb595', 9);
      line(34, 399, 34 + s.u * 35.2, 399, pine, 7);
      seq(11, (i) => line(34 + 35.2 * i, 411, 34 + 35.2 * i, 417, oak));
      for (let u of s.stamps) star(34 + 35.2 * u, 378, 9);
      token(34 + s.u * 35.2, 399, 15, '', honey);
    },
    cover() {
      animal(96, 254, 58, 'fox');
      animal(332, 253, 56, 'bun');
      dash(() => path('M122 210 Q200 80 314 205', null, oak, 3));
      screen(217, 159, 56);
      fruit(217, 159, 33);
    },
  });
})();
