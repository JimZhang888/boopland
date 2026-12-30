Folio(
  {
    art: 'hero king knife sword shield star potion', icon: 'king', h: 684, max: true,
    accepts(data, level, { list, point, index }) {
      const hand = (s) => point(s?.hp) && list(s.deck, (k) => index(k, 5)) &&
        Number.isInteger(s.round) && Array.isArray(s.boost) && s.pattern === level[2] && s.seal === level[4] &&
        (!s.last || (point(s.last.cards) && point(s.last.delta) && point(s.last.hits)));
      return list(data.stack, hand) && data.stack.length > 0 && index((data.sel ?? -1) + 1, 4);
    },
  },
  (F, l, index, data) => {
    const {
      c,
      t,
      ink,
      green,
      rust,
      line,
      box,
      stroke,
      pic,
      shadow,
      text,
      local,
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

    let stack = data?.stack || [R.start(l)],
      sel = data?.sel ?? -1,
      hint = null,
      phase = 1;
    let get = () => stack.at(-1),
      ids = ['knife', 'sword', 'shield', 'star', 'potion'],
      names = ['−3', '−5', '↩ 2', '×2', '+3'],
      colors = ['#dce9ed', '#fbe2cb', '#d6e9e2', '#fff0c2', '#f5dbdc'];
    function play() {
      if (ended() || sel < 0) return;
      let v = R.play(get(), sel);
      stack.push(v);
      sel = -1;
      hint = null;
      phase = reduce.matches ? 1 : 0;
      v.last.hits.forEach((n, i) => {
        if (n) burst(i ? 526 : 74, 85, rust);
      });
      let r = R.outcome(v);
      if (r) finish(r > 0, v.hp[0], null, null, r < 0 ? (!v.hp[0] ? 'stuck' : !v.hp[1] ? 'broken' : 'miss') : null);
    }
    function up([x, y]) {
      if (ended() || y < 207 || y > 478) return;
      let i = clamp(Math.floor(x / 200), 0, 2);
      if (i === sel) play();
      else sel = i;
    }
    function drawBoard() {
      let s = get(),
        v = sel < 0 ? null : R.play(s, sel),
        p = sel < 0 ? null : R.preview(s, sel);
      for (let k = 0; k < 2; k++) {
        let x = k ? 519 : 81,
          col = k ? '#955b73' : green,
          m = k ? 365 : 235;
        shadow(x, 133, 56, 13);
        pic(k ? 'king' : 'hero', x, 79 + Math.sin(phase * Math.PI) * 13, 151, 137, 0, !!k);
        text('♥ ' + s.hp[k] + (v ? ' → ' + v.hp[k] : ''), m, 58, 32, col, 139);
        box(m - 61, 89, 122, 16, '#ebd8c8', null);
        if (s.hp[k]) box(m - 61, 89, (s.hp[k] * 122) / 12, 16, col, null);
        if ((v || s).boost[k]) {
          pic('star', m - 23, 133, 42);
          text('×2', m + 23, 134, 25, col);
        }
      }
      let r = s.pattern[s.round % s.pattern.length] === '1';
      if (s.switchSide && sel >= 0 && s.deck[sel] < 2) r = !r;
      text(
        ended() ? t('result') : (r ? '→ ' : '← ') + t(r ? 'rightSide' : 'leftSide') + (r ? ' →' : ' ←'),
        222,
        180,
        29,
        '#895272',
        368,
      );
      if (!ended())
        text(
          Array.from({ length: (s.deck.length - 3) / 2 }, (_, i) =>
            s.pattern[(i + s.round + 1) % s.pattern.length] === '1' ? '→' : '←',
          ).join(' '),
          487,
          181,
          23,
          green,
          174,
        );
      for (let i = 0; i < 3; i++) {
        let card = s.deck[i],
          x = 100 + i * 200;
        if (card === undefined) continue;
        let me = sel === i,
          foe = p?.j === i,
          color = me ? green : foe ? '#9a536a' : line;
        local(x, 350 - (me ? 12 : 0), 0, () => {
          box(-88, -126, 178, 254, '#d8c7ac', null, 20);
          box(-90, -132, 180, 254, colors[card], color, 19, me || foe ? 5 : 2);
          box(-81, -123, 162, 236, null, '#a885573f', 16, 2, [5, 6]);
          if (!p && s.switchSide) {
            const right = card < 2 ? !r : r;
            text(right ? '→' : '←', 0, -97, 35, card < 2 ? rust : '#895272');
          }
          if (p) {
            if (p.left === i) text(t('carry'), 0, -91, 25, ink, 146);
            else pic(me ? 'hero' : 'king', 0, -96, 54);
          }
          pic(ids[card], 0, -7, 134, 119);
          text(names[card], 0, 81, 39, card === 4 ? green : ink);
          if (hint === i) box(-95, -137, 190, 264, null, '#eaa73d', 20, 6);
        });
      }
      if (s.seal != null) {
        const match = v && v.deck[0] === s.seal;
        box(12, 494, 100, 84, colors[s.seal], '#d59922', 14, 6);
        pic(ids[s.seal], 62, 535, 78, 69);
        if (v) text(match ? '✓' : '×', 93, 555, 31, match ? green : rust);
      } else text(t('deck'), 60, 534, 23, ink, 110);
      s.deck.slice(3).forEach((v, j) => {
        let w = Math.min(70, 460 / (s.deck.length - 3)),
          x = 125 + w * (0.5 + j);
        box(x - w * 0.44, 501, w * 0.88, 68, colors[v], line, 10);
        pic(ids[v], x, 534, w * 0.78, 53);
      });
      if (v || s.last) {
        const ledger = (v || s).last;
        for (let i = 0; i < 2; i++) {
          let x = 146 + 308 * i;
          pic(i ? 'king' : 'hero', x - 78, 632, 63);
          pic(ids[ledger.cards[i]], x - 3, 632, 62);
          let d = ledger.delta[i];
          const heal = ledger.delta[i] + ledger.hits[i];
          const label = heal && ledger.hits[i] ? '+' + heal + ' −' + ledger.hits[i] : (d > 0 ? '+' : '') + d;
          text(label, x + 75, 632, 31, d < 0 ? rust : green, 94);
        }
        text('×', 300, 630, 35);
      } else {
        [2, 3, 4].forEach((id, j) => {
          const x = 108 + j * 192;
          box(x - 84, 593, 168, 73, colors[id], line, 17);
          pic(ids[id], x - 40, 629, 56);
          text(names[id], x + 31, 630, 31, ink);
        });
      }
    }
    function ui() {
      let s = get();
      stats(
        ['round', Math.min(s.round + 1, (l[1].length - 1) / 2) + ' / ' + (l[1].length - 1) / 2],
        ['best', best() ? '♥ ' + best().value : '–'],
      );
      const preview = s.seal != null && sel >= 0 ? R.play(s, sel) : null;
      const wrong = preview && preview.hp[0] && !preview.hp[1] && preview.deck[0] !== s.seal;
      say(
        ended()
          ? R.outcome(s) > 0
            ? 'won'
            : s.hp[0]
              ? s.hp[1] ? 'miss' : 'broken'
              : 'stuck'
          : hint === -1
            ? 'stuck'
            : s.seal != null && hint == null
              ? wrong ? 'broken' : 'seal'
            : sel >= 0
              ? s.switchSide && s.deck[sel] < 2
                ? 'flipped'
                : 'confirm'
              : hint != null
                ? 'more'
                : s.switchSide
                  ? 'reverse'
                  : 'intro',
        hint === -1 || wrong ? 'warn' : '',
      );
      tools(
        [
          'undo',
          () => {
            stack.pop();
            sel = -1;
            hint = null;
            review();
            phase = 1;
          },
          '',
          stack.length === 1,
        ],
        !ended() && [
          'hint',
          () => {
            hint = R.paths(s)[0]?.[0] ?? -1;
            sel = -1;
          },
        ],
        !ended() && ['take', play, 'prime', sel < 0],
      );
    }
    return {
      keys: [['← → · 1–3', 'chooseKey'], ['Enter', 'take']],
      key(code, { confirm, digit }) {
        if (ended()) return;
        if (digit && digit <= 3) sel = digit - 1;
        else if (code === 'ArrowLeft' || code === 'ArrowRight')
          sel = sel < 0 ? (code === 'ArrowLeft' ? 2 : 0) : F.choose(code, sel, 3, 1);
        else if (confirm) {
          if (sel >= 0) play();
          else sel = hint >= 0 && hint != null ? hint : 0;
        } else if (code === 'Escape') sel = -1;
        else return false;
        return true;
      },
      inProgress: () => stack.length > 1 || sel >= 0,
      save: () => ({ stack, sel }),
      draw: drawBoard,
      up,
      ui,
      moving: () => phase < 1,
      tick: (d) => (phase = Math.min(1, phase + 4 * d)),
      result: () => get().hp.join('  ♥  '),
    };
  },
);
