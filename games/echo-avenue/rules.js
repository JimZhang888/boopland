const Rules = (() => {
  const levels = [
    {
      lines: [
        [
          [560, 230],
          [40, 230],
        ],
        [
          [410, 420],
          [190, 40],
        ],
        [
          [190, 420],
          [410, 40],
        ],
      ],
      islands: [],
      target: 1398,
      via: [
        [48, 228],
        [240, 120],
        [204, 396],
      ],
    },
    {
      lines: [
        [
          [228, 420],
          [339, 40],
        ],
        [
          [40, 285],
          [560, 158],
        ],
        [
          [118, 40],
          [442, 420],
        ],
      ],
      islands: [],
      target: 1431,
      via: [
        [276, 228],
        [60, 276],
        [192, 132],
      ],
    },
    {
      lines: [
        [
          [227, 420],
          [364, 40],
        ],
        [
          [40, 282],
          [560, 194],
        ],
        [
          [115, 40],
          [425, 420],
        ],
      ],
      islands: [
        [350, 223, 33],
        [196, 315, 39],
        [244, 130, 21],
      ],
      target: 1437,
      via: [
        [240, 360],
        [348, 168],
        [120, 48],
      ],
    },
    {
      lines: [
        [
          [168, 420],
          [438, 40],
        ],
        [
          [40, 253],
          [560, 172],
        ],
        [
          [40, 82],
          [522, 420],
        ],
        [
          [279, 40],
          [317, 420],
        ],
      ],
      islands: [],
      target: 1964,
      via: [
        [180, 396],
        [132, 228],
        [192, 180],
        [300, 240],
      ],
    },
    {
      lines: [
        [
          [560, 294],
          [40, 172],
        ],
        [
          [421, 420],
          [187, 40],
        ],
        [
          [269, 420],
          [365, 40],
        ],
        [
          [40, 371],
          [560, 72],
        ],
      ],
      islands: [
        [279, 192, 24],
        [201, 161, 22],
      ],
      target: 1986,
      via: [
        [180, 216],
        [336, 180],
        [276, 384],
        [192, 300],
      ],
    },
    {
      lines: [
        [
          [40, 371],
          [560, 42],
        ],
        [
          [40, 210],
          [560, 264],
        ],
        [
          [134, 40],
          [413, 420],
        ],
        [
          [317, 40],
          [260, 420],
        ],
      ],
      islands: [
        [383, 301, 36],
        [337, 158, 22],
        [273, 255, 31],
      ],
      target: 2125,
      via: [
        [312, 120],
        [216, 192],
        [132, 216],
        [192, 156],
      ],
    },
    {
      lines: [
        [
          [560, 269],
          [40, 138],
        ],
        [
          [395, 420],
          [185, 40],
        ],
        [
          [256, 420],
          [321, 40],
        ],
        [
          [40, 391],
          [560, 93],
        ],
      ],
      islands: [[300, 230, 30]],
      target: 2001,
      via: [
        [276, 168],
        [252, 252],
        [216, 300],
        [228, 348],
      ],
    },
    {
      lines: [
        [
          [292, 420],
          [337, 40],
        ],
        [
          [101, 420],
          [488, 40],
        ],
        [
          [40, 234],
          [560, 239],
        ],
        [
          [175, 40],
          [485, 420],
        ],
      ],
      islands: [
        [290, 197, 22],
        [397, 312, 38],
      ],
      target: 1958,
      via: [
        [336, 168],
        [228, 324],
        [84, 240],
        [456, 288],
      ],
    },
    {
      lines: [
        [
          [438, 420],
          [178, 40],
        ],
        [
          [289, 420],
          [303, 40],
        ],
        [
          [40, 400],
          [508, 40],
        ],
        [
          [40, 202],
          [560, 242],
        ],
      ],
      islands: [
        [205, 323, 18],
        [343, 206, 21],
        [222, 153, 34],
      ],
      target: 1990,
      via: [
        [384, 180],
        [288, 288],
        [228, 240],
        [372, 252],
      ],
    },
    {
      lines: [
        [
          [560, 341],
          [40, 87],
        ],
        [
          [396, 420],
          [196, 40],
        ],
        [
          [246, 420],
          [328, 40],
        ],
        [
          [121, 420],
          [502, 40],
        ],
        [
          [40, 247],
          [560, 226],
        ],
      ],
      islands: [[300, 230, 30]],
      target: 2514,
      via: [
        [312, 180],
        [252, 264],
        [252, 144],
        [300, 312],
        [240, 300],
      ],
    },
    {
      lines: [
        [
          [501, 420],
          [107, 40],
        ],
        [
          [344, 420],
          [268, 40],
        ],
        [
          [200, 420],
          [379, 40],
        ],
        [
          [40, 325],
          [560, 123],
        ],
        [
          [40, 172],
          [560, 256],
        ],
      ],
      islands: [
        [406, 287, 18],
        [285, 237, 21],
      ],
      target: 2483,
      via: [
        [252, 264],
        [324, 192],
        [312, 312],
        [348, 156],
        [408, 204],
      ],
    },
    {
      lines: [
        [
          [250, 420],
          [364, 40],
        ],
        [
          [40, 371],
          [560, 64],
        ],
        [
          [40, 224],
          [560, 259],
        ],
        [
          [65, 40],
          [517, 420],
        ],
        [
          [249, 40],
          [357, 420],
        ],
      ],
      islands: [
        [239, 209, 39],
        [199, 315, 28],
        [361, 297, 28],
      ],
      target: 2648,
      via: [
        [252, 396],
        [204, 156],
        [252, 132],
        [348, 204],
        [420, 288],
      ],
    },
    {
      lines: [
        [
          [377, 420],
          [214, 40],
        ],
        [
          [249, 420],
          [381, 40],
        ],
        [
          [60, 420],
          [560, 52],
        ],
        [
          [40, 207],
          [560, 240],
        ],
        [
          [40, 72],
          [560, 368],
        ],
      ],
      islands: [[300, 230, 30]],
      target: 2611,
      via: [
        [252, 252],
        [336, 324],
        [264, 192],
        [312, 180],
        [372, 204],
      ],
    },
    {
      lines: [
        [
          [92, 420],
          [525, 40],
        ],
        [
          [40, 278],
          [560, 245],
        ],
        [
          [40, 93],
          [560, 384],
        ],
        [
          [207, 40],
          [358, 420],
        ],
        [
          [347, 40],
          [247, 420],
        ],
      ],
      islands: [
        [267, 284, 18],
        [197, 209, 35],
      ],
      target: 2531,
      via: [
        [216, 276],
        [300, 336],
        [144, 108],
        [288, 228],
        [312, 276],
      ],
    },
    {
      lines: [
        [
          [560, 279],
          [40, 183],
        ],
        [
          [537, 420],
          [135, 40],
        ],
        [
          [330, 420],
          [268, 40],
        ],
        [
          [178, 420],
          [392, 40],
        ],
        [
          [40, 397],
          [560, 63],
        ],
      ],
      islands: [
        [234, 266, 18],
        [359, 192, 21],
        [247, 152, 20],
      ],
      target: 2554,
      via: [
        [60, 192],
        [204, 168],
        [300, 228],
        [252, 312],
        [240, 360],
      ],
    },
  ];
  const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t),
    dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // Old saves use plain [x,y] waypoints and keep their 50% split.
  const split = p => p[2] === .3 || p[2] === .7 ? p[2] : .5;
  function ride([a, b], p, t) {
    const f=split(p);
    return t < f ? mix(a, p, t/f) : mix([p[0],p[1]], b, (t-f)/(1-f));
  }
  // Solve the interval of intersection of two swept discs in relative coordinates.
  function contact(a, b, r) {
    let [x, y] = a,
      u = b[0] - x,
      v = b[1] - y,
      s = u * u + v * v,
      c = x * x + y * y - r * r,
      d = x * u + y * v;
    if (c <= 0) return 0;
    if (!s || d >= 0 || d * d < s * c) return Infinity;
    let t = (-d - Math.sqrt(d * d - s * c)) / s;
    return t <= 1 ? t : Infinity;
  }
  function crash(l, via, k = -1) {
    let result = null,
      sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
    function check(p,q,r,i,j,start,end) {
      const f=contact(p,q,r);
      if(!Number.isFinite(f))return;
      const t=start+(end-start)*f;
      if(!result||t<result.t)result={i,j,t};
    }
    // Relative motion is linear only between two consecutive turns.
    const times=[...new Set([0,...via.map(split),1])].sort((a,b)=>a-b);
    for(let h=1;h<times.length;h++){
      const start=times[h-1],end=times[h];
      const from=via.map((p,i)=>ride(l.lines[i],p,start));
      const to=via.map((p,i)=>ride(l.lines[i],p,end));
      for(let i=0;i<via.length;i++){
        if(k!==-1&&k!==i)continue;
        for(let j=0;j<(k<0?i:via.length);j++){
          if(i!==j)check(sub(from[i],from[j]),sub(to[i],to[j]),36,i,j,start,end);
        }
        for(const c of l.islands)check(sub(from[i],c),sub(to[i],c),18+c[2],i,-1,start,end);
      }
      if(result)break;
    }
    return result;
  }
  const length = (l, via) =>
    Math.round(via.reduce((s, p, i) => s + l.lines[i].reduce((v, a) => v + dist(a, p), 0), 0));
  function suggest(l, via, k) {
    let best = Infinity,
      answer = null,
      test = via.slice();
    for (let x = 48; x <= 552; x += 12)
      for (let y = 48; y <= 412; y += 12) {
        test[k] = split(via[k])===.5?[x,y]:[x,y,split(via[k])];
        let d = length(l, test);
        if (d >= best || crash(l, test, k)) continue;
        best = d;
        answer = test[k];
      }
    return answer;
  }
  return { levels, mix, dist, contact, split, ride, crash, length, suggest };
})();
if (typeof module !== 'undefined') module.exports = Rules;
