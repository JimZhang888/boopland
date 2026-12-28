/* One actor, a fixed shooting schedule and a decision lattice small enough
   to search exactly. Timeline and forecast share integer centiseconds. */
const StreetShow = (() => {
  'use strict';
  const jobs = ['baker', 'post', 'rail', 'florist', 'magic', 'ice'];
  const times = [
    // Back alley, street saving, time to pack, saved next leg.
    [352, 96, 68, 122],
    [300, 60, 49, 93],
    [410, 120, 85, 138],
    [336, 104, 72, 106],
    [444, 102, 87, 153],
    [324, 84, 54, 117]
  ];
  function scene(sequence, slots, carts, returns = false) {
    const roles = Array.from(sequence, Number);
    const shops = [...new Set(roles)];
    const legs = roles.slice(1).map((job, i) => {
      const from = shops.indexOf(roles[i]), to = shops.indexOf(job);
      const skip = Math.abs(from - to) - 1;
      const [walk, cut, , ready] = times[job];
      return { job, from, to, walk: walk + skip * 65, cut: cut + skip * 25, ready,
        cost: times[roles[i + 2]]?.[2] || 0, next: roles[i + 2], slot: slots[i] };
    });
    return { roles, shops, legs, carts, returns, limit: 1 << (legs.length * 2 - 1) };
  }
  // Bit pair per leg: low bit takes the street, high bit carries the next hat.
  const choice = (leg, hat = false) => 1 << (leg * 2 + Number(hat));
  function take(script, plan) {
    let cue = 0, at = 0, carts = 0, fail = null;
    const shots = script.legs.map((leg, i) => {
      const front = !!(plan & choice(i)), pack = !!(plan & choice(i, true));
      const reuse = i > 0 && !!(plan & choice(i - 1, true));
      const busy = !!(front && script.returns && i && (plan & choice(i - 1)));
      const exposed = front && (++carts > script.carts || busy);
      const depart = Math.max(at, cue);
      const run = depart + 47 + (pack ? leg.cost : 0);
      at = depart + leg.walk - (front ? leg.cut : 0) + (pack ? leg.cost : 0) - (reuse ? leg.ready : 0);
      const start = cue;
      cue += leg.slot;
      const late = at - cue;
      if (!fail && (exposed || late > 0)) {
        // A missing cart is visible as soon as Bear enters the street.
        // Freeze mid-stride, or on the cue if Bunny gets there first.
        const caught = exposed && run < cue;
        fail = { i, type: caught ? (busy ? 'busy' : 'caught') : 'late',
          stop: caught ? Math.min((run + at) / 2, cue) : cue };
      }
      return { ...leg, i, front, pack, reuse, exposed, busy, start, depart, run, at, cue, late };
    });
    return { shots, fail, carts, stop: fail ? fail.stop : cue + 95 };
  }
  function solutions(script) {
    const list = [];
    for (let i = 0; i < script.limit; i++) if (!take(script, i).fail) list.push(i);
    return list;
  }

  // Thirty authored call sheets. Slots are gaps between successive cues.
  // In scenes 3 & 4 the final cue is identical. Only the post office changes.
  const scripts = [
    scene('012', [315, 295], 1),
    scene('012', [397, 280], 0),
    scene('012', [330, 280], 1),
    scene('012', [300, 310], 1),
    scene('021', [483, 162], 1),

    scene('0312', [302, 229, 313], 2),
    scene('1023', [459, 247, 254], 1),
    scene('3210', [433, 392, 159], 1),
    scene('0231', [386, 151, 326], 2),
    scene('2013', [426, 305, 153], 1),

    scene('3412', [416, 315, 293], 1),
    scene('4014', [427, 258, 251], 2),
    scene('1043', [370, 214, 255], 3),
    scene('4301', [259, 327, 164], 3),
    scene('4042', [368, 285, 362], 2),

    scene('5234', [384, 341, 215], 2, true),
    scene('2501', [347, 330, 234], 2, true),
    scene('5154', [263, 433, 250], 2, true),
    scene('4535', [420, 253, 262], 2, true),
    scene('5213', [363, 299, 246], 2, true),

    scene('15201', [342, 289, 418, 244], 2),
    scene('24052', [539, 160, 350, 426], 2),
    scene('53143', [412, 257, 208, 287], 3),
    scene('02014', [378, 203, 379, 311], 2),
    scene('45215', [430, 342, 282, 184], 1),

    scene('30212', [362, 339, 247, 284], 2, true),
    scene('43054', [427, 211, 230, 445], 2, true),
    scene('12041', [314, 463, 262, 361], 2, true),
    scene('42152', [364, 286, 148, 500], 2, true),
    scene('01240', [347, 369, 385, 228], 2, true),
  ];
  function hint(script, plan) {
    let diff = 0, best = Infinity;
    for (const sol of solutions(script)) {
      const changes = (plan ^ sol).toString(2).replace(/0/g, '').length;
      if (changes < best) { diff = sol ^ plan; best = changes; }
    }
    if (!diff) return null;
    const bit = diff & -diff, index = Math.log2(bit);
    return { i: index >> 1, hat: !!(index & 1), on: !(bit & plan) };
  }
  return { scripts, jobs, take, hint, solutions, choice };
})();
