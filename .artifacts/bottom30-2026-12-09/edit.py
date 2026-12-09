from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[2]
BACK=Path(__file__).parent/'before'
def read(p): return (ROOT/p).read_text(encoding='utf-8')
def write(p,s):
    f=ROOT/p; b=BACK/p
    if f.exists() and not b.exists():
        b.parent.mkdir(parents=True,exist_ok=True); b.write_bytes(f.read_bytes())
    f.parent.mkdir(parents=True,exist_ok=True); f.write_text(s,encoding='utf-8',newline='\n')
def patch(p,a,b):
    s=read(p)
    if a not in s: raise ValueError(f'Missing anchor {p}: {a[:100]}')
    write(p,s.replace(a,b))

# Variable, budget-aware opponents. A supplied neutral RNG retains the lesson game.
p='games/attic-auction/auction.js'
patch(p,'const fresh = () => ({','const fresh = (random = () => .5) => ({\n    temperament: [0, 4 * (Math.floor(random() * 5) - 2), 4 * (Math.floor(random() * 5) - 2)],')
patch(p,'lot.base + premiums[actor - 1][lot.type]','lot.base + premiums[actor - 1][lot.type] + (s.temperament?.[actor] || 0)')
patch('games/attic-auction/room.js','Auction.fresh()','Auction.fresh(Math.random)')

# Chained aerial takedowns create a reason to manoeuvre offensively; bombs do not farm the chain.
p='games/paper-flight/engine.js'
patch(p,"this.mode = 'playing'; this.score = 0;", "this.mode = 'playing'; this.combo = 0; this.comboTime = 0; this.score = 0;")
patch(p,'enemy.dead = true; this.score += enemy.value; this.kills++;', '''enemy.dead = true;
      if (drops) { this.combo = this.comboTime > 0 ? this.combo + 1 : 1; this.comboTime = 2.6; }
      const value = enemy.value * (drops ? Math.min(3, 1 + Math.floor(this.combo / 5)) : 1);
      this.score += value; this.kills++;''')
patch(p,"heavy: enemy.type === 'heavy', value: enemy.value", "heavy: enemy.type === 'heavy', value")
patch(p,'p.lives--; p.invincible = 2;', 'this.combo = 0; this.comboTime = 0; p.lives--; p.invincible = 2;')
patch(p,'this.time += dt;', 'this.time += dt; this.comboTime = Math.max(0, this.comboTime - dt);')
patch(p,'item.age += dt; item.y += 68 * dt;', '''item.age += dt; item.y += 68 * dt;
        const distance = Math.hypot(p.x - item.x, p.y - item.y);
        if (distance > 1 && distance < 95) {
          const reach = Math.min(distance, 145 * dt);
          item.x += (p.x - item.x) / distance * reach;
          item.y += (p.y - item.y) / distance * reach;
        }''')

# A collision-aware steering preview makes reverse parking learnable.
p='games/old-driver/engine.js'
patch(p,'  class Game {','''  function trajectory(car, level, direction = car.lastDirection || 1) {
    const ghost = {...car}, points = [{x:car.x,y:car.y,blocked:false}];
    for (let i=0;i<28;i++) {
      const step=direction*4, turn=step/40*Math.tan(car.steer);
      ghost.x+=Math.cos(ghost.angle+turn/2)*step;
      ghost.y+=Math.sin(ghost.angle+turn/2)*step;
      ghost.angle=angleDiff(ghost.angle+turn,0);
      const blocked=collision(ghost,level);
      points.push({x:ghost.x,y:ghost.y,blocked});
      if(blocked)break;
    }
    return points;
  }
  class Game {''')
patch(p,'levels, Game, corners','levels, Game, trajectory, corners')
patch('games/old-driver/game.js','    drawCar(game.car, true);', '''    if (game.status === 'playing' || game.status === 'ready') {
      const preview=E.trajectory(game.car,game.level,input().throttle || game.car.lastDirection);
      ctx.setLineDash([5,5]); path(preview.map(p=>[p.x,p.y]),preview.at(-1).blocked?'#ac7d65':'#6b896e',2); ctx.setLineDash([]);
      const tip=preview.at(-1); if(tip.blocked){path([[tip.x-5,tip.y-5],[tip.x+5,tip.y+5]],'#ac7d65',2);path([[tip.x+5,tip.y-5],[tip.x-5,tip.y+5]],'#ac7d65',2);}
    }
    drawCar(game.car, true);''')

