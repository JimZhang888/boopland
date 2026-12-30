'use strict';
(() => {
  const islands = [
    [70, 355],
    [215, 355],
    [350, 355],
    [350, 210],
    [215, 210],
    [70, 210],
    [70, 65],
    [215, 65],
    [350, 65],
  ];
  function open(p, i, from = -1) {
    return s.pads[i].some((k) => p[k] > (k === from ? 1 : 0)) || !s.pads[i].length;
  }
  function move(p, i, j) {
    if (!(p[i] > 0) || j < 0 || j >= p.length || abs(j - i) !== 1 || !open(p, min(i, j), i)) return;
    let q = p.slice();
    q[i]--;
    q[j]++;
    return q;
  }
  // The first duck to leave the post island takes its current letter.
  function carry(mail,i,j) {
    if (!mail || mail.at !== i) return mail;
    if (mail.reply && j === 0) return null;
    return { at:j, reply:mail.reply || j === s.p.length-1 };
  }
  function solve(p, mail=s.mail) {
    const id=(v,m)=>v.join()+':'+(m ? m.at+(m.reply?'b':'a') : '');
    let queue = [[p, [], mail]],
      seen = new Set([id(p, mail)]);
    for (let [q, path, post] of queue)
      for (let i = 0; i < p.length; i++)
        for (let j of [i + 1, i - 1]) {
          let r = move(q, i, j);
          if (!r) continue;
          const next=carry(post,i,j), key=id(r,next);
          if (seen.has(key)) continue;
          let a = path.concat([[i, j]]);
          if (!next && r.at(-1) === s.n) return a;
          seen.add(key);
          queue.push([r,a,next]);
        }
    return [];
  }
  function bridge(i) {
    let [x, y] = islands[i],
      [a, b] = islands[i + 1],
      on = open(s.p, i, s.sel);
    at((x + a) / 2, (y + b) / 2, 1, atan2(b - y, a - x), () => {
      for (let v of [-11, 11]) dash(() => line(-53, v, 53, v, oak));
      if (on) for (let j = -3; j <= 3; j++) plank(j * 13 - 6, -14, 12, 28);
    });
    if (s.pads[i].length)
      token((x + a) / 2, (y + b) / 2, 16, i + 1, on ? '#d9eead' : '#ffc6aa', on ? pine : red);
  }
  mount({
    count: 18,
    undo: true,
    animating: () => !!s.trip && T - s.at < 0.24,
    init() {
      islands.splice(
        0,
        3,
        ...(L === 0
          ? [
              [78, 288],
              [210, 156],
              [342, 288],
            ]
          : [
              [70, 355],
              [215, 355],
              [350, 355],
            ]),
      );
      s.n = L < 5 ? 3 : 4;
      let n = L === 0 ? 3 : min(9, 4 + floor(L / 2));
      s.p = seq(n, (i) => (i ? 0 : s.n));
      s.sel = -1;
      s.m = 0;
      for (let k = 0; k < 500; k++) {
        let load = seq(n, () => 0);
        s.pads = seq(n - 1, (i) => {
          if ((i + L) % 3 === 1) return [];
          let a = L < 2 ? i : max(0, i - floor(R() * 3)),
            b = L < 2 ? i + 1 : min(n - 1, i + 1 + floor(R() * 3));
          load[a]++;
          load[b]++;
          return [a, b];
        });
        if (max(...load) > 3) continue;
        let sol = solve(s.p);
        if (sol.length && (L < 3 || k > 150 || sol.length > (n - 1) * s.n)) {
          s.par = s.base = sol.length;
          return;
        }
      }
      throw Error('bridge');
    },
    buttons: () => ['hint', s.m===0 && ['courier', t('courier'), s.post ? 'on' : '']],
    tip: () => t(s.mail ? s.mail.reply ? 'reply' : 'sendOut' : s.post ? 'returned' : 'tip'),
    help: () => t('courier') + ' · ' + t('sendOut'),
    key(e) {
      if(e.repeat || !/^[1-9]$/.test(e.key) || +e.key > s.p.length) return;
      this.down(...islands[e.key-1]);
    },
    act(id) {
      if(id==='courier'){
        if(s.m!==0)return;
        s.post=!s.post;
        s.mail=s.post?{at:0,reply:false}:null;
        s.sel=s.tip=-1;
        s.par=s.post?solve(s.p).length:s.base;
        return;
      }
      let a = solve(s.p);
      if (a.length) {
        s.sel = a[0][0];
        s.tip = a[0][1];
      } else tell('undo');
    },
    down(x, y) {
      let i = islands.slice(0, s.p.length).findIndex((z) => near(...z, x, y, 52));
      if (i < 0) {
        s.sel = -1;
        s.tip = -1;
        return;
      }
      let j = s.sel,
        r = move(s.p, j, i);
      s.tip = -1;
      if (r) {
        s.sel = -1;
        mark();
        s.m++;
        s.mail=carry(s.mail,j,i);
        s.p = r;
        s.trip = [j, i];
        s.at = T;
        flash(...islands[i]);
        if (!s.mail && r.at(-1) === s.n)
          end(true, 3 - Math.ceil((s.m - s.par) / 3), () =>
            (s.post ? t('courier') + ' ✓  ·  ' : '') + t('move') + ' ' + s.m + ' / ' + s.par);
      } else {
        if (j >= 0 && abs(i - j) === 1) tell('lock', ' · ' + (min(i, j) + 1));
        s.sel = s.p[i] && j !== i ? i : -1;
      }
    },
    hud: () => t('move') + ' ' + s.m + '   ·   ★★★ ≤ ' + s.par,
    draw() {
      rect(2, 4, 416, 431, '#d9ede7', '#b4d2cc', 48);
      s.pads.forEach((_, i) => bridge(i));
      s.p.forEach((n, i) => {
        let [x, y] = islands[i];
        dot(x, y + 6, 51, oak, ink, 1.3, 43);
        dot(x, y, 51, s.sel === i ? '#ffdf98' : '#f2edbd', ink, 1.6, 43);
        let pads = s.pads.map((z, j) => (z.includes(i) ? j + 1 : 0)).filter(Boolean);
        pads.forEach((num, j) =>
          token(x + (j - (pads.length - 1) / 2) * 28, y + 24, 13, num, n ? '#d9eead' : paper),
        );
        if (i === s.p.length - 1) {
          line(x + 22, y + 4, x + 22, y - 46);
          path('M' + (x + 22) + ' ' + (y - 46) + 'l-29 9 29 10Z', pink);
        }
        if (n) {
          if (n >= 2) {
            sticker(x - 24, y - 17, 14, 'duck', -0.18);
            if (n >= 3) sticker(x + 9, y - 20, 14, 'duck', 0.16);
          }
          sticker(x - 8, y - 6, 22, 'duck');
          token(x + 24, y - 3, 13, n, honey);
        }
        if (s.mail) {
          if (s.mail.at===i) letter(x-17,y-39,18);
          if (i===(s.mail.reply?0:s.p.length-1)) dash(()=>dot(x,y,59,null,red,2.3));
        } else if (s.post && i===s.p.length-1) {
          dash(()=>dot(x,y,59,null,red,2.3));
        }
        if (s.sel >= 0 && move(s.p, s.sel, i)) dash(() => dot(x, y, 54, null, pine, 3));
        if (s.tip === i) halo(x, y, 54);
      });
      if (s.trip && T - s.at < 0.24) {
        let [a, b] = s.trip.map((i) => islands[i]),
          u = (T - s.at) / 0.24;
        animal(mix(a[0], b[0], u), mix(a[1], b[1], u) - 25 * sin(u * PI), 17, 'duck');
      }
    },
    cover() {
      dot(210, 265, 188, sky, null, 1, 56);
      for (let i = -3; i <= 3; i++) plank(194 + i * 36, 216, 34, 55);
      for (let i of [-1, 1]) dot(210 + 140 * i, 247, 62, '#c7dca4', ink, 1.5, 35);
      animal(78, 209, 48, 'duck', -0.15);
      animal(204, 185, 57, 'duck', 0.2, 0.6);
      animal(328, 212, 43, 'duck', 0.1);
      token(78, 257, 18, 1, honey);
      token(210, 266, 18, 1, honey);
    },
  });
})();
