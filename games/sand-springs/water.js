'use strict';
// All lengths use the same logical units as the drawing. Positive distances
// are free space. Subtracting a stroke is a local max on the clearance grid.
const WIDTH = 420, HEIGHT = 540, BRUSH = 19, STEP = 1 / 120;
const STRIDE = 213, GRID = STRIDE * 276, BIN = 56;
function carve(map, x, y, r, wall = false) {
  const margin = r + 14;
  const left = Math.max(0, Math.floor((x-margin)/2)), right = Math.min(212,(x+margin)/2);
  for (let j = Math.max(0, Math.floor((y-margin)/2)); j <= Math.min(275,(y+margin)/2); j++) {
    const dy = (j*2-y)**2;
    for (let i = left; i <= right; i++) {
      const k = j*STRIDE+i, d = r - Math.sqrt((i*2-x)**2 + dy);
      if (wall) map[k] = Math.min(map[k], -d);
      else map[k] = Math.max(map[k], d);
    }
  }
}

function trace(map, x, y, u, v, r, wall = false) {
  const n = Math.max(1,Math.ceil(Math.hypot(u-x,v-y)/3));
  for (let i=0;i<=n;i++) carve(map,x+(u-x)*i/n,y+(v-y)*i/n,r,wall);
}

class Spring {
  constructor(level) {
    this.level = level;
    this.rock = new Float32Array(GRID).fill(20);
    for (const stone of level.rocks) trace(this.rock,...stone,true);
    this.fixed = this.rock.slice();
    this.gate = null;
    this.sand = new Float32Array(GRID);
    this.bins = new Int32Array(BIN*72);
    this.rebuild([]);
    this.reset();
  }

  setGate(x,y,open=false) {
    if(!Number.isFinite(x)||!Number.isFinite(y))return false;
    x=Math.max(37,Math.min(WIDTH-37,x));
    y=Math.max(114,Math.min(490,y));
    this.gate={x,y,open};
    this.rock.set(this.fixed);
    if(!open){
      trace(this.rock,x-30,y,x+30,y,6,true);
      // Move trapped drops to the nearest lip before the next tick. Projecting
      // only after integration would kick them out at full speed on closure.
      for(const p of this.drops){
        if(Math.abs(p.x-x)>31||Math.abs(p.y-y)>8.5)continue;
        p.y=y+(p.y>y?8.5:-8.5);p.vy=0;
      }
    }
    return true;
  }
  removeGate() {
    this.gate=null;
    this.rock.set(this.fixed);
  }

  rebuild(strokes) {
    this.sand.fill(-20);
    for (const x of this.level.taps) carve(this.sand,x,77,35);
    for (const [x,y] of this.level.pots) {
      trace(this.sand,x-19,y-7,x+19,y-7,25);
      trace(this.sand,x-9,y+21,x+9,y+21,28);
    }
    for (const hole of this.level.shells) {
      for (const [x,y] of hole) carve(this.sand,x,y,25);
    }
    for (const path of strokes) {
      let [x,y] = path[0];
      for (const [u,v] of path) {
        trace(this.sand,x,y,u,v,BRUSH);
        x=u; y=v;
      }
    }
  }

  reset() {
    this.drops = [];
    this.pots = this.level.pots.map(([x,y,need])=>({x,y,need,got:0,bloom:-1}));
    this.gold = -1;
    this.time = this.sent = this.lost = 0;
    this.blocked = false;
    this.won = false;
    this.lastChange = 0;
  }

  emit() {
    const taps = this.level.taps;
    if (this.sent >= this.level.volume || this.sent > this.time * 56 * taps.length) return;
    const x = taps[this.sent % taps.length];
    // Back pressure at a covered spring stops the tap until the player digs.
    let near = 0;
    for (const p of this.drops) {
      if (Math.abs(p.x-x)<15 && p.y<74 && ++near>12) {
        this.blocked=true;
        return;
      }
    }
    this.blocked=false;
    const i = Math.floor(this.sent++ / taps.length);
    this.drops.push({x:x+((i*7)%11-5)*1.7, y:61, vx:Math.sin(i*31)*6, vy:126, link:-1});
  }

