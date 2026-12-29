Folio(
  {
    art: 'noodle tea arcade grill candy cream bread water star coin', icon: 'noodle', h: 700,
    accepts(data, level, { list, index }) {
      const n = level.order.length;
      const order = (a) => list(a, (i) => level.order.includes(i)) && a.length === n && new Set(a).size === n;
      return order(data.order) && list(data.history, order) && index(data.who, level.guests.length) &&
        index(data.col, n) && index((data.sel ?? -1) + 1, n + 1);
    },
  },
  (F, l, index, data) => {
    const {
      t,
      ink,
      green,
      rust,
      paper,
      line,
      box,
      pic,
      text,
      clamp,
      burst,
      stats,
      tools,
      say,
      best,
      finish,
      draw,
      ended,
      review,
      reduce,
    } = F;
    const R = Rules;

    let { order, history, who, col } = data || { order: l.order, history: [], who: 0, col: 0 },
      sel = data?.sel ?? -1,
      plan = Array.isArray(data?.plan) && data.plan.length <= 2 && data.plan.every(
        (p) => Array.isArray(p) && p.length === 2 && p[0] !== p[1] &&
          p.every((i) => Number.isInteger(i) && i >= 0 && i < l.order.length)
      ) ? data.plan : null,
      hint = [],
      inspected = !!data?.inspected,
      walking = false,
      stopped = !!data?.stopped,
      stepTime = data?.stepTime || 0,
      flash = 1,
      last = [];
    let n = order.length,
      w = 470 / n,
      X = (i) => 64 + (i + 0.5) * w,
      dy = 380 / l.guests.length,
      Y = (i) => 183 + dy * (i + 0.5),
      icons = ['bread', 'water', 'star'],
      shops = ['noodle', 'tea', 'arcade', 'grill', 'candy', 'cream'];
    let cursor = sel >= 0 ? sel : inspected ? (who + 1) * n + col : 0;
    const pointAt = (i) => [X(i % n), i < n ? 87 : Y(Math.floor(i / n) - 1)];
    const bill = () => plan ? R.project(l, order, plan) : { layout: order, ...R.sale(l, order) };
    const sign = (n) => (n > 0 ? '+' : '') + n;
    function setPlan(active) {
      walking = stopped = inspected = false;
      plan = active ? [] : null;
      sel = -1;
      hint = last = [];
    }
    function commit(pair) {
      history.push(order.slice());
      order = R.swapped(order, pair);
      if (bill().total >= l.target) finish(true, history.length);
    }
    function adopt() {
      const pairs = plan;
      setPlan(false);
      for (const pair of pairs) {
        last = pair;
        commit(pair);
        if (ended()) break;
      }
      burst(X(last[1]), 70);
    }
    const min = R.best(l).min;
    const dir = () => (l.guests[who][1] ? -1 : 1);
    function walk() {
      if (walking) {
        pause();
        return;
      }
      if (stopped) {
        walking = true;
        stopped = false;
        return;
      }
      walking = inspected = true;
      sel = -1;
      hint = [];
      col = dir() < 0 ? n - 1 : 0;
      stepTime = 0;
    }
    function pause() {
      if (walking) {
        walking = false;
        stopped = true;
      }
    }
    function tick(d) {
      flash = Math.min(1, flash + d * 4);
      if (!walking) return;
      stepTime += d;
      if (stepTime < 0.95) return;
      stepTime -= 0.95;
      if (col + dir() < 0 || col + dir() >= n) walking = false;
      else col += dir();
      F.refresh();
    }
    function up([x, y]) {
      walking = stopped = false;
      let k = clamp(Math.floor((x - 64) / w), 0, n - 1);
      if (y > 180) {
        let j = Math.floor((y - 183) / dy);
        if (!l.guests[j]) return;
        sel = -1;
        hint = [];
        cursor = (j + 1) * n + k;
        who = j;
        col = k;
        inspected = true;
        return;
      }
      if (ended() || x < 53 || x > 546) return;
      if (plan && (plan.length === 2 || bill().total >= l.target)) return;
      inspected = false;
      cursor = k;
      if (sel < 0) {
        sel = k;
        return;
      }
      if (sel !== k) {
        last = [sel, k];
        if (plan) plan.push(last);
        else commit(last);
        hint = [];
        flash = reduce.matches ? 1 : 0;
        burst(X(k), 70);
      }
      sel = -1;
    }
    function recommend() {
      walking = stopped = false;
      let goal = R.best(l, order).routes[0],
        k = order.findIndex((v, j) => v !== goal[j]);
      hint = [k, order.indexOf(goal[k])];
      if (k >= 0) cursor = k;
      sel = -1;
      inspected = false;
    }
    function paint() {
      let { rows, total, layout, changes } = bill();
      layout.forEach((id, i) => {
        let x = X(i),
          [from, to] = R.shops[id],
          a = sel === i || hint.includes(i);
        box(
          x - w * 0.48,
          9,
          w * 0.96,
          163,
          a ? '#ffebbf' : paper,
          a ? (sel === i ? green : '#d8982f') : line,
          11,
          a ? 4 : 2,
        );
        pic(shops[id], x, 54 - (last.includes(i) ? Math.sin(flash * Math.PI) * 9 : 0), w * 0.94, 82);
        pic(icons[from], x - w * 0.28, 110, w * 0.34);
        text('›', x, 108, 28);
        pic(icons[to], x + w * 0.28, 110, w * 0.34);
        text('+' + l.prices[id], x, 147, 27, rust);
        if (sel >= 0 && i !== sel) {
          const other = R.swapped(layout, [i, sel]);
          const delta = R.sale(l, other).total - total;
          const col = delta === 0 ? ink : delta > 0 ? green : rust;
          box(x - 25, 8, 57, 36, delta > 0 ? '#dff3d6' : paper, col, 13, 2);
          text((delta > 0 ? '+' : '') + delta, x + 3, 26, 24, col, 50);
        }
      });
      rows.forEach(({ steps, cash }, i) => {
        let y = Y(i),
          [need, reverse] = l.guests[i];
        box(
          5,
          y - dy * 0.45,
          590,
          dy * 0.9,
          i === who ? '#e1edd9' : '#f7eddb',
          i === who ? '#9eb398' : line,
          16,
        );
        pic(icons[need], reverse ? 566 : 34, y - 10, 36);
        text(reverse ? '←' : '→', reverse ? 566 : 34, y + 18, 22, green);
        const subtotal =
          (stopped || walking) && i === who
            ? steps.reduce((v, p, k) => v + ((k - col) * dir() <= 0 ? p.price : 0), 0)
            : cash;
        const compare = !!plan?.length, diff = changes?.[i].cash;
        text(subtotal, reverse ? 34 : 566, y - (compare ? 13 : 0), 28, (stopped || walking) && i === who ? green : ink, 48);
        if (compare) text(sign(diff), reverse ? 34 : 566, y + 15, 22, diff > 0 ? green : diff ? rust : ink, 50);
        steps.forEach(({ price, before }, k) => {
          let x = X(k);
          if ((walking || stopped) && i === who && (k - col) * dir() > 0) {
            F.circle(x, y, 4, '#b4bba5');
            return;
          }
          if (dy > 90) pic(icons[before], x, y - 27, 30);
          let yy = dy > 90 ? y + 18 : y;
          const delta = changes?.[i].steps[k];
          const picked = i === who && k === col;
          if (delta || picked) box(x - w * 0.43, yy - 22, w * 0.86, 44,
            delta > 0 ? '#d2efc2' : delta < 0 ? '#ffe0ce' : '#fff9eb',
            picked ? ink : delta > 0 ? green : rust, 11, picked ? 3 : 1);
          if (delta) text(sign(delta), x, yy, 30, delta > 0 ? green : rust);
          else text(price ? '+' + price : '·', x, yy, price ? 30 : 41, price ? rust : '#9a896f');
        });
      });
      let { id, before, need, price, wants } = rows[who].steps[col];
      let y = 636;
      box(52, y - 52, 496, 104, '#fffaf0', line, 23);
      if (walking || stopped) {
        const start = dir() > 0 ? 60 : 540;
        const end = 60 + ((col + (dir() > 0 ? 1 : 0)) * 480) / n;
        F.stroke(
          [
            [start, 577],
            [end, 577],
          ],
          green,
          5,
        );
        text(dir() > 0 ? '→' : '←', dir() > 0 ? 27 : 573, 638, 29, green);
      }
      pic(shops[id], 118, y, 89);
      pic(icons[before], 231, y, 55);
      text(price ? '→' : '≠', 293, y, 39, price ? green : rust);
      pic(icons[price ? need : wants], 360, y, 55);
      pic('coin', 445, y, 40);
      text('+' + price, 496, y, 29, price ? green : rust);
      F.mark(pointAt(cursor), w * 0.87, cursor < n ? 144 : Math.min(95, dy * 0.78));
    }
    function ui() {
      let { total, rows, delta } = bill();
      if (plan) {
        stats(['plan', total], ['goal', l.target], ['swaps', history.length + ' + ' + plan.length]);
        say(!plan.length ? 'tryTwo' : 'compare', total >= l.target ? 'good' : '', { delta: sign(delta) });
        tools(
          ['undo', () => { plan.pop(); sel = -1; last = []; }, '', !plan.length],
          ['cancel', () => setPlan(false)],
          ['adopt', adopt, 'prime', !plan.length],
        );
        return;
      }
      stats(['cash', total], ['goal', l.target], ['swaps', history.length + ' / ' + min]);
      say(
        inspected
          ? rows[who].steps[col].price
            ? 'sold'
            : 'miss'
          : ended()
            ? 'won'
            : sel >= 0
              ? 'delta'
              : hint.length
                ? 'more'
                : history.length
                  ? 'inspect'
                  : 'intro',
      );
      tools(
        [
          'undo',
          () => {
            walking = stopped = false;
            order = history.pop();
            sel = -1;
            review();
            hint = [];
            inspected = false;
          },
          '',
          !history.length,
        ],
        [walking ? 'pause' : stopped ? 'resume' : 'walk', walk, walking ? 'prime' : ''],
        !ended() && ['plan', () => setPlan(true)],
        !ended() && ['hint', recommend],
      );
    }
    return {
      ui,
      keys: [['← ↑ ↓ → · 1–' + n, 'chooseKey'], ['Enter', 'confirmKey'], ['W', 'walk', 'pause'], ['P', 'plan', 'adopt']],
      key(code, { confirm, digit }) {
        if (code === 'KeyP') return F.activate('plan', 'adopt');
        if (code === 'KeyW') return F.activate('walk', 'pause', 'resume');
        if (F.direction(code)) cursor = F.choose(code, cursor, n, l.guests.length + 1);
        else if (digit && digit <= n) cursor = digit - 1;
        else if (confirm) up(pointAt(cursor));
        else if (code === 'Escape') {
          if (sel < 0 && plan) setPlan(false);
          sel = -1;
          hint = [];
          inspected = false;
          walking = stopped = false;
        } else return false;
        return true;
      },
      inProgress: () => !!plan || history.length || inspected || sel >= 0,
      save: () => ({ order, history, plan, who, col, inspected, sel, stopped: walking || stopped, stepTime }),
      up,
      draw: paint,
      moving: () => flash < 1 || walking,
      tick,
      pause,
      result: () =>
        t('cash') +
        ' ' +
        bill().total +
        ' · ' +
        t('swaps') +
        ' ' +
        history.length +
        ' · ' +
        t('lowest') +
        ' ' +
        min,
    };
  },
);
