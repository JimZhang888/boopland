const Rules = (() => {
  const levels = [
    {
      origin: [44, 260],
      bells: [
        [320, 185],
        [349, 302],
      ],
      left: 3,
      speed: 200,
      hearts: 2,
    },
    {
      origin: [44, 260],
      bells: [
        [320, 185],
        [429, 231],
        [291, 352],
      ],
      left: 3,
      speed: 208,
      hearts: 2,
    },
    {
      origin: [556, 174],
      bells: [
        [418, 267],
        [267, 369],
        [317, 234],
      ],
      left: 3,
      speed: 216,
      hearts: 2,
    },
    {
      origin: [314, 456],
      bells: [
        [351, 234],
        [271, 152],
        [149, 269],
      ],
      left: 3,
      speed: 224,
      hearts: 2,
    },
    {
      origin: [44, 330],
      bells: [
        [213, 248],
        [397, 159],
        [440, 284],
      ],
      left: 2,
      speed: 232,
      hearts: 2,
    },
    {
      origin: [369, 44],
      bells: [
        [393, 266],
        [302, 234],
        [153, 172],
        [95, 311],
      ],
      left: 3,
      speed: 240,
      hearts: 2,
    },
    {
      origin: [556, 125],
      bells: [
        [387, 140],
        [203, 156],
        [266, 325],
        [233, 236],
      ],
      left: 3,
      speed: 248,
      hearts: 2,
    },
    {
      origin: [137, 456],
      bells: [
        [363, 399],
        [409, 249],
        [249, 139],
        [351, 79],
      ],
      left: 3,
      speed: 256,
      hearts: 2,
    },
    {
      origin: [44, 329],
      bells: [
        [213, 351],
        [397, 375],
        [280, 239],
        [213, 159],
        [397, 216],
      ],
      left: 3,
      speed: 264,
      hearts: 2,
    },
    {
      origin: [143, 44],
      bells: [
        [164, 180],
        [186, 328],
        [321, 323],
        [447, 179],
        [280, 243],
      ],
      left: 3,
      speed: 272,
      hearts: 2,
    },
    {
      origin: [556, 397],
      bells: [
        [280, 271],
        [196, 124],
        [362, 81],
        [352, 177],
        [187, 321],
      ],
      left: 3,
      speed: 280,
      hearts: 2,
    },
    {
      origin: [299, 456],
      bells: [
        [371, 320],
        [449, 172],
        [493, 266],
        [241, 373],
        [173, 217],
        [314, 124],
      ],
      left: 4,
      speed: 288,
      hearts: 2,
    },
    {
      origin: [44, 157],
      bells: [
        [184, 256],
        [336, 363],
        [469, 320],
        [470, 172],
        [241, 155],
        [320, 222],
      ],
      left: 4,
      speed: 296,
      hearts: 2,
    },
    {
      origin: [392, 44],
      bells: [
        [229, 266],
        [123, 320],
        [159, 172],
        [298, 180],
        [416, 328],
        [481, 234],
      ],
      left: 4,
      speed: 304,
      hearts: 2,
    },
    {
      origin: [556, 301],
      bells: [
        [280, 277],
        [278, 364],
        [373, 320],
        [259, 172],
        [158, 180],
        [155, 328],
      ],
      left: 4,
      speed: 312,
      hearts: 2,
    },
    {
      origin: [158, 456],
      bells: [
        [289, 385],
        [433, 307],
        [280, 295],
        [320, 185],
        [387, 107],
        [203, 169],
      ],
      left: 4,
      speed: 320,
      hearts: 2,
    },
  ];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  function aim(origin, p) {
    let target = p.map((x, i) => clamp(x, 76, i ? 424 : 524)),
      distance = dist(target, origin);
    let dir = target.map((x, i) => (x - origin[i]) / (distance || 1));
    let limit = Math.min(
      ...dir.map((v, i) => (!v ? Infinity : ((v < 0 ? 44 : i ? 456 : 556) - origin[i]) / v)),
    );
    function at(t) {
      return origin.map((x, i) => x + t * dir[i]);
    }
    let end = distance ? at(limit) : origin;
    function contact(b) {
      let [x, y] = b.map((v, i) => v - origin[i]),
        a = x * dir[0] + y * dir[1],
        perp = x * dir[1] - y * dir[0];
      if (Math.abs(perp) > 37) return Infinity;
      let h = Math.sqrt(37 ** 2 - perp ** 2);
      return a + h < 0 ? Infinity : Math.max(0, a - h);
    }
    let land = [1, -1].map((d) =>
      [target[0] - d * dir[1] * 86, target[1] + d * dir[0] * 86].map((v, i) => clamp(v, 42, i ? 458 : 558)),
    );
    let offset = ([x, y]) => Math.abs((x - target[0]) * dir[1] - (y - target[1]) * dir[0]);
    return {
      distance,
      target,
      end,
      dir,
      limit,
      at,
      contact,
      jump: land.sort((a, b) => offset(b) - offset(a))[0],
    };
  }
  const phase = (distance, traveled) =>
    distance - traveled > 134 ? 'wait' : distance - traveled > 43 ? 'now' : 'late';
  // Map distance into a time coordinate with a gentler pace inside the green
  // band. Integrate both boundaries exactly even if a frame spans either one.
  function advance(distance, travel, speed, level, dt) {
    const start = distance - 134,
      end = distance - 43,
      pace = Math.min(0.9, 0.7 + level * 0.014);
    const extra = (end - start) * (1 / pace - 1);
    const elapsed =
      travel <= start ? travel : travel <= end ? start + (travel - start) / pace : travel + extra;
    const next = elapsed + speed * dt;
    return next <= start ? next : next <= end + extra ? start + (next - start) * pace : next - extra;
  }
  const precise = (distance, traveled) => Math.abs(distance - traveled - 88) <= 18;
  function swap(s) {
    return s.alternate ? { ...s, origin: s.alternate, alternate: s.origin } : s;
  }
  function result(s, shot, dodge, jumpAt) {
    let bells = dodge ? s.bells.filter((p) => shot.contact(p) > shot.limit) : s.bells;
    const next = { origin: shot.end, bells, hearts: s.hearts - +!dodge, left: s.left - 1 };
    if (dodge && precise(shot.distance, jumpAt) && bells.length && next.left)
      next.alternate = s.origin;
    return next;
  }
  return { levels, dist, aim, phase, advance, precise, swap, result };
})();
if (typeof module !== 'undefined') module.exports = Rules;