  collide(p) {
    const x = Math.min(410,Math.max(10,p.x)), y = Math.max(56,p.y);
    p.x=x; p.y=y;
    if (y>540) return;
    const i=x*.5|0, j=y*.5|0, k=j*STRIDE+i;
    const a=x*.5-i, b=y*.5-j;
    for (let m=0;m<2;m++) {
      const map = m ? this.rock : this.sand;
      if (map[k]>5.6) continue;
      const d0=map[k], d1=map[k+1], d2=map[k+STRIDE], d3=map[k+STRIDE+1];
      const d=(1-b)*(d0+a*(d1-d0))+b*(d2+a*(d3-d2));
      if (d>=2.45) continue;
      const dx=map[k+1]-map[k-1]+map[k+STRIDE+2]-map[k+STRIDE];
      const dy=map[k+STRIDE]-map[k-STRIDE]+map[k+2*STRIDE+1]-map[k+1];
      const factor=Math.min(4,2.45-d)/Math.max(.1,Math.sqrt(dx*dx+dy*dy));
      p.x+=dx*factor; p.y+=dy*factor;
    }
  }

  // Two position constraints per tick. Only particles in adjacent buckets
  // interact. Reconstructing velocity after projection keeps slopes slippery.
  step() {
    this.time+=STEP;
    this.emit();
    const list=this.drops, head=this.bins;
    for (const p of list) {
      p.ox=p.x; p.oy=p.y;
      p.x+=p.vx*STEP;
      p.y+=(p.vy+920*STEP)*STEP;
    }
    for (let pass=0;pass<2;pass++) {
      head.fill(-1);
      for (let i=0;i<list.length;i++) {
        const p=list[i];
        const slot=(p.x>>3)+(p.y>>3)*BIN;
        for (let row=slot-BIN; row<=slot+BIN; row+=BIN) {
          for (let cell=row-1;cell<=row+1;cell++) {
            for (let n=head[cell];n>=0;n=list[n].link) {
              const q=list[n], dx=q.x-p.x, dy=q.y-p.y, d2=dx*dx+dy*dy;
              if (d2>=46 || d2<.00001) continue;
              const d=Math.sqrt(d2);
              const push=d<5.4 ? (5.4-d)*.44/d : -.003;
              p.x-=dx*push; p.y-=dy*push;
              q.x+=dx*push; q.y+=dy*push;
              if (!pass) {
                const mix=.075*(7-d);
                const ax=(q.vx-p.vx)*STEP*mix, ay=(q.vy-p.vy)*STEP*mix;
                p.ox-=ax; p.oy-=ay; q.ox+=ax; q.oy+=ay;
              }
            }
          }
        }
        p.link=head[slot]; head[slot]=i;
      }
      for (const p of list) this.collide(p);
    }
    const [gx,gy]=this.level.bud;
    let count=0;
    for (const p of list) {
      p.vx=(p.x-p.ox)*119.5; p.vy=(p.y-p.oy)*119.5;
      const speed2=p.vx*p.vx+p.vy*p.vy;
      if (speed2>129600) {
        const k=360/Math.sqrt(speed2);
        p.vx*=k; p.vy*=k;
      }
      if (this.gold<0 && (p.x-gx)**2+(p.y-gy)**2<22**2) this.gold=this.time;
      if (p.y>539) {
        this.lost++;
        continue;
      }
      for (const [[x,y],[u,v]] of this.level.shells) {
        if ((p.x-x)**2+(p.y-y)**2<18**2) {
          p.x=u+(p.x-x)*.53; p.y=v+12;
          p.vx*=.1; p.vy=115;
          break;
        }
      }
      let caught=false;
      for (const pot of this.pots) {
        if (Math.abs(p.x-pot.x)>34 || p.y<pot.y-5 || p.y>pot.y+36) continue;
        if (pot.got<pot.need) {
          pot.got++;
          this.lastChange=this.time;
          if (pot.got===pot.need) {
            pot.bloom=this.time;
            this.won=this.pots.every(o=>o.bloom>=0);
          }
          caught=true;
        } else {
          if (pot.y>420) { caught=true; break; }
          // Water draining through a full planter can feed another one.
          p.x=pot.x+(p.x-pot.x)*.24; p.y=pot.y+43;
          p.vx*=.1; p.vy=95;
        }
        break;
      }
      if (!caught) list[count++]=p;
    }
    list.length=count;
  }
}

