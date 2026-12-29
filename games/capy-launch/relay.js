/* capy-launch · the board, the flight and the relay share one set of units.
   Height is measured from the ground to the toes at the centre of a gate. */
(function (root) {
  'use strict';
  const order = 'prfcb';
  const mass = { p: .62, r: 1, f: 1.7, c: 2.7, b: 4.8 };
  const tall = { p: 65, r: 91, f: 94, c: 97, b: 112 };
  const stations = [64, 146], angle = .19, pivot = 64;
  const seatX = stations[1] * Math.cos(angle) - 11 * Math.sin(angle);
  const seatY = pivot + stations[1] * Math.sin(angle) + 11 * Math.cos(angle);
  const pad = 387, padY = 23, pole = (seatX + pad) / 2;
  function height(fly, drop, spot) {
    const push = mass[drop] * stations[spot] / stations[1];
    return Math.round(108 + 322 * push / (push + 1.55 * mass[fly]));
  }
  function arc(h, t) {
    return seatY + (padY - seatY) * t + (4 * h - 2 * (padY + seatY)) * t * (1 - t);
  }
  function inspect(fly, drop, spot, gate) {
    const h = height(fly, drop, spot);
    const top = h + tall[fly];
    const result = h < gate[0] ? 'low' : gate[1] && top > gate[1] ? 'high' : 'ok';
    const caught = result === 'ok' && !!gate[2] && gate[2] >= h - 4 && gate[2] <= top + 3;
    // A deep miss hits the near face of the post or the lip of the
    // awning. A grazing hit happens closer to the centre of the gate.
    const miss = result==='low' ? gate[0]-h : result==='high' ? top-gate[1] : 0;
    const contact = .5 - Math.min(result==='high'?.31:.235, miss/280);
    return { fly, drop, spot, h, top, result, caught, contact };
  }
  function choices(crew) {
    return [...order].filter(k => crew.includes(k));
  }
  function state(level, moves = []) {
    let { fly, crew, gates, fixed } = level;
    let count = 0, locked = false;
    const history = [];
    for (const [key, spot] of moves) {
      if (!crew.includes(key) || (locked && spot) || (fixed && !spot) || !gates[history.length]) return null;
      const jump = inspect(fly, key, spot, gates[history.length]);
      if (jump.result !== 'ok') return null;
      history.push(jump);
      count += +jump.caught;
      locked = !!(level.spring && spot);
      fly = key;
      crew = crew.replace(key, '');
    }
    return { fly, crew, history, count, locked, gate: gates[history.length] };
  }
  // Only proved, playable prefixes reach this solver. One state for each
  // remaining multiset and current passenger, regardless of the path to it.
  function advice(level, s) {
    const memo = new Map();
    function best(fly, crew, locked) {
      if (!crew) return { score: 0 };
      const id = fly + crew + (locked ? '!' : '');
      if (memo.has(id)) return memo.get(id);
      const gate = level.gates[level.gates.length - crew.length];
      let answer = null;
      for (const key of choices(crew)) {
        for (const spot of level.fixed ? [1] : locked ? [0] : [1, 0]) {
          const jump = inspect(fly, key, spot, gate);
          if (jump.result !== 'ok') continue;
          const rest = best(key, crew.replace(key, ''), level.spring && spot);
          if (!rest) continue;
          const score = rest.score + jump.caught;
          if (!answer || score > answer.score) answer = { key, spot, score };
        }
      }
      memo.set(id, answer);
      return answer;
    }
    return best(s.fly, s.crew, s.locked);
  }
  // Gate tuples are [bar, optional underside of canopy, optional mandarin].
  const courses = [
    ['c', 'rb', [[156], [312]], true],
    ['r', 'cf', [[292], [180]], true],
    ['c', 'rfb', [[153], [246], [288]], true],
    ['c', 'b', [[180, 333]]],
    ['c', 'fr', [[134, 268], [177]]],
    ['c', 'rb', [[152, 286], [251, 401]]],
    ["c", "rf", [[187],[109,0,180]]],
    ["r", "pc", [[109,267],[265,0,363]]],
    ["c", "pfb", [[132,267],[169,0,280],[296,447]]],
    ["f", "rcb", [[109,332],[333],[138,0,183]]],
    ["c", "rcb", [[198,397,263],[180],[152,287]]],
    ["p", "rfcb", [[287],[187],[177,341,242],[268,400]]],
    ["c", "prfb", [[130,284],[296],[109],[271,0,395]]],
    ["b", "prfc", [[109],[138,0,181],[296,0,360],[246,431]]],
    ["r", "pfcb", [[251,383,341],[124],[268,435,332],[202,333]]],
    ["f", "ppcb", [[231,0,296],[109,301],[130,0,219],[165,294]]],
    ["c", "rrfb", [[187,0,248],[165,307],[235,0,318],[114,274]]],
    ["p", "rfcb", [[229,0,267],[296],[136,356],[156,0,197]]],
    ["b", "prfc", [[154,300],[122,0,180],[131,267],[287,430,391]]],
    ["f", "prcb", [[109,332,180],[111,0,181],[351],[138,301]]],
    ["c", "prfbb", [[187,326],[219,365,318],[109],[124,284,181],[331]]],
    ["p", "rrfcb", [[229,0,267],[109,268],[326],[114,324],[299,0,378]]],
    ["b", "prffc", [[110,300],[109,283,236],[331],[125,320,184],[122,264]]],
    ["r", "pfccb", [[109,275],[228,0,332],[187],[239],[198,341,243]]],
    ["c", "pprfb", [[112,0,184],[219,0,277],[109,342],[180],[214,327]]],
    ["b", "rrfcc", [[128,274],[215,354,312],[109,0,186],[193,324],[251,0,297]]],
    ["p", "rffcb", [[254,0,290],[193,324,257],[257,449],[222,0,349],[117,265]]],
    ["r", "prfccb", [[109,313,181],[184,290,227],[255],[187,348],[296],[109,348,232]]],
    ["c", "prfcbb", [[109,264],[109,263,200],[294,0,360],[258],[162,356],[266,0,307]]],
    ["f", "pprrcb", [[113,260],[254,365],[295],[109,264,186],[136,331,181],[358,0,394]]],
    ["b", "prrffc", [[110,296],[109,314,180],[124,267,181],[256,395,345],[129,268],[299,424]]],
    ["r", "prfcbb", [[181,324,238],[109],[175,328,225],[331,430],[158,0,243],[214,383]]],
    ["c", "prfccb", [[262,443],[109,0,177],[186,319,225],[224,334],[253,393],[121,342,226]]],
    ["p", "prrfcbb", [[217,330],[139,311,223],[142,267],[189,311,227],[248,0,337],[162,334],[248]]],
    ["b", "prrffcb", [[169,334,248],[109],[109,0,164],[358],[109,0,191],[136,264],[159,298]]],
    ["c", "pprfcbb", [[262],[169,326,248],[235,443],[109],[109,0,180],[138,284,181],[161,260]]],
  ];
  const levels = courses.map(([fly, crew, gates, fixed = false]) => ({ fly, crew, gates, fixed }));
  // Free relays are built forwards from one valid flight sequence. Keep its
  // seed in the save rather than trusting a stored board or solution.
  function mix(seed, spring=false) {
    let n=seed;
    const pick=arr=>{
      n=(Math.imul(n,1664525)+1013904223)>>>0;
      return arr[Math.floor(n/4294967296*arr.length)];
    };
    const length=pick([5,6,7]), fly=pick(order);
    let from=fly, crew='', locked=false;
    const gates=[];
    for(let i=0;i<length;i++){
      const options=[];
      for(const key of order){
        if(key===from||crew.split(key).length>2)continue;
        for(const spot of locked?[0]:[0,1]){
          const h=height(from,key,spot);
          if(h>=137&&h+tall[from]<453)options.push({key,spot,h});
        }
      }
      // If the board must rest and the heaviest remaining partner is
      // light, build a lower bar around a valid inner jump.
      if(!options.length)for(const key of order){
        if(key!==from && crew.split(key).length<=2)
          options.push({key,spot:0,h:height(from,key,0)});
      }
      const {key,h,spot}=pick(options);
      locked=!!(spring && spot);
      const top=h+tall[from];
      let roof=top+pick([14,22,38,51]);
      if(roof>448||pick([0,1,2,3])===0)roof=0;
      const bar=Math.max(108,h-pick([13,19,27,39,55]));
      const orange=i%2?Math.round(h+tall[from]*pick([.32,.56,.72])):0;
      gates.push([bar,roof,orange]);
      crew+=key;
      from=key;
    }
    return {fly,crew,gates,fixed:false,spring};
  }
  root.Relay = { mix, order, mass, tall, stations, angle, pivot, seatX, seatY, pad, padY, pole,
    choices, height, arc, inspect, state, advice, levels };
})(typeof window !== 'undefined' ? window : globalThis);
