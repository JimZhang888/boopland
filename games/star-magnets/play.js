'use strict';
(() => {
  const col = [pink, blue];
  const points = seq(20, (i) =>
    i < 12
      ? [210 + 176 * sin((i * tau) / 12), 220 - 176 * cos((i * tau) / 12)]
      : [210 + 95 * sin(((i + 0.5) * PI) / 4), 220 - 95 * cos(((i + 0.5) * PI) / 4)],
  );
  function magnet(x, y, k, v) {
    at(x, y, k, -0.3, () => {
      path('M-16 -17V4A16 16 0 0 0 16 4V-17H5V4A5 5 0 0 1 -5 4V-17Z', col[v]);
      for (let i of [-16, 5]) rect(i, -18, 11, 8, paper, ink, 1);
    });
  }
  function repel(x,y,k) {
    dot(x,y,16,col[k],ink,1.5);
    for(const sign of [-1,1]) arrow(x+2*sign,y,x+14*sign,y,paper,2.5);
  }
  const available = f => !f.pushers.some(j=>f.m.indexOf(j)%2===f.m.length%2);
  function predict(state, i, push=false) {
    let q = clone(state),
      a = q.m;
    if(push && available(q))q.pushers.push(i);
    a.push(i);
    q.stars.forEach((p) => {
      if (p.owner != null) return;
      let u = 0,
        v = 0;
      for (let j of a) {
        let [x, y] = points[j],
          dx = x - p.x,
          dy = y - p.y,
          r = max(6, hypot(dx, dy));
        const sign = q.pushers.includes(j) ? -1 : 1;
        u += sign * dx / r ** 3;
        v += sign * dy / r ** 3;
      }
      let speed = min(31 / (hypot(u, v) || 0.1), 180000);
      p.x += u * speed;
      p.y += v * speed;
      if(q.pushers.length){
        const d=hypot(p.x-210,p.y-220);
        if(d>190){
          p.x=210+(p.x-210)*190/d;
          p.y=220+(p.y-220)*190/d;
        }
      }
      let dist = Infinity,
        owner;
      for (let h = 0; h < a.length; h++) {
        if (q.pushers.includes(a[h])) continue;
        let [x, y] = points[a[h]],
          r = hypot(p.x - x, p.y - y);
        if (r < dist - 0.0001) {
          dist = r;
          owner = h % 2;
        }
      }
      if (dist <= 25 || a.length === 12) p.owner = owner;
    });
    q.score = [0, 1].map((k) => q.stars.filter((p) => p.owner === k).length);
    return q;
  }
  function place(i,push=s.push) {
    s.last = s.field;
    s.field = predict(s.field,i,push);
    s.push=false;
    s.sel = -1;
    s.at = T;
    s.wait = 0.67;
    let [a, b] = s.field.score;
    if (max(a, b) >= 4)
      end(
        data.two || a > b,
        abs(a - b),
        () =>
          t(a > b ? 'player' : data.two ? 'player' : 'cpu') +
          (data.two ? ' ' + (a > b ? 1 : 2) : '') +
          '   ·   ' +
          a +
          ' : ' +
          b,
      );
  }
  const valid = (f) => seq(points.length).filter((i) => !f.m.includes(i));
  const val = (f) => f.score[1] - f.score[0];
  function ai(f) {
    // Keep the ordinary game deterministic. After a human deploys a
    // repeller, the rival may spend its own slot to deflect a contested star.
    let options = valid(f).map(i=>[i,false]);
    if(f.pushers.length&&available(f))options.push(...valid(f).map(i=>[i,true]));
    return options
      .map(([i,push]) => {
        let p = predict(f, i,push),
          v = val(p);
        if (L >= 3 && max(...p.score) < 4) v += min(...valid(p).map((j) => val(predict(p, j)))) * 0.7;
        return [[i,push], v + R() * (L < 2 ? 1.45 : 0.2)];
      })
      .sort((a, b) => b[1] - a[1])[0][0];
  }
  mount({
    count: 10,
    animating: () => (!data.two && s.field.m.length % 2 === 1) || T - s.at < 0.35,
    init() {
      // These two layouts need a small rotation so a three-star margin
      // is attainable against the same opponent. Socket positions stay fixed.
      const offset = L === 4 ? -0.005 : L === 9 ? 0.02 : 0;
      s.field = {
        stars: seq(7, (i) => {
          let a = (i * tau) / 7 + L * 0.23 + offset,
            r = (i % 2 === 0 ? 49 : 134) + R() * 5;
          return { x: 210 + r * sin(a), y: 220 - r * cos(a) };
        }),
        m: [],
        pushers: [],
        score: [0, 0],
      };
      s.sel = -1;
      s.wait = 0;
    },
    tip: () => t(s.push ? 'repelTip' : s.sel >= 0 && available(s.field) ? 'compare' : 'tip'),
    help: () => t('repelTip') + '  ·  ← →  ·  R  ·  ↵',
    buttons: () => [
      ['two',t(data.two?'two':'one'),data.two?'on':''],
      ['repel',t('repel')+' ×'+Number(available(s.field)), !available(s.field)||!data.two&&s.field.m.length%2?'disabled':s.push?'on':'']
    ],
    key(e) {
      if(!data.two&&s.field.m.length%2)return;
      if(e.code==='KeyR'&&!e.repeat){this.act('repel');return}
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        // The arrows hand focus from a toolbar button to the board.
        e.target.closest?.('button,a')?.blur();
        const free=valid(s.field), i=free.indexOf(s.sel);
        s.sel=free[(i<0?0:i+(e.key==='ArrowRight'?1:-1)+free.length)%free.length];
      }
      if(e.key==='Enter'&&s.sel>=0&&!e.repeat&&!e.target.closest('button,a'))place(s.sel);
    },
    act(id) {
      if(id==='repel'){
        if((data.two||s.field.m.length%2===0)&&available(s.field))s.push=!s.push;
        return;
      }
      data.two = !data.two;
      reset();
    },
    down(x, y) {
      if (!data.two && s.field.m.length % 2) return;
      let i = points.findIndex((a) => near(x, y, ...a, 28));
      if (!valid(s.field).includes(i)) return;
      if (i === s.sel) place(i);
      else s.sel = i;
    },
    step(d) {
      if (s.field.m.length % 2 && !data.two && (s.wait -= d) <= 0) place(...ai(s.field));
    },
    hud: () =>
      '1   ·   ' +
      s.field.score[0] +
      ' / 4     |     ' +
      (data.two ? '2' : t('cpu')) +
      '   ·   ' +
      s.field.score[1] +
      ' / 4',
    draw() {
      let f = s.field,
        a = s.sel >= 0 ? predict(f, s.sel,s.push) : null;
      dot(210, 220, 207, '#f2dfbb', oak);
      dash(() => dot(210, 220, 146, null, oak));
      points.forEach(([x, y], i) => {
        let j = f.m.indexOf(i);
        dot(x, y, 23, paper, j < 0 ? oak : ink);
        if (j>=0&&f.pushers.includes(i))repel(x,y,j%2);
        else if (j >= 0) magnet(x, y, 1, j % 2);
        else if (i === s.sel) {
          halo(x, y, 25);
          if(s.push)repel(x,y,f.m.length%2);
          else magnet(x, y, 1, f.m.length % 2);
        } else dot(x, y, 5, col[f.m.length % 2], null);
      });
      f.stars.forEach((p, j) => {
        let b = s.last?.stars[j] || p,
          k = clamp((T - (s.at ?? -1)) * 3);
        if (p.owner != null && k === 1) return;
        let x = mix(b.x, p.x, k),
          y = mix(b.y, p.y, k);
        if (a) {
          let q = a.stars[j];
          arrow(x, y, q.x, q.y, pine, 2);
          if (q.owner != null) halo(q.x, q.y, 9, col[q.owner]);
        }
        star(x, y, 14);
      });
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 4; j++) {
          const x=i ? 393 - j * 24 : 27 + j * 24, y=i ? 32 : 410;
          star(x, y, 11, f.score[i] > j ? col[i] : paper);
          // A smaller star marks a forecast, including gifts to the opponent.
          if (a && j >= f.score[i] && j < a.score[i]) star(x,y,6,col[i]);
        }
    },
    cover() {
      at(105, 244, 2.7, 1.5, () => magnet(0, 0, 1, 0));
      at(312, 188, 2.7, -1.5, () => magnet(0, 0, 1, 1));
      for (let i = 0; i < 3; i++) star(217 - 17 * i, 156 + i * 58, 20);
    },
  });
})();