# Balanced prompt decks prevent a run from being dominated by one familiar direction.
p='games/reverse-command/engine.js'
patch(p,'const choices=items.filter(item=>item.id!==game.current?.id);\n  const chosen=choices[Math.min(choices.length-1,Math.floor(random()*choices.length))];', '''game.bags ??= {};
  let bag=game.bags[type];
  if(!bag?.length){
    bag=items.slice();
    for(let i=bag.length-1;i>0;i--){const j=Math.min(i,Math.max(0,Math.floor(random()*(i+1))));[bag[i],bag[j]]=[bag[j],bag[i]];}
    if(bag.at(-1).id===game.current?.id)[bag[0],bag[bag.length-1]]=[bag[bag.length-1],bag[0]];
    game.bags[type]=bag;
  }
  const chosen=bag.pop();''')

# A recoverable suspicion meter now rewards taking and safely ending warning-time risks.
p='games/office-slacker/engine.js'
patch(p,'this.visitCaught = false;', 'this.visitCaught = false; this.riskTime = 0;')
patch(p,"this.dodges++; events.push('dodge');", "this.dodges++; if(this.riskTime>=300)this.score+=Math.min(50,20+Math.floor(this.riskTime/100)*2); this.riskTime=0; events.push('dodge');")
patch(p,'this.chain += dt; this.slackTime += dt;', "this.chain += dt; this.slackTime += dt;\n        if(this.phase==='approach'||this.phase==='turn')this.riskTime+=dt;")

# Thin towers remain controllable: speed responds to the surviving landing surface.
p='games/paper-stack/engine.js'
patch(p,'const speed=Math.min(265,105+game.score*4.1);', '''const top=game.blocks[game.blocks.length-1];
    const room=game.active.axis==='x'?top.w:top.d;
    const speed=Math.min(265,105+game.score*4.1)*Math.max(.42,Math.min(1,Math.sqrt(room/SIZE)));''')

# Urgent deliveries pay more; acceleration is capped, so a long stalled frame is not a loss.
p='games/parcel-sorter/game.js'
patch(p,'const points = 10 * this.multiplier;', 'const points = (10 + (p.x >= .72 ? 5 : 0)) * this.multiplier;')
patch(p,'Math.min(dt, this.remaining)','Math.min(dt, .1, this.remaining)')
patch(p,"this.status = 'running'; this.spawn(.15);", "this.status = 'running'; this.spawn(.15); this.spawnClock = -this.config.interval * .35;")

# Accept a small anticipatory catch, without expanding the late window or rewarding spam.
p='games/paper-juggler/engine.js'
patch(p,"if (ball.from === side || !JugglingAct.inZone(ball)) continue;", "if (ball.from === side || ball.phase !== 'flight' || ball.age < ball.duration - .075 || ball.age >= ball.duration + ball.window) continue;")
patch(p,'if (this.ended) return;\n    for (const ball', 'if (this.ended || !Number.isFinite(dt) || dt <= 0) return;\n    dt = Math.min(dt, .1);\n    for (const ball')

# Skilled streaks shorten downtime and favour fish absent from this trip's collection.
p='games/one-cast/engine.js'
patch(p,"this.state='idle'; this.elapsed=0;", "this.seen={}; this.state='idle'; this.elapsed=0;")
patch(p,'this.wait=1800+this.sample()*2600;', 'this.wait=(1800+this.sample()*2600)*Math.max(.55,1-this.streak*.05);')
patch(p,"f.chance*(perfect && ['rare','legendary'].includes(f.rarity)?2:1)", "f.chance*(perfect && ['rare','legendary'].includes(f.rarity)?2:1)*(perfect && this.caught>=4 && !this.seen[f.id]?3:1)")
patch(p,'this.streak++; this.caught++;', 'this.streak++; this.caught++; this.seen[fish.id]=(this.seen[fish.id]||0)+1;')

# Labels turn unfamiliar long cards into readable choices; waits show remaining public copies.
p='games/nantong-changpai/game.js'
patch(p,"A.card(card) + '</button>';", "A.card(card) + '<span class=\"face-caption\">' + esc(label(card,true)) + '</span></button>';")
patch(p,"waitCards.map(card => label(card,true)).join(' · ')", "waitCards.map(card => label(card,true)+' ×'+(4-E.view(state,0).known[card])).join(' · ')")
write('games/nantong-changpai/style.css',read('games/nantong-changpai/style.css')+'\n.card{position:relative}.face-caption{position:absolute;inset:auto 1px 2px;display:block;background:#fffdf2e8;border-radius:3px;font:600 9px/1.2 system-ui;color:#424c40;pointer-events:none}\n')
