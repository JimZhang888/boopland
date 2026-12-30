/* All racers, including saved input replays, use the same 120 Hz clock. */
(function (root) {
  'use strict';
  const HZ = 120, dt = 1 / HZ, R = 29;
  const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
  const ease = x => (1 - Math.cos(Math.PI * clamp(x, 0, 1))) * 0.5;
  // Signed end heights on dry land. G = breakable gate, W = plain water.
  // D/U = submerged / floating fast lanes. One letter per set of arrows.
  const maps = [
    'G380 W770 400:-66 560:66 G420 180:0 W820 500:-78 600:48 G350 240:0 W850 480:-52 570:20 G420 400:0',
    'G370 480:-85 520:84 300:0 G350 W950 360:-75 G370 580:70 280:0 W740 G400 G445 W860 470:-80 620:0',
    'G345 W680 420:-48 560:30 290:0 D 380:-65 560:35 G400 270:0 W800 440:-40 390:0 D G460 440:-70 650:0',
    'G350 480:85 560:-40 430:55 340:0 G410 G384 W815 450:-80 650:90 410:-66 520:0 DD 530:-84 G350 540:45 350:0 W740 G345 420:0',
    'G342 D 415:-55 510:55 275:0 W600 G325 DD 380:-74 680:60 320:0 G350 W550 G330 D 380:-68 500:65 G345 370:0',
    'G354 DU 370:-60 490:75 315:0 G362 W695 410:-52 430:0 DU G375 490:-93 620:35 G336 270:0 DD 370:-68 500:0 G320 295:0',
    'G330 W610 450:-66 530:64 285:0 G333 UD G375 G343 W610 340:-60 580:50 340:0 DDU 390:-87 490:20 G358 290:0 DU G345 385:0',
    'G365 520:-88 580:65 G358 285:0 W585 G320 DU G350 UD 400:-80 560:44 300:0 G350 DUD G350 W610 470:-80 590:72 300:0 G330 370:0',
    'G335 DD G350 390:-72 590:48 290:0 W630 G323 UDU 440:-88 570:70 300:0 G334 G338 W565 G348 DDU G340 410:-60 490:0 G340 360:0',
    'G332 W610 G325 DU 390:-72 580:72 295:0 G350 UDD G360 W540 G315 G320 490:-88 550:70 300:0 DUU G333 UD 440:-60 550:0 G325 310:0',
    'G343 UD 400:-74 590:55 G330 270:0 DUD G336 W550 390:-56 530:70 350:0 G352 UDU G338 G320 DD 350:-68 515:52 280:0 G318 DU G330 385:0',
    'G330 DU G320 W560 380:-83 540:57 G325 270:0 UDD G330 G324 W565 G316 DUDU 370:-82 505:72 300:0 G338 UD G328 DUD G330 345:0'
  ];
  function build(index) {
    let x = 0, y = 0;
    const tiles = [], gates = [], pools = [], pads = [], cues = [];
    const flat = (w, h=y) => {
      tiles.push({x, w, y, h, end: x+w});
      x += w;
      y = h;
    };
    maps[index].split(' ').forEach((token, number) => {
      if (token[0] === 'G') {
        flat(number ? +token.slice(1) : 210);
        const g = {x, y, id:gates.length};
        gates.push(g);
        cues.push({x:x-R, type:'gate', end:x-R});
      } else if (/^[WUD]/.test(token)) {
        if (y !== 0) throw new Error('Water must start on a level shore');
        flat(index < 2 ? 94 : index < 5 ? 115 : 97);
        const plain = token[0] === 'W', gap = index < 7 ? 425 : index < 10 ? 386 : 354;
        const w = plain ? +token.slice(1) : 640 + (token.length-1)*gap;
        const p = { x, w, end:x+w, depth:plain ? 124 : 145, fast:!plain, pads:[] };
        pools.push(p);
        if (!plain) [...token].forEach((ch, j) => {
          const deep = ch === 'D', at = x + 204 + j*gap;
          const pad = {x:at, end:at+114, deep, id:pads.length};
          pads.push(pad);
          p.pads.push(pad);
          cues.push({x:at, type:deep?'dive':'float', end:at+108, pad});
        });
        else cues.push({x, end:x + w - 135, type:'float', plain:true});
        tiles.push(p);
        x += w;
      } else {
        const [w, h] = token.split(':').map(Number);
        flat(w, h);
      }
    });
    const length = x;
    flat(1100, 0);
    cues.push({x:length, end:length, type:'finish'});
    return {index, length, tiles, gates, pools, pads, cues};
  }
  const tracks = maps.map((_,i)=>build(i));
  function tileAt(t, x) {
    let a=0, b=t.tiles.length-1;
    while (a<b) {
      const i=(a+b)>>1;
      if (x<t.tiles[i].end) b=i;
      else a=i+1;
    }
    return t.tiles[a];
  }
  // Heights refer to the marble's centre. The wooden lip is drawn R below.
  function floorAt(s, x) {
    if (s.depth) {
      return s.depth * ease(Math.min((x-s.x)/165, (s.end-x)/210));
    }
    return s.y + (s.h-s.y)*ease((x-s.x)/s.w);
  }
  function create() {
    return {x:0,y:0, vx:62,vy:0, rot:0, iron:false, trim:-1, time:0, tick:0,
      gate:0, pad:-1, cue:0, hits:0, caught:0, misses:0,
      recoil:0, retryGate:-1, boost:0, wet:false, grounded:true, finished:false};
  }
  function current(t,r) {return t.cues[r.cue];}
  function step(t,r,down,emit,trim=-1) {
    if (r.finished) return;
    r.trim=down?trim:-1;
    r.tick++;
    r.time=r.tick*dt;
    const oldX=r.x, oldY=r.y;
    if (r.iron!==down) {
      r.iron=down;
      if (emit) emit('swap');
    }
    const g=t.gates[r.gate];
    if (r.recoil) {
      // A missed gate springs the racer back. Switching before the second
      // approach regains control, otherwise a marshal clears it after a delay.
      r.recoil++;
      const k = Math.min(1,r.recoil/65);
      r.x=g.x-R-58*Math.sin(k*Math.PI/2);
      r.y=g.y-28*Math.sin(k*Math.PI);
      r.rot+=(r.x-oldX)/R;
      if ((r.recoil>=65 && (down || r.retryGate===r.gate)) || r.recoil>=151) {
        if (!down || r.retryGate===r.gate) {
          r.gate++;
          if (current(t,r).type==='gate') r.cue++;
          if (emit) emit('rescue');
        } else r.retryGate=r.gate;
        r.recoil=0;
        r.vx=148;
        r.vy=0;
      }
      return;
    }
    const s=tileAt(t,r.x);
    const floor=floorAt(s,r.x);
    const slope=(floorAt(s,r.x+1)-floorAt(s,r.x-1))/2;
    const deep=s.depth && r.y>17;
    const push = r.boost>0;
    if (push) r.boost--;
    let target, friction;
    if(s.depth) {
      target = down || deep ? (s.fast?179:98) : 245;
      friction = down || deep ? 3.25 : 1.35;
      if (s.fast && down && slope>0) target+=slope*25;
    } else {
      target = down ? 193 + 270*slope : 232 + 67*slope;
      friction = 1.55;
    }
    if (push) { target=Math.max(target,358); friction=3.6; }
    r.vx += (target-r.vx)*friction*dt;
    r.x += r.vx*dt;
    const next = tileAt(t,r.x), bottom=floorAt(next,r.x);
    if (next.depth) {
      if (!r.wet && emit) emit('splash');
      r.wet=true;
      // Trim changes vertical acceleration, never position or forward speed.
      // Brake near the selected depth. The bank and pad tests still use y.
      if (down && trim>=0) {
        const targetY=next.depth*trim/100;
        const acceleration=clamp((targetY-r.y)*56-r.vy*13,-1100,1100);
        r.vy=clamp(r.vy+acceleration*dt,-308,341);
      } else if (down) r.vy = Math.min(341, r.vy + 1100*dt);
      else if (r.y>0) r.vy = Math.max(-308, r.vy - 1130*dt);
      else r.vy += (-r.y*155-r.vy*16)*dt;
      r.y+=r.vy*dt;
      if (!down && r.y<=0 && oldY>0 && r.vy<0) {
        r.vy *= .32;
        if(emit && r.vy < -30) emit('rise');
      }
      if (r.y>=bottom) {
        r.y=bottom;
        r.vy=Math.min(0,(bottom-floor)/dt)*.45;
      }
      r.grounded=r.y>=bottom-.5;
      for (const pad of next.pads) {
        if (r.pad>=pad.id || r.x<pad.x || r.x>pad.end) continue;
        if (pad.deep ? down && r.y>bottom-33 : !down && r.y<28) {
          r.boost=98;
          r.vx=Math.max(329,r.vx);
          r.pad=pad.id;
          r.caught++;
          if(emit) emit('boost');
        }
      }
    } else {
      r.wet=false;
      r.vy+=dt*(down?1310:278);
      r.y+=r.vy*dt;
      r.grounded = r.y>=bottom;
      if (r.grounded) {
        if (emit && r.vy>150 && r.vy-slope*r.vx>84) emit('land');
        r.y=bottom;
        r.vy=(bottom-floor)/dt;
      }
    }
    r.rot+= (r.x-oldX)/R * (r.wet&&!r.grounded?.57:Math.sqrt(1+slope*slope));
    if (g && r.x>=g.x-R) {
      if (!down) {
        r.hits++;
        r.x=g.x-R; r.vx=0; r.boost=0; r.recoil=1;
        if (emit) emit('bonk');
        return;
      }
      r.gate++;
      r.vx=Math.min(365,r.vx+76);
      if (emit) emit('smash');
    }
    while (r.cue<t.cues.length-1) {
      const c=current(t,r);
      if (c.pad ? r.pad<c.pad.id && r.x<=c.pad.end : r.x<c.end) break;
      if(c.pad && r.pad<c.pad.id) r.misses++;
      r.cue++;
    }
    if (r.x>=t.length) {
      r.finished=true;
      r.time -= (r.x-t.length)/r.vx;
      r.x=t.length;
      if (emit) emit('finish');
    }
  }

  // Consistent opposition. Later rivals read more of the currents, carry
  // more downhill speed and wait until closer to the boards to switch.
  function pilot(t,r,level=t.index) {
    const c=current(t,r), x=r.x, s=tileAt(t,x);
    const expert=level>=12;
    if (!expert) {
      // Early opponents sometimes misjudge a fence or sink too far.
      if (level<4 && (r.gate===1 || level===0 && r.gate===3) && c.type==='gate') return r.recoil>58 || r.hits > (r.gate===1 ? 0 : 1);
      if (c.plain && r.iron && c.x-x > -(level<4 ? 105 : 68-level*3) && c.x-x < 190) return true;
      if (s.depth && r.iron && r.pad>=0 && t.pads[r.pad].deep && x<t.pads[r.pad].end+166-level*7) return true;
    }
    if (c.type==='gate' && c.x-x < (expert?52:198-level*8)) return true;
    if (c.type==='dive' && c.x-x < (expert?213:201-level)) {
      if(!expert && (c.pad.id*7+t.index)%11 < 9-level*.5) return false;
      return true;
    }
    if (s.depth) return false;
    if (!expert && level<3 && x<t.gates[0].x) return x>55;
    const slope=(floorAt(s,x+4)-floorAt(s,x-4))/8;
    return level>=5 && slope>(expert?.145:.33-level*.01);
  }
  function run(track, policy) {
    const car=create(), trace=[];
    while (!car.finished && car.tick<18000) {
      const down=!!policy(track,car);
      if (car.iron!==down) trace.push(car.tick);
      step(track,car,down);
    }
    return {car,trace};
  }
  // The transition list is indexed by the frame BEFORE a change.
  function playback(changes,depths=[]) {
    let at=0, index=0, trim=-1;
    return (t,r)=>{
      if (r.tick===changes[at]) at++;
      if (r.tick===depths[index]?.[0]) trim=depths[index++][1];
      step(t,r,!!(at%2),null,trim);
    };
  }
  function replay(t,changes,ticks,depths=[]) {
    if (!Number.isInteger(ticks) || ticks<0 || ticks>18000 || !Array.isArray(changes) ||
        changes.length>ticks || changes.some((v,i)=>!Number.isInteger(v)||v<0||v>=ticks||i>0&&v<=changes[i-1])) return null;
    if (!Array.isArray(depths) || depths.length>ticks || depths.some((p,i)=>
      !Array.isArray(p)||p.length!==2||!Number.isInteger(p[0])||p[0]<0||p[0]>=ticks||
      (i>0&&p[0]<=depths[i-1][0])||!Number.isInteger(p[1])||p[1]<-1||p[1]>100)) return null;
    const r=create(), advance=playback(changes,depths);
    while(r.tick<ticks && !r.finished) advance(t,r);
    return r.tick===ticks ? r : null;
  }
  function hint(t,r) {

    if(r.recoil) return 'bonk';
    const cue=current(t,r), gap=cue.x-r.x;
    const s=tileAt(t,r.x), upcoming=tileAt(t,r.x+55);
    if (cue.type==='gate' && gap<Math.max(185,r.vx*.80)) return 'gate';
    if (cue.type==='dive' && (gap<358 ||
        gap<=425 && t.cues[r.cue-1]?.type==='dive')) return 'dive';
    if (cue.type==='float' && gap<309) return 'float';
    if (cue.type==='finish' && gap<231) return 'finish';
    if(s.depth) return 'float';
    if(upcoming.h>upcoming.y && upcoming.h-upcoming.y>=52 && upcoming.end-r.x>45) return 'roll';
    if(upcoming.h<upcoming.y) return 'climb';
    return 'coast';
  }
  const api={hint,tracks,create,step,run,replay,playback,pilot,current,tileAt,floorAt,clamp,HZ,R};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  else root.MarbleRace=api;
})(globalThis);
