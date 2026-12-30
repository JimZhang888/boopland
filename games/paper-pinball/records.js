'use strict';

// Fixed-step input tape. Replay never reads wall-clock time or writes records.
class PinballTape {
  constructor(mode=0,record=null) {
    this.game=new PaperPinball(mode);
    this.events=record?.events || [];
    this.tick=0;
    this.cursor=0;
    this.source=record;
    this.full=false;
  }
  apply(action) {
    if (action===7) this.game.nudge();
    else if (action===2) this.game.pressSpring();
    else if (action===5 || action===6) this.game.releaseSpring(action===6);
    else this.game.flip(action%3,action<3);
  }
  input(action) {
    if (this.source || this.game.phase==='over') return;
    if (this.events.length>=24000) this.full=true;
    if (!this.full) this.events.push(this.tick,action);
    this.apply(action);
  }
  step() {
    if (this.source) {
      while (this.cursor<this.events.length && this.events[this.cursor]===this.tick) {
        this.apply(this.events[this.cursor+1]);
        this.cursor+=2;
      }
      if (this.tick>=this.source.tick) return false;
    }
    this.game.step();
    if (++this.tick>432000) this.full=true;
    return true;
  }
  record() {
    if (this.full) return null;
    const data={mode:this.game.mode,events:this.events.slice(),tick:this.tick,score:this.game.score};
    data.hash=PinballTape.hash(data);
    return data;
  }
  static hash({mode,events,tick,score}) {
    let h=Math.imul(73+mode,16777619)^tick;
    for (const v of events) h=Math.imul(h^v,16777619);
    return h^score;
  }
  static valid(data,mode) {
    if (!data || data.mode!==mode || !Number.isInteger(mode) || !PinballModes[mode]) return false;
    const {events,tick,score}=data;
    if (!Number.isInteger(tick) || tick<0 || tick>432000 || !Number.isSafeInteger(score) || score<0 ||
      !Array.isArray(events) || events.length>24000 || events.length%2) return false;
    for (let i=0;i<events.length;i+=2) {
      if (!Number.isInteger(events[i]) || events[i]<(i?events[i-2]:0) || events[i]>tick ||
          !Number.isInteger(events[i+1]) || events[i+1]<0 || events[i+1]>7) return false;
    }
    return data.hash===PinballTape.hash(data);
  }
  static resume(data) {
    if (!PinballTape.valid(data,data?.mode)) return null;
    const run=new PinballTape(data.mode,data);
    while (run.step()) if (run.game.phase==='over') return null;
    if (run.game.score!==data.score) return null;
    run.source=null;
    run.events=run.events.slice();
    run.input(3); run.input(4); run.input(6);
    return run;
  }
}

class PinballBook {
  constructor() {
    this.key='boopland-paper-pinball-v1';
    this.local=true;
    let data;
    try {
      const raw=(globalThis.BooplandFeed?.storage ?? globalThis.BooplandStorage ?? localStorage).getItem(this.key);
      if (raw && raw.length<2000000) data=JSON.parse(raw);
    } catch (e) { this.local=e instanceof SyntaxError; }
    if (data?.version!==1) data={};
    this.mode=Number.isInteger(data.mode) && PinballModes[data.mode] ? data.mode : 0;
    this.cards=PinballModes.map((m,i)=>{
      const r=data.cards?.[i];
      return {
        best:Number.isSafeInteger(r?.best) && r.best>=0 && r.best<=999999999 ? r.best : 0,
        stamps:Number.isInteger(r?.stamps) && r.stamps>=0 && r.stamps<1<<m.goals.length ? r.stamps : 0,
        tape:PinballTape.valid(r?.tape,i) ? r.tape : null
      };
    });
    this.current=PinballTape.valid(data.current,this.mode) ? data.current : null;
  }
  save() {
    const {cards,current,mode}=this;
    try {
      (globalThis.BooplandFeed?.storage ?? globalThis.BooplandStorage ?? localStorage).setItem(this.key,JSON.stringify({version:1,cards,current,mode}));
      this.local=true;
    } catch { this.local=false; }
  }
  finish(run) {
    const g=run.game, card=this.cards[g.mode];
    card.best=Math.max(card.best,g.score);
    g.progress.forEach((v,i)=>{ if (v===g.layout.limits[i]) card.stamps|=1<<i; });
    card.tape=run.record();
    this.current=null;
    this.save();
  }
}
