Folio({ art: 'crab owl bunny star', icon: 'bunny', h: 694 }, (F, l, index, data) => {
  const {
    t,
    green,
    paper,
    line,
    box,
    circle,
    stroke,
    pic,
    shadow,
    text,
    dist,
    mix,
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

  let { stack, hints } = data || { stack: [l], hints: 0 },
    back = null,
    tip = null,
    hold = null,
    phase = 1;
  const animals = ['crab', 'owl', 'bunny'],
    s = () => stack.at(-1),
    cells = (i) => [68 + (i % 5) * 116, 68 + Math.floor(i / 5) * 116],
    at = (p) => R.moves(s()).find((i) => dist(p, cells(i)) < 57);
  function previousFork() {
    for (let i = stack.length - 2; i >= 0; i--) if (R.moves(stack[i]).length > 1) return i;
    return -1;
  }
  function rewind() {
    let i = previousFork();
    if (i < 0) return;
    back = stack[i + 1].pos;
    stack.length = i + 1;
    tip = hold = null;
    phase = 1;
    review();
  }
  function up(p) {
    let k = at(p);
    if (hold != null && hold === k && !ended()) {
      back = null;
      stack.push(R.eat(s(), k));
      tip = null;
      phase = reduce.matches ? 1 : 0;
      burst(...cells(k));
      if (!Object.keys(s().board).length) finish(true, hints);
    }
    hold = null;
  }
  function hint() {
    if (tip !== null) return;
    tip = R.solve(s())?.[0] ?? -1;
    if (tip >= 0) hints++;
  }
  function paint() {
    let { pos, board, type } = s(),
      choices = R.moves(s()),
      future = hold != null ? R.moves(R.eat(s(), hold)) : [];
    for (let j = 0; j < 25; j++) {
      let [x, y] = cells(j),
        go = choices.includes(j),
        next = future.includes(j);
      box(
        x - 54,
        y - 54,
        108,
        108,
        j === pos ? '#ffde97' : go ? '#d9edc8' : next ? '#d4e8f4' : '#f6edda',
        go ? green : next ? '#5695af' : line,
        18,
        go || next ? 4 : 1.6,
      );
    }
    if (hold != null) for (let a of future) stroke([cells(hold), cells(a)], '#558fa4', 5, [7, 10]);
    for (let j = 0; j < 25; j++) {
      let [x, y] = cells(j);
      if (j in board) {
        shadow(x, y + 34, 37, 10);
        pic(animals[board[j]], x, y, hold === j ? 99 : 86);
      }
      if (j === l.goal && j in board) {
        stroke(
          [
            [x - 35, y - 12],
            [x - 35, y - 48],
          ],
          '#804b32',
          4,
        );
        F.poly(
          [
            [x - 35, y - 47],
            [x - 3, y - 38],
            [x - 35, y - 26],
          ],
          '#d4563e',
          paper,
          1.8,
        );
      }
      if (j === back) circle(x, y, 50, null, '#c78048', 4, [9, 7]);
      if (j === tip) circle(x, y, 51, null, '#de9324', 6);
      if (future.includes(j)) circle(x + 39, y - 39, 10, '#397692', paper);
    }
    let dest = cells(pos),
      from = phase === 1 ? dest : cells(stack.at(-2).pos),
      X = mix(from[0], dest[0], phase),
      Y = mix(from[1], dest[1], phase) - 40 * Math.sin(phase * Math.PI);
    shadow(X, Y + 38, 42, 11);
    pic(animals[phase < 0.6 ? stack.at(-2).type : type], X, Y, 90);
    pic('star', X - 38, Y - 36, 39);
    animals.forEach((k, i) => {
      let x = i * 194 + 106;
      box(x - 92, 602, 184, 79, type === i ? '#ffe5ac' : paper, type === i ? '#b38245' : line);
      pic(k, x - 55, 642, 54);
      text(['✚', '×', '+2'][i], x + 29, 642, 38, green);
    });
  }
  function ui() {
    let n = Object.keys(s().board).length;
    stats(['left', n], ['hint', hints], ['best', best()?.value ?? '–']);
    let bad = n && (!R.moves(s()).length || tip === -1);
    say(
      !n
        ? 'won'
        : bad
          ? 'stuck'
          : back != null && tip == null
            ? 'again'
            : tip == null && l.goal != null
              ? 'flag'
              : tip != null
                ? 'reason'
                : stack.length === 1
                  ? 'intro'
                  : hold != null
                    ? 'peek'
                    : animals[s().type],
      bad ? 'warn' : '',
      { n: tip >= 0 && tip !== null ? R.moves(R.eat(s(), tip)).length : 0 },
    );
    tools(
      [
        'undo',
        () => {
          back = null;
          stack.pop();
          phase = 1;
          review();
          tip = hold = null;
        },
        '',
        stack.length < 2,
      ],
      !ended() && ['fork', rewind, bad ? 'prime' : '', previousFork() < 0],
      !ended() && ['hint', hint],
    );
  }
  return {
    save: () => ({ stack, hints }),
    down: (p) => {
      if (ended()) return;
      hold = at(p);
      if (hold != null) {
        let q = R.eat(s(), hold);
        say(Object.keys(q.board).length && !R.moves(q).length ? 'dead' : 'peek');
      }
    },
    cancel: () => (hold = null),
    up,
    ui,
    draw: paint,
    moving: () => phase < 1,
    tick: (dt) => (phase = Math.min(1, phase + dt * 4)),
    result: () => t('hint') + ' × ' + hints,
  };
});
