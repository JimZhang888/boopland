/* The clock advances in 50 ms ticks. A tape contains only player choices.
 * Replay and fast-forward follow exactly the same path as live play. */
(function (root) {
  'use strict';
  const HZ = 20, LIFE = 110;
  const guns = [
    { range: 160, hit: 2, wait: 6 },
    { range: 152, hit: 4, wait: 17, splash: 110 },
    { range: 178, hit: 8, wait: 21, chill: 22 }
  ];
  const mice = {
    m: { hp: 6, speed: 70, cost: 1 },
    r: { hp: 4, speed: 108, cost: 1 },
    a: { hp: 12, speed: 61, cost: 2, shell: 2 },
    k: { hp: 48, speed: 54, cost: 3, shell: 1 }
  };
  // Each pair of control points defines a smooth bend on the way to the clock.
  // Paths are sampled once, then travelled by arc length.
  function route(lane, bends) {
    const points = [[42, 88 + lane * 172], ...bends, [562,260]];
    const path = [{ x: points[0][0], y: points[0][1], d: 0 }];
    for (let i = 1; i < points.length; i++) {
      const a = points[Math.max(0, i - 2)], b = points[i-1], c = points[i], e = points[Math.min(i + 1,points.length-1)];
      for (let n = 1; n <= 40; n++) {
        const u = n / 40;
        const v = j => b[j] + .5 * u * ((c[j]-a[j]) + u * ((2*a[j]-5*b[j]+4*c[j]-e[j]) + u * (3*b[j]-a[j]-3*c[j]+e[j])));
        const x = v(0), y = v(1), p = path[path.length-1];
        path.push({x, y, d:p.d + Math.hypot(x-p.x, y-p.y)});
      }
    }
    return { path, length: path[path.length-1].d };
  }
  function at(road, d) {
    const list = road.path;
    let a = 0, b = list.length - 1;
    while (b-a>1) {
      const i = (a+b) >> 1;
      if (list[i].d > d) b=i;
      else a=i;
    }
    const l = list[a], r = list[b], u = (d-l.d) / (r.d-l.d);
    return { x:l.x+(r.x-l.x)*u, y:l.y+(r.y-l.y)*u };
  }

  // Scores are layered: each string is one day's additions, spaces separate
  // waves. A band is a road, formation and optional delay in half seconds.
  // The varying road lengths allow a second tower to cover a neighbouring bend.
  const formations = {
    '2':'mm','3':'mmm','4':'mmmm','5':'mmmmm',
    f:'rrrr', g:'rrrrrr', s:'mmmmmmm', h:'mmmmmmmmm',
    b:'aa', c:'aaa', j:'amr', p:'mram', t:'rrmmrr',
    q:'k', v:'rrk', w:'kmm'
  };
  function map(lines, pads, gap, first, second, third) {
    const roads = lines.map((l,i) => route(i,l));
    const layers = [first,second,third].map(text => text.split(' ').map(wave =>
      wave.split('+').map(code => {
        const lane = 'ABC'.indexOf(code[0]), band = code[1], members = formations[band];
        const cadence = 'shtg'.includes(band) ? 9 : 'bc'.includes(band) ? 23 : 16;
        return {lane, members, cadence, offset: Number(code.slice(2) || 0) * 10};
      })
    ));
    const waves = layers[0].length;
    const days = layers.map((_,day) => {
      const events = [];
      for (let w=0; w<waves; w++) {
        for (let d=0; d<=day; d++) {
          for (const {lane,members,cadence,offset} of layers[d][w]) {
            [...members].forEach((kind,j) => events.push({lane,kind,day:d,wave:w,tick:w*gap*HZ+offset+j*cadence}));
          }
        }
      }
      return events.sort((a,b) => a.tick-b.tick);
    });
    return {roads, pads:pads.map(([x,y])=>({x,y})), waves, gap:gap*HZ, layers, days};
  }

  const levels = [
    map([[[173,88],[370,88],[478,147]], [[236,260],[407,260]], [[173,432],[370,432],[478,373]]],
      [[154,164],[366,164],[154,356],[366,356]], 6,
      'A3 A3','C3 C32','B3 B4'),
    map([[[184,63],[280,120],[432,96]],[[185,262],[301,211],[434,261]],[[224,393],[346,456],[473,400]]],
      [[142,144],[370,164],[342,292],[210,324],[450,328],[510,76]], 6.5,
      'C3 A43','A42 C4','B44 Bf'),
    map([[[182,111],[277,72],[440,111]],[[146,231],[320,307],[462,263]],[[190,460],[273,412],[455,421]]],
      [[110,168],[298,152],[418,192],[198,344],[390,364],[510,460]], 7,
      'B3 Af4 C42','A44 C4 Bf2','Cf2 B42 A45'),
    map([[[132,66],[242,160],[404,120]],[[120,284],[325,244],[480,307]],[[200,378],[315,449],[456,396]]],
      [[122,160],[258,72],[382,188],[242,324],[378,348],[510,116],[138,472]], 7.5,
      'As B43 Cs4','C42 As4 B4','Bs5 Cs Ag3'),
    map([[[182,145],[335,79],[488,146]],[[200,253],[328,313],[446,245]],[[206,414],[324,454],[463,380]]],
      [[150,60],[254,196],[394,172],[150,332],[326,384],[510,424],[510,80]], 7.5,
      'Af4 Cs2 B5','Cg B45 As4','Bs2 Ag Cf5'),
    map([[[174,94],[292,164],[440,76]],[[146,278],[283,264],[419,308]],[[148,410],[287,367],[420,454]]],
      [[166,176],[290,80],[394,192],[146,344],[314,472],[414,372]], 8,
      'Cb A44 Bb3','As3 Bb2 Cs','Bf5 Cs Ab4'),
    map([[[183,158],[327,74],[458,137]],[[174,317],[336,215],[480,255]],[[153,456],[319,358],[459,414]]],
      [[166,68],[310,156],[462,60],[146,384],[326,292],[434,324],[334,448]], 8,
      'Bj3 Cb6 As','Cs Ag3 Bj5','Ab6 Bs Ct4'),
    map([[[160,95],[278,78],[421,189]],[[120,237],[242,301],[402,296]],[[206,426],[346,378],[493,443]]],
      [[142,168],[266,184],[414,84],[194,356],[366,236],[462,356],[318,464]], 8,
      'Ah Cj3 B45 A4','B43 As Cg3 C3','Cb4 Bt5 Aj Aq3'),
    map([[[180,145],[277,69],[444,110]],[[164,282],[331,203],[460,257]],[[134,395],[315,432],[473,370]]],
      [[154,64],[170,208],[354,140],[194,340],[314,320],[434,316],[510,80]], 7,
      'Bg Ac2 Cs5 Bp','Cj6 Bt Aj3 Ch4','As3 Cs6 Bb Af4'),
    map([[[128,64],[274,159],[413,75]],[[208,272],[332,242],[477,299]],[[160,453],[292,353],[407,450]]],
      [[130,156],[262,68],[394,168],[182,344],[298,460],[390,340],[510,76]], 8,
      'Cc Ap5 B4 Ah3','As3 Bb Cf4 Cj6','Bg6 Ch3 Bq3 Bb'),
    map([[[154,148],[320,90],[478,140]],[[112,253],[262,312],[403,242]],[[173,421],[374,424],[453,345]]],
      [[198,60],[262,200],[394,172],[138,348],[330,360],[510,380],[446,472]], 7.5,
      'Aj4 Cg Ah5 C4','Bh Ab6 Cp3 B44','Cc3 Bj3 Bg Cq2'),
    map([[[146,68],[293,145],[439,86]],[[181,278],[298,255],[453,300]],[[158,455],[290,384],[443,430]]],
      [[146,160],[282,60],[394,184],[178,356],[306,468],[418,364],[510,60]], 8,
      'Ac4 Ch Bj6 B4','Bp Ag5 Cc3 As3','Ch6 Bb3 As Bv')
  ];
  function types(index) { return index < 3 ? 1 : index < 5 ? 2 : 3; }
  function start(index,day,tapes) {
    const map=levels[index], events=map.days[day];
    const orders = tapes.slice(0,day+1).flatMap((row,d) =>
      (row || []).map(([tick,pad,type])=>({ tick,pad,type,day:d }))
    ).sort((a,b)=>a.tick-b.tick);
    return {index,day,map,events,orders,cursor:0,next:0,tick:0,hp:3,kills:0,used:0,
      enemies:[],towers:[],fx:[],result:'',lastLeak:null};
  }
  const wave = s => Math.min(s.map.waves-1,Math.floor(s.tick/s.map.gap));
  const keys = s => 1+wave(s)-s.used;
  const dist = (a,b) => (a.x-b.x)**2+(a.y-b.y)**2;
  function allowed(s,pad,type) {
    return !s.result && keys(s)>0 && !!s.map.pads[pad] && type>=0 && type<types(s.index) &&
      !s.towers.some(t=>t.day===s.day && t.pad===pad && t.end>s.tick);
  }
  function place(s,order) {
    const {pad,type,day} = order;
    if (day===s.day) s.used++;
    s.towers.push({...order,...s.map.pads[pad],end:s.tick+LIFE,ready:s.tick,angle:Math.PI});
    s.fx.push({kind:'place',...s.map.pads[pad],echo:day<s.day,born:s.tick,life:10});
  }
  // All orders for tick n are committed before the first shot of tick n.
  // Live input is appended after echoes, exactly like a sorted merged tape.
  function stage(s) {
    while (s.next<s.orders.length && s.orders[s.next].tick===s.tick) place(s,s.orders[s.next++]);
    while (s.cursor<s.events.length && s.events[s.cursor].tick===s.tick) {
      const ev=s.events[s.cursor++], spec=mice[ev.kind], road=s.map.roads[ev.lane];
      s.enemies.push({...ev,...at(road,0),d:0,hp:spec.hp,slow:0,left:road.length});
    }
    return s;
  }
  function cast(s,pad,type) {
    if (!allowed(s,pad,type)) return false;
    const order = [s.tick,pad,type];
    place(s,{tick:s.tick,pad,type,day:s.day});
    return order;
  }
  function fire(s,t) {
    if (t.ready>s.tick) return;
    const g=guns[t.type];
    let target;
    // Preserve each recording's original front. Spare shots cover other roads.
    const priority = v => v.left - (v.day===t.day ? 800 : 0);
    for (const e of s.enemies) {
      if (e.hp<=0 || dist(e,t)>g.range*g.range) continue;
      if (!target || priority(e) < priority(target)) target=e;
    }
    if (!target) return;
    t.angle=Math.atan2(target.y-t.y,target.x-t.x);
    t.ready=s.tick+g.wait;
    s.fx.push({kind:'shot',x:t.x,y:t.y,tx:target.x,ty:target.y,type:t.type,echo:t.day<s.day,born:s.tick,life:5});
    for (const e of s.enemies) {
      if (e!==target && (!g.splash || dist(e,target)>g.splash**2)) continue;
      if (e.hp<=0) continue;
      e.hp-=Math.max(1,g.hit-(mice[e.kind].shell || 0));
      if (g.chill) e.slow=s.tick+g.chill;
      e.hit=s.tick;
      if (e.hp<=0) {
        s.kills++;
        s.fx.push({kind:'pop',x:e.x,y:e.y,born:s.tick,life:10});
      }
    }
  }
  function step(s) {
    if (s.result) return s;
    for (const t of s.towers) fire(s,t);
    s.enemies=s.enemies.filter(e=>{
      if (e.hp<=0) return false;
      const road=s.map.roads[e.lane], spec=mice[e.kind];
      e.d+=spec.speed*(e.slow>s.tick ? .53 : 1)/HZ;
      e.left=road.length-e.d;
      if (e.left<=0) {
        s.hp=Math.max(0,s.hp-spec.cost);
        s.lastLeak=e;
        s.fx.push({kind:'leak',x:562,y:260,born:s.tick,life:14});
        return false;
      }
      Object.assign(e,at(road,e.d));
      return true;
    });
    s.tick++;
    s.towers=s.towers.filter(t=>s.tick<t.end);
    s.fx=s.fx.filter(f=>s.tick-f.born<f.life);
    if (!s.hp) s.result='lost';
    else if (!s.enemies.length && s.cursor===s.events.length) s.result='won';
    else stage(s);
    return s;
  }
  function replay(index,day,tapes,until=Infinity) {
    const s=stage(start(index,day,tapes));
    while (!s.result && s.tick<until) step(s);
    return s;
  }
  // Try one relocation. All other recordings, timings and types stay fixed.
  function relocate(index,tapes,day,entry,pad) {
    const row=tapes[day], order=row?.[entry];
    if (!order || !Number.isInteger(pad) || !levels[index]?.pads[pad]) return null;
    const [tick,old,type]=order;
    if (old===pad || row.some(([at,p],j)=>j!==entry && p===pad && Math.abs(at-tick)<LIFE)) return null;
    const revised=tapes.slice();
    revised[day]=row.map((item,j)=>j===entry?[tick,pad,type]:item.slice());
    const days=revised.map((record,d)=>record && d>=day ? replay(index,d,revised) : null);
    if (days[day].tick<=tick) return null;
    const safe=days[day].result==='won' && days.every((v,d)=>
      !v || v.result==='won' || replay(index,d,tapes).result!=='won');
    return {revised,days,safe};
  }
  const api={relocate,HZ,LIFE,guns,mice,levels,types,at,keys,wave,allowed,cast,step,replay,dist};
  if (typeof module!=='undefined') module.exports=api;
  else root.Yesterday=api;
})(globalThis);
