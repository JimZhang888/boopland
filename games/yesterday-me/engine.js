(function (root) {
  'use strict';
  const FPS = 60, LIMIT = 30 * FPS, W = 960, H = 540;
  const INPUT = { LEFT: 1, RIGHT: 2, JUMP: 4, ACT: 8, WAIT: 16 };
  const rect = (x, y, w, h) => ({ x, y, w, h });
  const ground = () => [rect(0, 430, W, 110)];
  const plate = (id, x, y = 430, boxOnly = false) => ({ id, x, y, w: 64, boxOnly });
  const gate = (x, y, h, requires) => ({ ...rect(x, y, 22, h), requires });
  const basin = () => [rect(0, 400, 330, 140), rect(330, 470, 270, 70), rect(600, 340, 360, 200)];
  const bridge = requires => ({ ...rect(338, 234, 242, 18), top: 234, catchY: 410, requires });
  const LEVELS = [
    { spawn: [90, 388], terrain: ground(), plates: [plate('A', 220)], gates: [gate(680, 90, 340, ['A'])], boxes: [], bridges: [], goal: rect(868, 364, 42, 66), ideal: 1 },
    { spawn: [90, 388], terrain: ground(), plates: [plate('A', 220), plate('B', 452)], gates: [gate(730, 90, 340, ['A', 'B'])], boxes: [], bridges: [], goal: rect(868, 364, 42, 66), ideal: 2 },
    { spawn: [90, 388], terrain: ground(), plates: [plate('A', 210), plate('B', 590, 430, true), plate('C', 460)], gates: [gate(320, 90, 340, ['A']), gate(760, 90, 340, ['A', 'B', 'C'])], boxes: [rect(398, 398, 32, 32)], bridges: [], goal: rect(868, 364, 42, 66), ideal: 2 },
    { spawn: [90, 358], terrain: basin(), plates: [plate('A', 427, 470)], gates: [], boxes: [], bridges: [bridge(['A'])], goal: rect(868, 274, 42, 66), ideal: 1 },
    { spawn: [90, 358], terrain: basin(), plates: [plate('A', 362, 470), plate('B', 492, 470)], gates: [], boxes: [], bridges: [bridge(['A', 'B'])], goal: rect(868, 274, 42, 66), ideal: 2 },
    { spawn: [90, 358], terrain: basin(), plates: [plate('A', 200, 400), plate('B', 427, 470), plate('C', 714, 340, true)], gates: [gate(306, 100, 300, ['A']), gate(820, 90, 250, ['C'])], boxes: [rect(140, 368, 32, 32)], bridges: [bridge(['B'])], goal: rect(885, 274, 42, 66), ideal: 2 }
  ];
  // A clock sends a delayed pulse on contact. A sandglass needs continuous pressure.
  const pulse = (id, x, delay, span, y = 430) => ({ ...plate(id,x,y), delay: Math.round(delay*FPS), span: Math.round(span*FPS) });
  const charge = (id, x, delay, y = 430, box = false) => ({ ...plate(id,x,y,box), charge: Math.round(delay*FPS) });
  const duet = p => ({ ...p, duet:true, w:84 });
  const door = (x, ids, y = 430) => gate(x,100,y-100,[...ids]);
  const gap = (x,w) => [rect(0,430,x,110),rect(x+w,430,W-x-w,110)];
  const crate = (x,y=430) => rect(x,y-32,32,32);
  function page(plates,gates,ideal,options={}) {
    const valley = !!options.bridges;
    return { spawn:[90,valley?358:388], terrain:valley?basin():ground(), plates, gates, boxes:[], bridges:[],
      goal:rect(valley?890:868,valley?274:364,42,66), ideal, ...options };
  }
  LEVELS.push(
    // II · Delay, sustained charge, overlapping windows and a return trip.
    page([pulse('A',210,1.8,1.8)], [door(520,'A')],0),
    page([charge('A',200,1.4)], [door(675,'A')],1,
      {terrain:[rect(0,430,360,110),rect(360,365,175,175),rect(535,430,425,110)]}),
    page([pulse('A',190,2.6,1.6),pulse('B',515,.9,1.6)], [door(745,'AB')],0),
    page([pulse('A',580,3,2.7),pulse('B',140,1.1,4.5)], [door(770,'AB')],1,{spawn:[368,388]}),
    page([charge('A',230,1.5,430,true),pulse('B',560,1,1.5)], [door(400,'A'),door(760,'AB')],0,{boxes:[crate(145)]}),
    page([charge('A',150,1),pulse('B',510,1.5,1.5)], [door(270,'A'),door(770,'B')],1,{terrain:gap(355,92)}),
    // III · A wrong letter restarts the combination. Twin footprints need two people.
    page([plate('A',205),plate('B',510)], [door(705,'BA')],0,{order:'BA'}),
    page([plate('A',205),plate('B',385,365),plate('C',580)], [door(740,'CAB')],0,
      {order:'CAB', terrain:[rect(0,430,340,110),rect(340,365,150,175),rect(490,430,470,110)]}),
    page([duet(plate('A',250))], [door(620,'A')],2),
    page([plate('A',220),duet(pulse('B',510,.5,2.4))], [door(365,'A'),door(750,'B')],2),
    page([duet(plate('A',205)),plate('B',670,430,true)], [door(335,'A'),door(795,'AB')],2,{boxes:[crate(144)],terrain:gap(440,94)}),
    page([plate('D',165),plate('A',400),plate('B',510),plate('C',635)], [door(322,'D'),door(760,'CBA')],1,{order:'CBA'}),
    // IV · Combine the earlier rules across different elevations.
    page([charge('A',425,1.2,470),charge('B',190,2,400)], [door(792,'B',340)],2,{bridges:[bridge(['A'])]}),
    page([plate('A',185),plate('B',350),pulse('C',625,.8,1.6)], [door(445,'BA'),door(800,'C')],0,{order:'BA',terrain:gap(486,92)}),
    page([charge('A',425,.8,470,true),pulse('B',650,1.2,1.4,340)], [door(812,'B',340)],1,{boxes:[crate(146,400)],bridges:[bridge(['A'])]}),
    page([pulse('A',184,2.4,2),duet(plate('B',492,365))], [door(766,'AB')],2,
      {terrain:[rect(0,430,358,110),rect(358,365,259,175),rect(617,430,343,110)]}),
    page([plate('A',153),plate('B',319),duet(charge('C',560,1.2))], [door(435,'BA'),door(767,'C')],2,{order:'BA'}),
    page([duet(plate('A',354,470)),charge('B',502,.8,470,true),pulse('C',654,1.2,1.6,340)], [door(817,'C',340)],2,
      {boxes:[crate(148,400)],bridges:[bridge(['A','B'])]})
  );
  // A leaf counts only if it is picked up in the successful shared timeline.
  const leaves = [[448,344],[35,345],[679,346],[479,315],[719,259],[40,316],
    [335,350],[439,282],[605,346],[35,354],[484,340],[400,345],
    [386,345],[535,330],[45,348],[630,350],[481,345],[45,346],
    [675,255],[539,345],[41,320],[658,276],[267,345],[470,320]];
  LEVELS.forEach((l,i)=>{ l.leaf={x:leaves[i][0],y:leaves[i][1]}; });
  function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
  function actor(spawn, id) { return { ...rect(...spawn, 28, 42), id, vx: 0, vy: 0, face: 1, grounded: true, coyote: 6, jumpBuffer: 0, prev: 0, carrying: null, alive: true, holding: false }; }
  class Game {
    constructor(index = 0) { this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index | 0)); this.level = LEVELS[this.levelIndex]; this.memories = []; this.reset(); }
    reset() {
      this.sequence = 0; this.mistake = -1; this.leafBy = null;
      this.frame = 0; this.track = []; this.phase = 'ready';
      this.actors = [...this.memories.map((_, i) => actor(this.level.spawn, i)), actor(this.level.spawn, this.memories.length)];
      this.player = this.actors[this.actors.length - 1];
      this.boxes = this.level.boxes.map((b, id) => ({ ...b, id, vy: 0, owner: null }));
      this.plates = this.level.plates.map(p => ({ ...p, active: false, pressed:false, count:0, since:-1, elapsed:0, remaining:0 }));
      this.gates = this.level.gates.map(g => ({ ...g, open: false }));
      this.bridges = this.level.bridges.map(b => ({ ...b, supported: false }));
    }
    rewind() {
      if (this.memories.length >= 2) return 'full';
      if (this.track.length < 12) return 'short';
      if (this.phase === 'won') return 'won';
      this.memories.push(this.track.slice()); this.reset(); return 'saved';
    }
    retry() { this.reset(); }
    undo() { if (!this.memories.length) return false; this.memories.pop(); this.reset(); return true; }
    clear() { this.memories = []; this.reset(); }
    get total() { return this.memories.reduce((n,m)=>n+m.length,this.frame); }
    // Always rebuild from inputs so a changed box owner or bridge height is respected.
    seek(frame) {
      const prefix = this.track.slice(0,Math.max(0,Math.min(this.frame,frame|0)));
      this.reset();
      for (const bits of prefix) this.step(bits);
    }
    back() {
      if (!this.frame) return false;
      let i = this.frame-1;
      while (i>0 && this.track[i-1]===this.track[this.frame-1] && this.frame-i<15) i--;
      this.seek(i);
      return true;
    }
    active(ids) { return ids.every(id => this.plates.some(p => p.id === id && p.active)); }
    solids(boxes = false) {
      return [...this.level.terrain, ...this.gates.filter(g => !g.open), ...this.bridges, ...(boxes ? this.boxes.filter(b => b.owner === null) : [])];
    }
    mechanisms() {
      for (const p of this.plates) {
        const on = b => b.x + b.w > p.x + 4 && b.x < p.x + p.w - 4 && Math.abs(b.y + b.h - p.y) < 9;
        const people = this.actors.filter(a => a.alive && a.grounded && on(a)).length;
        const box = this.boxes.some(b => b.owner === null && !b.vy && on(b));
        const pressed = p.duet ? people>=2 : box || (!p.boxOnly && people>0);
        p.count = people;
        const edge = pressed && !p.pressed;
        p.pressed = pressed;
        const order = this.level.order;
        if (order?.includes(p.id)) {
          if (edge && this.sequence < order.length) {
            if (order[this.sequence] === p.id) this.sequence++;
            else {
              this.sequence = Number(order[0]===p.id);
              this.mistake = this.frame;
            }
          }
        } else if (p.span) {
          if (p.since>=0 && this.frame-p.since>=p.delay+p.span) p.since=-1;
          if (edge && p.since<0) p.since=this.frame;
          const age = p.since<0 ? -1 : this.frame-p.since;
          p.active = age>=p.delay;
          p.remaining = age<0 ? 0 : p.delay-age+(p.active?p.span:0);
        } else if (p.charge) {
          if (!pressed) p.since=-1;
          else if (p.since<0) p.since=this.frame;
          p.elapsed = pressed ? this.frame-p.since : 0;
          p.active = p.elapsed>=p.charge;
          p.remaining = pressed && !p.active ? p.charge-p.elapsed : 0;
        } else p.active = pressed;
      }
      if (this.level.order) {
        const order=this.level.order;
        for (const p of this.plates) if (order.includes(p.id)) p.active=order.indexOf(p.id)<this.sequence;
      }
      // An already-open gate waits for occupants to clear it; a carried box
      // touching a locked gate must never bypass the switch requirement.
      for (const g of this.gates) g.open = this.active(g.requires) || (g.open && (this.actors.some(a => a.alive && overlap(a, g)) || this.boxes.some(b => overlap(b, g))));
      for (const a of this.actors) a.holding = false;
      for (const b of this.bridges) {
        b.supported = this.active(b.requires);
        if (b.supported) for (const a of this.actors) a.holding ||= a.alive && a.grounded && b.requires.some(id => {
          const p = this.plates.find(p => p.id === id);
          return Math.abs(a.y + a.h - p.y) < 9 && a.x + a.w > p.x && a.x < p.x + p.w;
        });
      }
    }
    interact(a) {
      if (a.carrying !== null) {
        const b = this.boxes[a.carrying];
        const spots = [a.x + a.w + 5, a.x - b.w - 5, a.x + (a.w - b.w) / 2];
        if (a.face < 0) [spots[0], spots[1]] = [spots[1], spots[0]];
        for (const x of spots) {
          const drop = { ...b, x, y: a.y + a.h - b.h };
          if (x < 0 || x + b.w > W || this.solids().some(s => overlap(drop, s)) || this.boxes.some(other => other !== b && other.owner === null && overlap(drop, other))) continue;
          Object.assign(b, drop, { owner: null, vy: 0 }); a.carrying = null; return;
        }
      } else {
        const b = this.boxes.find(b => b.owner === null && Math.abs(b.x + b.w / 2 - a.x - a.w / 2) < 60 && Math.abs(b.y + b.h / 2 - a.y - a.h / 2) < 56);
        if (b) { b.owner = a.id; a.carrying = b.id; }
      }
    }
    move(a, input) {
      if (!a.alive) return;
      if ((input & INPUT.ACT) && !(a.prev & INPUT.ACT)) this.interact(a);
      a.vx = ((input & INPUT.RIGHT ? 1 : 0) - (input & INPUT.LEFT ? 1 : 0)) * 180;
      if (a.vx) a.face = Math.sign(a.vx);
      if ((input & INPUT.JUMP) && !(a.prev & INPUT.JUMP)) a.jumpBuffer = 7;
      if (a.grounded) a.coyote = 6; else a.coyote = Math.max(0, a.coyote - 1);
      if (a.jumpBuffer > 0 && a.coyote > 0) { a.vy = -550; a.grounded = false; a.coyote = 0; a.jumpBuffer = 0; }
      a.jumpBuffer = Math.max(0, a.jumpBuffer - 1);
      a.x += a.vx / FPS;
      for (const s of this.solids()) if (overlap(a, s)) { if (a.vx > 0) a.x = s.x - a.w; else if (a.vx < 0) a.x = s.x + s.w; }
      a.x = Math.max(0, Math.min(W - a.w, a.x));
      const oldBottom = a.y + a.h;
      a.vy = Math.min(a.vy + 1500 / FPS, 800); a.y += a.vy / FPS; a.grounded = false;
      for (const s of this.solids(true)) if (overlap(a, s)) {
        // Boxes are one-way stepping stones; they never trap someone who picks one up.
        if (a.vy >= 0 && oldBottom <= s.y + 3) { a.y = s.y - a.h; a.vy = 0; a.grounded = true; }
        else if (a.vy < 0 && !this.boxes.includes(s)) { a.y = s.y + s.h; a.vy = 0; }
      }
      a.prev = input;
      if (a.carrying !== null) {
        const b = this.boxes[a.carrying]; b.x = a.x + (a.w - b.w) / 2; b.y = a.y - b.h - 3;
      }
      if (a.y > H + 80) { a.alive = false; if (a.carrying !== null) { this.boxes[a.carrying].owner = null; a.carrying = null; } }
    }
    step(input = 0) {
      if (!['ready', 'running'].includes(this.phase)) return;
      input = input & 31;
      if (this.phase === 'ready') { if (!input) return; this.phase = 'running'; }
      this.mechanisms();
      for (const b of this.bridges) {
        const oldY = b.y, target = b.supported ? b.catchY : b.top;
        b.y += Math.sign(target - b.y) * Math.min(Math.abs(target - b.y), 110 / FPS);
        for (const a of this.actors) if (a.alive && a.grounded && Math.abs(a.y + a.h - oldY) < 3 && a.x + a.w > b.x && a.x < b.x + b.w) a.y += b.y - oldY;
      }
      for (let i = 0; i < this.actors.length; i++) this.move(this.actors[i], i < this.memories.length ? this.memories[i][this.frame] || 0 : input);
      for (const b of this.boxes) if (b.owner === null) {
        const oldBottom = b.y + b.h; b.vy = Math.min(b.vy + 1500 / FPS, 800); b.y += b.vy / FPS;
        for (const s of this.solids()) if (overlap(b, s) && oldBottom <= s.y + 3) { b.y = s.y - b.h; b.vy = 0; }
      }
      if (this.leafBy===null) {
        const {x,y}=this.level.leaf;
        const collector=this.actors.find(a=>a.alive && overlap(a,rect(x-12,y-12,24,24)));
        if (collector) this.leafBy=collector.id;
      }
      this.track.push(input); this.frame++;
      this.mechanisms();
      if (!this.player.alive) this.phase = 'fell';
      else if (overlap(this.player, this.level.goal)) this.phase = 'won';
      else if (this.frame >= LIMIT) this.phase = 'timeout';
    }
  }
  function restore(index, memories, track = []) {
    const g = new Game(index);
    g.memories=memories.map(m=>m.slice());
    g.reset();
    for (const bits of track) g.step(bits);
    return g;
  }
  // Hand-playable guide tracks. Consecutive letters are input runs, in frames.
  const examples = [
    ["r49","r91jr159"], // 1
    ["r49","r126","kl29r281"], // 2
    ["r46","r95e.3r65e.3l30","r166jr84"], // 3
    ["r118","w220r70jr38jr23w22r15jr102"], // 4
    ["r96","r140","w235r70jr77jr29w10jr72"], // 5
    ["r49","r118","kl29r39e.3w175r61jr77jr52e.3r55"], // 6
    ["r51jr206"], // 7
    ["r43","r66jr19w16jr164"], // 8
    ["r146jr104"], // 9
    ["r77","l84kl37r280"], // 10
    ["r8e.3r33e.3r96jr147"], // 11
    ["r27","r99jr178"], // 12
    ["r148l80jr17l44r209"], // 13
    ["r66jr23w20r46jr35w15l25kl15w28kl85r23jr186"], // 14
    ["r62","r62","kl29r281"], // 15
    ["r49","r148","r152w15jr98"], // 16
    ["r47","r47","r8e.3r96jr81e.3r65"], // 17
    ["r31","kl29r219l81r143"], // 18
    ["r118","r39","w295r70jr77jr28w10jr80"], // 19
    ["r93l54r83jr128"], // 20
    ["r8e.3r97e.3","kl29w230r100jr77jr131"], // 21
    ["r65jr76","r65jr76","r66jr92jr91"], // 22
    ["r84l55r134","r32jr152","r30jr334"], // 23
    ["r96","r8e.3r124e.3l35","w312r70jr45jr16w30r15jr129"], // 24
  ];
  function guide(index) {
    const bits = {l:1,r:2,k:5,j:6,e:8,'.':0,w:16};
    return examples[index].map(script=>Array.from(script.matchAll(/([lrkjew.])(\d*)/g),m=>Array(Number(m[2])||1).fill(bits[m[1]])).flat());
  }
  function validTape(tape) {
    return Array.isArray(tape) && tape.length<=LIMIT && (!tape.length || tape[0]>0) &&
      tape.every(bits=>Number.isInteger(bits)&&bits>=0&&bits<=31);
  }
  // Reject recordings with input after a terminal state, including impossible echoes.
  function readTapes(index, tapes, won=false) {
    if (!Array.isArray(tapes)||tapes.length<1||tapes.length>3||!tapes.every(validTape)) return null;
    const g = new Game(index);
    for (const [i,tape] of tapes.entries()) {
      for (const bits of tape) g.step(bits);
      if (g.frame!==tape.length) return null;
      if (i<tapes.length-1 && g.rewind()!=='saved') return null;
    }
    return (won ? g.phase==='won' : ['ready','running'].includes(g.phase)) ? g : null;
  }
  // Edit only recorded echoes. Replaying every later take catches changed
  // bridge positions, collisions and box ownership before committing the edit.
  const delayFrames = FPS / 2;
  function canTrim(tape,frame) {
    return frame>=delayFrames && tape.length-delayFrames>=12 &&
      tape.slice(frame-delayFrames,frame).every(n=>n===INPUT.WAIT);
  }
  function retime(game,index,frame,add) {
    const tape=game.memories[index];
    if(!Number.isInteger(index)||!tape||!Number.isInteger(frame)||frame<0||frame>tape.length||
      !['ready','running'].includes(game.phase))return null;
    const tapes=[...game.memories,game.track];
    if(add) {
      if(tape.length+delayFrames>LIMIT)return null;
      tapes[index]=[...tape.slice(0,frame),...Array(delayFrames).fill(INPUT.WAIT),...tape.slice(frame)];
    } else {
      if(!canTrim(tape,frame))return null;
      tapes[index]=[...tape.slice(0,frame-delayFrames),...tape.slice(frame)];
    }
    return readTapes(game.levelIndex,tapes);
  }
  const api = { retime, canTrim, delayFrames, Game, restore, guide, readTapes, LEVELS, INPUT, FPS, LIMIT, W, H, overlap };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.YesterdayEngine = api;
})(typeof globalThis === 'undefined' ? this : globalThis);
