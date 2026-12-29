'use strict';
(() => {
  const xy = (i) => [
    210 + ((i % s.cols) - (s.cols - 1) / 2) * 97,
    201 + floor(i / s.cols) * 89 + (3 - Math.ceil(s.a.length / s.cols)) * 36,
  ];
  const value = (h, a) => Math.sign(h) * a[abs(h) - 1];
  const split = (set, a, v) => set.filter((h) => value(h, a) === v);
  const signs = [1, 0, -1];
  function layout(group = s.a) {
    return [group.filter((x) => x === 1).length, group.filter((x) => x === -1).length];
  }
  // One optional next weighing per hypothetical result. No secret is consulted.
  function resetPlans() {
    s.plans = {};
    s.preview = null;
  }
  function canExplore() {
    const [a, b] = layout();
    return !s.held && a > 0 && a === b && s.left > 0 && s.set.length > 1;
  }
  const candidates = () => s.preview == null ? s.set : split(s.set, s.a, s.preview);
  const group = () => s.preview == null ? s.a : s.plans[s.preview];
  const canPlan = () => s.left > 1 && candidates().length > 1;
  function choose(sign) {
    if (!split(s.set, s.a, sign).length) return;
    s.preview = s.preview === sign ? null : sign;
    if (s.preview != null) s.plans[sign] ??= s.a.map(() => 0);
  }
  function hints(set, n) {
    if (set.length <= 1) return [];
    if (!n || set.length > 3 ** n) return null;
    let ids = Array.from(new Set(set.map((x) => abs(x) - 1))),
      other = seq(s.a.length).filter((i) => !ids.includes(i)),
      a = s.a.map(() => 0);
    function tryOne(j, balance, first) {
      if (abs(balance) > s.a.length - j) return null;
      if (j === ids.length) {
        if (abs(balance) > other.length || first) return null;
        other.forEach((v, i) => (a[v] = i < abs(balance) ? -Math.sign(balance) : 0));
        let parts = [1, -1, 0].map((v) => split(set, a, v));
        if (parts.some((p) => p.length > 3 ** (n - 1))) return null;
        if (parts.every((p) => hints(p, n - 1))) return a.slice();
        return null;
      }
      for (let x of first ? [1, 0] : [1, -1, 0]) {
        a[ids[j]] = x;
        let q = tryOne(j + 1, balance + x, first && x === 0);
        if (q) return q;
      }
      return null;
    }
    return tryOne(0, 0, true);
  }
  function scale(x, y, k, sign, A, B) {
    at(x, y, k, 0, () => {
      rect(-42, 42, 84, 10, oak);
      path('M-18 44L0 -28L18 44Z', honey);
      line(-119, -22 + 12 * sign, 119, -22 - 12 * sign, ink, 8);
      dot(0, -22, 10, honey);
      for (let d of [-1, 1]) {
        let u = 114 * d,
          v = -22 - d * 12 * sign;
        path('M' + (u - 50) + ' ' + (v + 55) + 'l50 -55 50 55', null, oak);
        plank(u - 57, v + 51, 114, 12);
        token(u, v + 24, 22, d < 0 ? A : B, d < 0 ? '#f6ba93' : '#aacee0');
      }
    });
  }
  mount({
    count: 10,
    revise: true,
    restore() {
      s.hints++;
      resetPlans();
      s.a.fill(0);
      s.held = false;
    },
    init() {
      let n = [3, 5, 7, 9, 12, 3, 6, 8, 10, 12][L];
      s.cols = n <= 9 ? 3 : 4;
      s.a = seq(n, () => 0);
      s.set = seq(n, (i) => i + 1);
      if (L >= 5) s.set.push(...s.set.map((v) => -v));
      s.secret = s.set[floor(Math.random() * s.set.length)];
      s.left = 1;
      while (3 ** s.left < s.set.length) s.left++;
      s.dir = s.hints = 0;
      s.log = [];
      resetPlans();
    },
    help: () => t('branch') + ' ' + t('plan') + ' ' + t('hintStars'),
    buttons: () => s.preview != null ? ['backToScale', canPlan() && 'clear'] : [
      ['weigh', t(s.held ? 'continue' : 'weigh')],
      s.risky ? ['undo', t('retry'), 'on'] : 'hint',
      'clear',
    ],
    tip: () => t(s.preview != null ? (canPlan() ? 'plan' : 'see')
      : s.risky ? 'uncertain' : canExplore() ? 'branch' : s.held && s.a.some(Boolean) ? 'carry' : 'tip'),
    act(id) {
      noticeTime = 0;
      if (s.preview != null) {
        if (id === 'backToScale') s.preview = null;
        if (id === 'clear') group().fill(0);
        return;
      }
      if (s.held && id === 'weigh') {
        s.held = false;
        return;
      }
      if (id !== 'weigh') s.held = false;
      if (id === 'clear') { s.a.fill(0); resetPlans(); }
      if (id === 'hint') {
        let h = hints(s.set, s.left);
        if (h) {
          if (h.some((v, i) => v !== s.a[i])) resetPlans();
          s.a = h;
          // Reopening the same recommendation is still one hint.
          if (s.hintedTurn !== s.log.length) s.hints++;
          s.hintedTurn = s.log.length;
        } else tell('reset');
      }
      if (id !== 'weigh') return;
      let [a, b] = layout();
      if (a !== b || !a) {
        tell('same');
        return;
      }
      s.dir = value(s.secret, s.a);
      const remaining = split(s.set, s.a, s.dir);
      // A legal weighing may leave more hypotheses than the remaining
      // weighings can distinguish. Preserve the last provably solvable turn.
      const risky = remaining.length > 1 && !hints(remaining, s.left - 1);
      if (risky && !s.risky) {
        historySteps = [];
        mark();
      }
      s.risky = risky;
      s.left--;
      s.log.push({ dir: s.dir, group: s.a.slice() });
      s.set = remaining;
      s.last = s.a.slice();
      s.a = s.plans[s.dir]?.slice() || s.a.map(() => 0);
      resetPlans();
      s.held = true;
      if (!s.left || s.set.length === 1)
        end(
          s.set.length === 1,
          3 - s.hints,
          () =>
            (s.set.length === 1 ? '✓' : '?') +
            '   ' +
            s.set.map((h) => abs(h) + (h > 0 ? '↑' : '↓')).join('   '),
        );
    },
    down(x, y) {
      if (canExplore() && y >= 67 && y <= 115 && x >= 7 && x < 412) {
        choose(signs[floor((x - 7) / 135)]);
        return;
      }
      if (s.preview != null && !canPlan()) return;
      let i = s.a.findIndex((_, i) => near(x, y, ...xy(i), 42));
      if (i < 0) return;
      noticeTime = 0;
      s.held = false;
      if (s.preview == null) resetPlans();
      const v = group();
      v[i] = v[i] === 1 ? -1 : v[i] === -1 ? 0 : 1;
    },
    hud: () => t('weigh') + ' × ' + s.left + '   ·   ? × ' + s.set.length +
      (s.preview != null ? ' → ' + candidates().length : ''),
    draw() {
      const explore = canExplore(), set = candidates(), slots = group();
      const [a, b] = layout(slots);
      scale(
        210,
        explore ? 34 : 64,
        explore ? 0.59 : 1,
        s.held ? s.dir : 0,
        s.held ? s.last.filter((v) => v === 1).length : a,
        s.held ? s.last.filter((v) => v === -1).length : b,
      );
      if (explore) {
        signs.forEach((sign, j) => {
          const n = split(s.set, s.a, sign).length;
          const x = 75 + j * 135, active = s.preview === sign;
          const tooMany = n > 3 ** (s.left - 1);
          const drafted = s.plans[sign]?.some(Boolean);
          rect(x - 63, 68, 126, 46, active ? '#cde3c4' : n ? paper : '#e6deca',
            active ? pine : oak, 9, active ? 3 : 1.6);
          txt(['>', '=', '<'][j], x - 32, 91, 27, ink);
          txt(n + (tooMany ? ' !' : ''), x + 11, 91, 23, tooMany ? red : pine, 52);
          if (drafted) dot(x + 49, 80, 5, pine);
        });
      }
      s.log.forEach(({ dir, group }, j) => {
        let x = 210 + (j - (s.log.length - 1) / 2) * 135;
        rect(x - 62, 118, 124, 38, paper, oak, 6);
        txt(dir === 0 ? '=' : dir === 1 ? '>' : '<', x, 138, 17);
        for (let d of [-1, 1]) {
          let nums = group.map((a, i) => (a === -d ? i + 1 : 0)).filter(Boolean);
          txt(nums.slice(0, 3).join(' '), x + d * 33, nums.length > 3 ? 130 : 138, 15, ink, 49);
          if (nums.length > 3) txt(nums.slice(3).join(' '), x + d * 33, 145, 15, ink, 49);
        }
      });
      slots.forEach((v, i) => {
        if (s.held) v = s.last[i];
        let [x, y] = xy(i),
          q = i + 1,
          up = set.includes(q),
          down = set.includes(-q);
        tile(x - 43, y - 40, 86, 81, v === 1 ? '#f7c296' : v === -1 ? '#b7dae7' : '#fff6df', ink);
        fade(up || down ? 1 : 0.42, () => sticker(x + 3, y - 3, 25, 'pup'));
        dot(x - 28, y - 25, 13, up || down ? paper : '#e6deca', oak, 1.3);
        txt(q, x - 28, y - 25, 17, ink, 21);
        txt(
          (v === 1 ? 'L ' : v === -1 ? 'R ' : '') +
            (up ? '↑' : '') +
            (down ? '↓' : '') +
            (!up && !down ? '×' : ''),
          x,
          y + 27,
          19,
          v ? ink : pine,
        );
      });
    },
    cover() {
      scale(210, 237, 1, 1, '', '');
      sticker(96, 240, 37, 'pup');
      sticker(324, 215, 36, 'pup');
      sticker(210, 137, 42, 'pup');
      dot(247, 163, 15, oak);
      dot(247, 155, 16, ink, null, 1, 6);
    },
  });
})();
