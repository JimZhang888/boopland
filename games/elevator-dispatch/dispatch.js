/* The simulation advances from event to event, with seconds measured in active play. */
(() => {
  'use strict';
  const capacity = 4;
  const shifts = [
    { close: 60, patience: 26, waves: [
      [0,1,3,4,5], [0,2,4], [6,1,2,5], [13,1,4,3], [21,1,5,2],
      [26,5,1,1], [31,4,1,2], [36,3,1], [39,2,1,1]
    ] },
    { close: 64, patience: 23, waves: [
      [0,1,4,5], [0,5,2,1], [4,3,1], [8,2,5,4], [12,4,2],
      [16,1,3,5], [20,5,1,4], [24,3,2,4], [30,4,1,3], [35,2,5], [41,5,2,1]
    ] },
    { close: 70, patience: 23, waves: [
      [0,1,3,4], [0,4,5], [5,2,1], [10,5,3,2], [15,3,1,5,2,4,1,5],
      [20,1,4,3], [24,4,1,5,2,3,1], [29,5,1,3], [33,2,4,5], [39,1,3,4], [44,3,2,1]
    ] }
  ];

  // Wave notation: second / pickup / destinations. + means luggage, ! means priority.
  function schedule(close, patience, goal, target, text, ...events) {
    shifts.push({close, patience, goal, target, waves:text.split(' ').map(row => {
      const [at,from,trips] = row.split('/');
      return [+at,+from,...trips.match(/[1-5][+!]?/g)];
    }), events});
  }

  // Day 2: leave space for cases, then choose between a full car and an urgent call.
  schedule(64,26,'wait',9,'0/1/5+524 5/2/4 11/5/1+2 15/4/1 20/1/3+4 26/3/51 32/2/5+ 36/5/12 40/4/1');
  schedule(65,24,'rush',4,'0/1/345 3/2/5! 7/5/12 11/3/1! 18/1/45 22/4/5!2 28/5/21 33/2/41 39/3/5! 43/1/2');
  schedule(68,24,'streak',10,'0/1/4+255! 5/3/4 9/5/13+ 13/4/21! 19/1/3+5 25/2/4! 29/4/531 35/5/1+ 40/3/2!1 43/1/4');

  // Day 3: one-way boarding closures, slow doors, then an express window.
  schedule(66,24,'empty',2,'0/1/25+4 0/4/1 6/2/45 10/3/52 16/4/21+ 21/5/13 26/1/52 31/3/4!1 37/4/21 42/1/3+', [8,18,'block',3]);
  schedule(70,24,'wait',10,'0/1/543 0/3/21 6/4/15 10/5/21+ 17/2/4!3 22/1/5+3 27/4/13 33/5/2! 37/3/14 42/2/5+ 48/1/3', [11,26,'slow']);
  schedule(65,21,'rush',5,'0/1/5+4 2/2/5! 6/5/21! 11/3/425 15/1/4!5 20/4/1+3 23/5/12 27/2/5!4 31/1/34 36/4/1!5 41/5/2+1', [12,30,'fast']);

  // Day 4: directional sweeps, paired rushes, staggered luggage groups.
  schedule(67,22,'load',42,'0/1/5243 2/2/54 5/3/45 10/5/1+23 14/4/12 20/3/21 25/1/5+43 29/2/54 34/5/12 38/4/3+1 43/3/1!', [10,21,'block',2],[28,39,'fast']);
  schedule(68,23,'rush',6,'0/1/45!3 0/5/2!1 6/2/41 11/3/4+1 15/1/5!4 17/4/1!3 23/5/21+ 29/2/54 34/3/51 38/1/4!2 40/5/2!3 45/4/1', [9,19,'slow'],[31,44,'fast']);
  schedule(72,24,'empty',1,'0/1/5+24+ 0/4/1 5/2/3+5 11/5/1+2+ 16/3/14 20/1/5+4 24/4/21 29/5/32+ 34/2/5!4 39/1/3+5 43/3/2+1 49/4/1', [6,16,'block',5],[32,43,'block',1]);

  // Day 5: service disruptions alternate with recovery windows.
  schedule(68,21,'streak',12,'0/1/245+ 0/3/51 4/2/45! 8/5/1+2 14/4/13! 19/1/53 22/2/54 26/3/1+5 31/5/2!1 36/4/21 40/1/34! 46/3/2', [8,19,'block',4],[22,35,'fast'],[38,48,'slow']);
  schedule(72,22,'wait',8,'0/1/35!4 0/2/45 5/4/21 8/5/1+3 12/3/241 17/1/5+4 22/2/5!3 26/4/12+ 32/5/1!2 36/3/41 41/1/5+3 45/2/4! 50/4/1', [6,16,'slow'],[17,29,'block',3],[32,46,'fast']);
  schedule(76,22,'load',46,'0/1/5+243 0/5/12 4/2/4!5 9/4/13+ 12/3/15 17/1/5!4 21/5/213 26/4/1+2 31/2/54 35/3/4!51 39/1/53+ 44/5/12! 48/4/31 54/3/1+2', [6,15,'block',3],[17,29,'fast'],[32,41,'slow'],[44,58,'fast']);

  const count = shifts.length;
  const today = (date = new Date()) => [date.getFullYear(),date.getMonth()+1,date.getDate()].map(v=>String(v).padStart(2,'0')).join('-');
  function daily(date) {
    // A local calendar key selects a traffic pattern, boarding calls and incident windows.
    let seed = Number(date.replaceAll('-',''));
    const pick = n => (seed = (Math.imul(seed,1664525)+1013904223)>>>0) % n;
    const p = shifts[6 + pick(9)];
    const waves = p.waves.map(([at,from,...line],i) => {
      const f = i && pick(4)===0 ? 1+pick(5) : from;
      return [at,f,...line.map(v => {
        let to = Number(v[0]);
        if(to===f || pick(3)===0) to = (f+pick(4))%5+1;
        return to+v.slice(1);
      })];
    });
    const events = [[7+pick(4),18,pick(2)?'block':'slow',1+pick(5)],[21+pick(4),39+pick(4),'fast']];
    return {close:p.close+3,patience:24,waves,events,goal:'wait',target:10};
  }
  const modes = ['all','low','high','drop'];
  const marks = {all:'',low:'↓',high:'↑',drop:'×'};
  for(let f=1;f<=5;f++) marks['to'+f]='→'+f;
  function accepts(mode,to) {
    return mode==='to'+to || mode==='all' || (mode==='low' && to<=3) || (mode==='high' && to>=4);
  }
  function planFor(index,date) {
    const p = index===count ? daily(date) : shifts[index];
    const total = p.waves.reduce((n,w)=>n+w.length-2,0);
    const target = [11,13,14][index];
    return {goal:'wait',target,events:[],...p,total,quota:Math.ceil(total*(index<3 ? .6 : index<9 ? .7 : .78))};
  }

  class Shift {
    constructor(index=0,date=today()) {
      this.index=index;
      this.date=date;
      this.plan=planFor(index,date);
      this.now=this.wave=this.serial=this.doorUntil=0;
      this.floor=1;
      this.waiting=Array.from({length:6},()=>[]);
      this.riders=[];
      this.pending=[];
      this.zones=[];
      this.trip=null;
      this.started=this.closed=this.done=false;
      this.score=this.delivered=this.left=this.streak=this.best=0;
      this.longest=null;
      this.distance=this.effective=this.waitTime=this.empty=this.rush=this.quick=0;
      this.losses=[0,0,0,0,0,0];
      this.log=[];
      this.commands=[];
      this.notice={key:'ready',values:{}};
      this.receive();
    }
    receive() {
      while (this.wave < this.plan.waves.length && this.plan.waves[this.wave][0] <= this.now) {
        const [born,from,...line] = this.plan.waves[this.wave++];
        for(const token of line) {
          const id=this.serial++, to=Number(String(token)[0]);
          const bag=token[1]==='+', rush=token[1]==='!';
          const patience=rush?13:this.plan.patience+(id%4)*1.5+(bag?4:0);
          this.waiting[from].push({id,from,to,born,patience,deadline:born+patience,size:bag?2:1,rush});
        }
      }
    }
    get waitingCount() { return this.waiting.reduce((sum,line)=>sum+line.length,0); }
    get used() { return this.riders.reduce((sum,p)=>sum+p.size,0); }
    get position() {
      if(!this.trip) return this.floor;
      const {from,to,start,end}=this.trip;
      const t=Math.max(0,Math.min(1,(this.now-start)/(end-start)));
      return from+(to-from)*t*t*(3-2*t);
    }
    event(at=this.now) { return this.plan.events.find(([a,b])=>a<=at&&at<b); }
    request(floor,mode='all') {
      if(this.done||!Number.isInteger(floor)||floor<1||floor>5) return false;
      if(!modes.includes(mode) && !(typeof mode==='string' && /^to[1-5]$/.test(mode) && +mode[2]!==floor)) return false;
      if(this.pending.length>=5 || (this.pending.at(-1)??this.trip?.to)===floor) return false;
      this.started=true;
      this.pending.push(floor);
      this.zones.push(mode);
      this.commands.push([this.now,floor,mode]);
      this.depart();
      return true;
    }
    cancel(index) {
      if(!Number.isInteger(index)||index<0||index>=this.pending.length) return false;
      this.pending.splice(index,1);
      this.zones.splice(index,1);
      if(index<this.pending.length&&this.pending[index]===(this.pending[index-1]??this.trip?.to)) {
        this.pending.splice(index,1);
        this.zones.splice(index,1);
      }
      this.commands.push([this.now,0,index]);
      return true;
    }
    depart() {
      if(this.trip||this.doorUntil>this.now||!this.pending.length) return;
      const to=this.pending.shift(),mode=this.zones.shift();
      const speed=this.event()?.[2]==='fast' ? .52 : 1.05;
      this.trip={from:this.floor,to,mode,start:this.now,end:this.now+.38+Math.abs(to-this.floor)*speed};
    }
    stop() {
      const {from,to,mode}=this.trip;
      const distance=Math.abs(from-to);
      this.distance+=distance;

      this.floor=to;
      this.trip=null;
      const exiting=this.riders.filter(p=>p.to===to);
      this.riders=this.riders.filter(p=>p.to!==to);
      for(const p of exiting) {
        const quick=this.now-p.born<=p.patience*.75;
        this.streak=quick?this.streak+1:0;
        this.best=Math.max(this.best,this.streak);
        this.score+=10+Math.min(5,this.streak)*2;
        this.delivered++;
        // Only a delivered passenger's direct journey counts. Circling cannot raise efficiency.
        this.effective+=Math.abs(p.to-p.from)*p.size;
        const elapsed=this.now-p.born;
        if(!this.longest||elapsed>this.longest.elapsed) this.longest={from:p.from,to:p.to,elapsed};
        if(quick) this.quick++;
        if(p.rush) this.rush++;
      }
      const e=this.event(), blocked=e?.[2]==='block'&&e[3]===to;
      let entered=0;
      this.waiting[to]=this.waiting[to].filter(p=>{
        if(blocked||!accepts(mode,p.to)||this.used+p.size>capacity) return true;
        this.waitTime+=this.now-p.born;
        this.riders.push(p);
        entered++;
        return false;
      });
      if(!entered&&!exiting.length) this.empty++;
      this.notice=blocked?{key:'blocked',values:{f:to}}:
        this.streak&&exiting.length?{key:'praise',values:{n:this.streak}}:
        {key:'exchange',values:{f:to,out:exiting.length,in:entered}};
      this.doorUntil=this.now+(mode==='all' ? .95 : .5)+(e?.[2]==='slow'?1:0);
      this.log.push({at:this.now,to,mode,out:exiting.length,in:entered,used:this.used,blocked,left:this.left,
        ids:this.riders.map(p=>p.id),exits:exiting.map(p=>p.id)});
    }
    expire() {
      let lost=0;
      for(let f=1;f<=5;f++) {
        const queue=this.waiting[f];
        this.waiting[f]=queue.filter(p=>!this.closed&&p.deadline>this.now);
        const n=queue.length-this.waiting[f].length;
        lost+=n;
        this.losses[f]+=n;
      }
      if(lost) {
        this.left+=lost;
        this.score-=5*lost;
        this.streak=0;
        this.notice={key:'walked',values:{n:lost}};
      }
    }
    advance(seconds) {
      if (!this.started || this.done || !(seconds > 0) || !Number.isFinite(seconds)) return;
      this.advanceTo(this.now + seconds);
    }

    advanceTo(until) {
      if (!this.started || this.done || !Number.isFinite(until)) return;
      while (this.now < until && !this.done) {
        let next = Math.min(until, this.trip?.end ?? Infinity, this.plan.waves[this.wave]?.[0] ?? Infinity);
        if (!this.closed) next = Math.min(next, this.plan.close);
        if (this.doorUntil > this.now) next = Math.min(next, this.doorUntil);
        for (const line of this.waiting) for (const person of line) next = Math.min(next, person.deadline);
        this.now = next;
        this.receive();
        // A car opening at the exact deadline can still pick the passenger up.
        if (this.trip && this.trip.end <= next) this.stop();
        this.closed = next >= this.plan.close;
        this.expire();
        if (this.wave === this.plan.waves.length && !this.riders.length && !this.waitingCount) {
          this.done = true;
          this.pending.length = 0;
          this.trip = null;
        } else {
          this.depart();
        }
      }
    }

    fork() {
      // Rider records are immutable. All mutable queues are copied for predictions.
      return Object.assign(Object.create(Shift.prototype),this,{
        waiting:this.waiting.map(line=>line.slice()),pending:this.pending.slice(),
        zones:this.zones.slice(),riders:this.riders.slice(),losses:this.losses.slice(),log:[],commands:[]
      });
    }
    project(extra,mode='all') {
      const s=this.fork();
      if(extra&&!s.request(extra,mode)) return null;
      while(!s.done&&(s.trip||s.pending.length)) {
        const until=s.trip?.end??s.doorUntil;
        s.advanceTo(until);
      }
      return s;
    }
    recommend(mode='all') {
      if(this.done||this.pending.length>=5) return null;
      const base=this.project();
      let best=-Infinity, choice=null;
      for(let f=1;f<=5;f++) {
        const s=this.project(f,mode);
        if(!s||s.log.length<=base.log.length) continue;
        const stop=s.log.at(-1);
        if(!stop.in&&!stop.out) continue;
        const need=s.riders.filter(p=>p.from===f&&!base.riders.includes(p))
          .reduce((sum,p)=>sum+24/Math.max(1,p.deadline-s.now),0);
        const value=stop.out*5+stop.in*2+need-(s.now-base.now)*.5;
        if(value>best) {best=value;choice=f;}
      }
      return choice;
    }
    report() {
      const wait=this.delivered?+(this.waitTime/this.delivered).toFixed(1):0;
      const load=Math.round(25*this.effective/Math.max(1,this.distance));
      const {goal,target,quota,total}=this.plan;
      const value={streak:this.best,rush:this.rush,empty:this.empty,wait,load}[goal];
      const bonus=goal==='empty'||goal==='wait'?value<=target:value>=target;
      const stars=this.delivered>=quota?1+Number(bonus)+Number(this.delivered===total):0;
      return {delivered:this.delivered,left:this.left,score:this.score,best:this.best,
        wait,load,empty:this.empty,rush:this.rush,quick:this.quick,stars,bonus,value};
    }
    save() { return {index:this.index,date:this.date,now:this.now,commands:this.commands}; }
    static restore(data) {
      if(!data||!Number.isInteger(data.index)||data.index<0||data.index>count||
        !/^\d{4}-\d{2}-\d{2}$/.test(data.date)||typeof data.date!=='string'||
        !Number.isFinite(data.now)||data.now<0||data.now>86400||
        !Array.isArray(data.commands)||data.commands.length>4096) return null;
      const s=new Shift(data.index,data.date);
      for(const command of data.commands) {
        if(!Array.isArray(command)||command.length!==3) return null;
        const [at,f,m]=command;
        if(!Number.isFinite(at)||at<s.now||at>data.now||(!s.started&&at!==0)) return null;
        s.advanceTo(at);
        if(!(f===0?s.cancel(m):s.request(f,m))) return null;
      }
      if(!s.started&&data.now) return null;
      s.advanceTo(data.now);
      return s;
    }
  }
  window.ElevatorDispatch={Shift,count,today,modes,marks,planFor};
})();
