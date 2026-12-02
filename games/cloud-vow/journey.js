(function(root){
  'use strict';
  const chapters={2:{zone:'river',story:'storyRiver',boss:'ferryman',weapon:'riverBlade',robe:'riverRobe',charm:'tideBell',puzzle:'lantern'},3:{zone:'snow',story:'storySnow',boss:'swordmaster',weapon:'frostBlade',robe:'frostRobe',charm:'moonCharm',puzzle:'ice'},4:{zone:'desert',story:'storyDesert',boss:'sandKing',weapon:'dawnBlade',robe:'desertRobe',charm:'emberCharm',puzzle:'jars'},5:{zone:'heaven',story:'storyHeaven',boss:'gatekeeper',weapon:'heavenBlade',robe:'heavenRobe',charm:'lotusCharm',puzzle:'stars'}};
  const links=[[1],[0,2,3,4],[1,5],[1,6],[1,7],[2,8,16],[3,9],[4,10],[5,11],[6,11],[7,12,17],[8,9,12,13],[10,11],[11,14],[13,15],[14],[5],[10]];
  const types=['camp','fork','battle','market','battle','puzzle','battle','choice','elite','elite','elite','fork','cache','gate','boss','exit','hermit','secret'];
  const names=['nodeCamp','nodeCrossing','nodeLeft','nodeMarket','nodeRight','nodePuzzle','nodeMiddle','nodeChoice','nodeSealA','nodeSealB','nodeSealC','nodeMeeting','nodeCache','nodeGate','nodeBoss','nodeExit','nodeHermit','nodeSecret'];
  const mapPositions=[[50,94],[50,82],[18,70],[50,70],[82,70],[18,53],[50,56],[82,56],[24,36],[50,39],[82,39],[42,23],[74,23],[50,12],[50,3],[72,3],[4,53],[96,39]];
  const items={
    moonBlade:{slot:'weapon',attack:7,trait:'none'},riverBlade:{slot:'weapon',attack:12,trait:'spirit'},frostBlade:{slot:'weapon',attack:17,trait:'pierce'},dawnBlade:{slot:'weapon',attack:22,trait:'flame'},heavenBlade:{slot:'weapon',attack:28,trait:'duet'},
    linen:{slot:'robe',hp:15,defense:3,trait:'none'},riverRobe:{slot:'robe',hp:30,defense:5,trait:'cleanse'},frostRobe:{slot:'robe',hp:50,defense:8,trait:'mirror'},desertRobe:{slot:'robe',hp:65,defense:11,trait:'vigor'},heavenRobe:{slot:'robe',hp:90,defense:14,trait:'barrier'},
    jade:{slot:'charm',mp:10,trait:'none'},tideBell:{slot:'charm',mp:18,trait:'spirit'},moonCharm:{slot:'charm',hp:25,mp:15,trait:'duet'},emberCharm:{slot:'charm',attack:6,trait:'flame'},lotusCharm:{slot:'charm',hp:45,trait:'vigor'}
  };
  const skills={cloud:{element:'wind',mp:12,power:1.55,cooldown:1,chapter:2},ember:{element:'fire',mp:14,power:1.2,cooldown:2,chapter:2},frost:{element:'water',mp:14,power:1.2,cooldown:2,chapter:2},cleave:{element:'metal',mp:22,power:.95,cooldown:2,chapter:3,all:true},mend:{element:'wood',mp:18,power:0,cooldown:2,chapter:3},sever:{element:'metal',mp:17,power:1.1,cooldown:2,chapter:4}};
  const foes={
    raider:{art:'guardian',weak:'wind',shield:2,hp:1,attack:1,cycle:['strike','ward','heavy']},fox:{art:'wisp',weak:'water',shield:2,hp:.85,attack:.85,cycle:['poison','strike','heavy']},healer:{art:'wisp',weak:'fire',shield:2,hp:.9,attack:.7,cycle:['heal','hex','strike']},duelist:{art:'guardian',weak:'water',shield:3,hp:1.15,attack:1.1,cycle:['counter','heavy','strike']},warden:{art:'guardian',weak:'fire',shield:3,hp:1.25,attack:.9,cycle:['ward','heavy','siphon']},beast:{art:'sovereign',weak:'metal',shield:3,hp:1.25,attack:1.2,cycle:['strike','poison','heavy']},
    ferryman:{art:'guardian',weak:'wind',shield:3,hp:2.5,attack:1.2,cycle:['siphon','ward','heavy','strike']},swordmaster:{art:'guardian',weak:'fire',shield:3,hp:2.8,attack:1.3,cycle:['counter','heavy','ward','strike']},sandKing:{art:'sovereign',weak:'water',shield:3,hp:3,attack:1.3,cycle:['poison','ward','heavy','siphon']},gatekeeper:{art:'sovereign',weak:'metal',shield:4,hp:3.3,attack:1.4,cycle:['ward','heavy','hex','siphon']}
  };
  const boons=['fury','spring','clarity','breaker','renewal','harmony'];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const mapState=c=>({visited:[0],cleared:[0,1,3,11],gathered:[],keys:[],claims:[],kills:0,relic:false,choice:null,puzzle:puzzleStart(c)});
  function puzzleStart(c){
    if(c===2){const cells=Array(9).fill(1);[0,2,4,7].forEach(i=>toggleLights(cells,i));return {type:'lantern',cells,moves:0};}
    if(c===3)return {type:'ice',x:0,y:4,moves:0};
    if(c===4)return {type:'jars',jars:[8,0,0],selected:null,moves:0};
    return {type:'stars',rings:[1,3,3,3],moves:0};
  }
  function stats(s){
    const j=s.journey;let hp=140+(s.level-1)*28,mp=48+(s.level-1)*7,attack=20+s.level*5,defense=2+s.level;
    for(const id of Object.values(j.gear)){const item=items[id],rank=j.upgrades[id]||0;hp+=item.hp||0;mp+=item.mp||0;attack+=(item.attack||0)+(item.slot==='weapon'?rank*3:0);defense+=(item.defense||0)+(item.slot==='robe'?rank*2:0);if(item.slot==='charm')mp+=rank*4;}
    hp+=j.talents.ward*15;defense+=j.talents.ward*2;attack+=j.talents.blade*4;mp+=j.talents.flow*8;
    if(j.trial){attack+=j.trial.boons.filter(b=>b==='fury').length*6;defense+=j.trial.boons.filter(b=>b==='spring').length*3;}
    return {hp,mp,attack,defense};
  }
  function syncStats(s,full=false){const st=stats(s),hr=s.hp/Math.max(1,s.maxHp),mr=s.mp/Math.max(1,s.maxMp);s.maxHp=st.hp;s.maxMp=st.mp;s.hp=full?st.hp:Math.min(st.hp,Math.round(hr*st.hp));s.mp=full?st.mp:Math.min(st.mp,Math.round(mr*st.mp));}
  function enter(s){
    if(s.journey||s.phase!==7||s.battle)return false;
    s.journey={version:2,chapter:2,unlocked:2,node:0,gold:120,ore:4,herbs:4,tonics:2,bag:['moonBlade','linen','jade'],gear:{weapon:'moonBlade',robe:'linen',charm:'jade'},upgrades:{},talents:{blade:0,ward:0,flow:0},points:3,loadout:['cloud','ember'],tactic:'heal',maps:Object.fromEntries([2,3,4,5].map(c=>[c,mapState(c)])),trial:null,bestTrial:0,finished:false,ending:null,seed:74139,battles:0,mercy:0,insight:0};
    s.level=Math.max(3,s.level);s.potions=Math.max(4,s.potions);s.defeated=false;place(s,2,0);syncStats(s,true);return true;
  }
  function fresh(E){const s=E.create();Object.assign(s,{started:true,companion:true,phase:7,ending:'keep',herbs:[0,1,2],runeSolved:true,puzzle:['water','wood','fire'],sword:true,victories:['wisp','guardian','sovereign'],level:3,maxHp:200,hp:200,maxMp:72,mp:72,xp:60});enter(s);return s;}
  function current(s){return s.journey.maps[s.journey.chapter];}
  function place(s,c,n){s.journey.chapter=c;s.journey.node=n;s.zone=chapters[c].zone;s.x=45;s.y=79;const m=current(s);if(!m.visited.includes(n))m.visited.push(n);}
  function available(s,n){const j=s.journey,m=current(s);if(!Number.isInteger(n)||!links[j.node].includes(n)||s.battle||j.trial)return false;if(n===14&&m.keys.length<2)return false;if(!m.cleared.includes(j.node)&&!m.visited.includes(n))return false;return true;}
  function travel(s,n){if(!available(s,n))return false;place(s,s.journey.chapter,n);return true;}
  function fastTravel(s,c,n){const j=s.journey;if(s.battle||j.trial||!chapters[c]||c>j.unlocked||!Number.isInteger(n)||!j.maps[c].visited.includes(n)||!j.maps[c].cleared.includes(n))return false;place(s,c,n);return true;}
  function rest(s){if(s.battle||s.journey.trial||s.journey.node!==0)return false;s.hp=s.maxHp;s.mp=s.maxMp;s.potions=Math.max(s.potions,2);return true;}
  function harvest(s){const j=s.journey,m=current(s),n=j.node;if(s.battle||j.trial||[0,1,3,11,13,14,15].includes(n)||m.gathered.includes(n))return false;m.gathered.push(n);if(n%2)j.herbs+=2;else j.ore+=2;return n%2?'herbs':'ore';}
  function giveItem(s,id){if(!items[id])return;if(!s.journey.bag.includes(id))s.journey.bag.push(id);}
  function resolve(s,option){
    const j=s.journey,m=current(s),n=j.node;if(s.battle||j.trial||m.cleared.includes(n))return false;
    const type=types[n];
    if(type==='choice'){if(!['mercy','insight'].includes(option))return false;m.choice=option;j[option]++;j[option==='mercy'?'herbs':'ore']+=4;s.xp+=35;}
    else if(type==='cache'){giveItem(s,chapters[j.chapter].robe);m.relic=true;j.gold+=45;}
    else if(type==='hermit'){j.points++;s.xp+=30;}
    else if(type==='secret'){j.gold+=60;j.ore+=3;giveItem(s,chapters[j.chapter].charm);}
    else if(type==='gate'){if(m.keys.length<2)return false;}
    else if(type==='exit'){if(!m.cleared.includes(14))return false;}
    else return false;
    m.cleared.push(n);return true;
  }
  function advance(s){const j=s.journey;if(s.battle||j.trial||j.node!==15||!current(s).cleared.includes(14)||j.chapter>=5)return false;const first=!current(s).cleared.includes(15);if(first)current(s).cleared.push(15);j.unlocked=Math.max(j.unlocked,j.chapter+1);place(s,j.chapter+1,0);if(first){s.potions+=2;j.herbs+=2;}syncStats(s,true);return true;}
  function finish(s,choice){const j=s.journey;if(s.battle||j.trial||j.chapter!==5||j.node!==15||!current(s).cleared.includes(14)||j.finished||!['human','free'].includes(choice))return false;j.finished=true;j.ending=choice==='human'?(j.mercy>=2?'together':'keeper'):(j.insight>=2?'dawn':'wanderer');current(s).cleared.push(15);return true;}
  function xpCost(s){return 90+s.level*45;}
  function cultivate(s){const j=s.journey;if(s.battle||j.trial||s.level>=12||s.xp<xpCost(s))return false;s.xp-=xpCost(s);s.level++;j.points++;syncStats(s,true);return true;}
  function talent(s,id){const j=s.journey;if(s.battle||j.trial||!Object.hasOwn(j.talents,id)||j.points<1||j.talents[id]>=5)return false;j.points--;j.talents[id]++;syncStats(s);return true;}
  function respec(s){const j=s.journey;if(s.battle||j.trial)return false;j.points+=Object.values(j.talents).reduce((a,b)=>a+b,0);j.talents={blade:0,ward:0,flow:0};syncStats(s);return true;}
  function equip(s,id){const j=s.journey;if(s.battle||j.trial||!items[id]||!j.bag.includes(id))return false;j.gear[items[id].slot]=id;syncStats(s);return true;}
  function forgeCost(s,id){const rank=s.journey.upgrades[id]||0;return {gold:45+rank*45,ore:2+rank*2};}
  function forge(s,id){const j=s.journey,cost=forgeCost(s,id);if(s.battle||j.trial||j.node!==0||!j.bag.includes(id)||(j.upgrades[id]||0)>=3||j.gold<cost.gold||j.ore<cost.ore)return false;j.gold-=cost.gold;j.ore-=cost.ore;j.upgrades[id]=(j.upgrades[id]||0)+1;syncStats(s);return true;}
  function loadSkill(s,id,slot){const j=s.journey;if(s.battle||j.trial||!skills[id]||skills[id].chapter>j.unlocked||![0,1].includes(slot))return false;const other=1-slot;if(j.loadout[other]===id)[j.loadout[slot],j.loadout[other]]=[j.loadout[other],j.loadout[slot]];else j.loadout[slot]=id;return true;}
  function buy(s,id){const j=s.journey;if(s.battle||j.trial||![0,3].includes(j.node))return false;const cost={potion:25,tonic:30,ore:20,herbs:15}[id];if(!cost||j.gold<cost)return false;j.gold-=cost;if(id==='potion')s.potions++;else j[id==='tonic'?'tonics':id]++;return true;}
  function craft(s,id){const j=s.journey;if(s.battle||j.trial||j.node!==0)return false;if(id==='potion'&&j.herbs>=2){j.herbs-=2;s.potions++;return true;}if(id==='tonic'&&j.herbs>=1&&j.ore>=1){j.herbs--;j.ore--;j.tonics++;return true;}return false;}
  function consume(s,id){if(s.battle||s.journey.trial)return false;if(id==='potion'&&s.potions>0&&s.hp<s.maxHp){s.potions--;s.hp=Math.min(s.maxHp,s.hp+100);return true;}if(id==='tonic'&&s.journey.tonics>0&&s.mp<s.maxMp){s.journey.tonics--;s.mp=Math.min(s.maxMp,s.mp+45);return true;}return false;}
  function claim(s,id){const j=s.journey,m=current(s);if(s.battle||j.trial||j.node!==0||m.claims.includes(id))return false;if(id==='hunt'&&m.kills>=3){j.gold+=70;s.xp+=60;}else if(id==='medicine'&&j.herbs>=4){j.herbs-=4;s.potions+=3;s.xp+=55;}else if(id==='relic'&&m.relic){giveItem(s,chapters[j.chapter].charm);j.points++;j.gold+=50;}else return false;m.claims.push(id);return true;}
  function toggleLights(cells,i){const x=i%3,y=Math.floor(i/3);for(const [dx,dy]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<3&&yy>=0&&yy<3)cells[yy*3+xx]^=1;}}
  const iceWalls=[[2,0],[3,3],[2,3],[1,3],[1,2],[4,3]],iceGoal=[3,2];
  function puzzle(s,value){const j=s.journey,m=current(s),p=m.puzzle;if(s.battle||j.trial||j.node!==5||m.cleared.includes(5))return false;let solved=false;
    if(p.type==='lantern'){if(!Number.isInteger(value)||value<0||value>8)return false;toggleLights(p.cells,value);solved=p.cells.every(Boolean);}
    if(p.type==='ice'){const dir={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[value];if(!dir)return false;let x=p.x,y=p.y;while(true){const nx=x+dir[0],ny=y+dir[1];if(nx<0||nx>4||ny<0||ny>4||iceWalls.some(([a,b])=>a===nx&&b===ny))break;x=nx;y=ny;}if(x===p.x&&y===p.y)return false;p.x=x;p.y=y;solved=x===iceGoal[0]&&y===iceGoal[1];}
    if(p.type==='jars'){if(!Number.isInteger(value)||value<0||value>2)return false;if(p.selected===null){p.selected=value;return true;}if(value===p.selected){p.selected=null;return true;}const amount=Math.min(p.jars[p.selected],[8,5,3][value]-p.jars[value]);if(!amount){p.selected=null;return false;}p.jars[p.selected]-=amount;p.jars[value]+=amount;p.selected=null;solved=p.jars[0]===4&&p.jars[1]===4;}
    if(p.type==='stars'){if(!Number.isInteger(value)||value<0||value>3)return false;p.rings[value]=(p.rings[value]+1)%4;p.rings[(value+1)%4]=(p.rings[(value+1)%4]+1)%4;solved=p.rings.every((x,i)=>x===[0,1,2,3][i]);}
    p.moves++;if(solved){m.cleared.push(5);j.ore+=3;s.xp+=45;return 'solved';}return true;
  }
  function resetPuzzle(s){if(s.battle||s.journey.trial||s.journey.node!==5||current(s).cleared.includes(5))return false;current(s).puzzle=puzzleStart(s.journey.chapter);return true;}
  function trait(s,name){return Object.values(s.journey.gear).some(id=>items[id].trait===name);}
  function rand(j){j.seed=(Math.imul(j.seed,1664525)+1013904223)>>>0;return j.seed/4294967296;}
  function squad(c,node){if(node===14)return [chapters[c].boss,c===2?'healer':c===3?'warden':c===4?'fox':'healer'];const sets={2:[['raider','fox'],['raider','healer'],['fox','raider'],['duelist','healer'],['warden','fox'],['beast','raider']],3:[['warden','fox'],['duelist','healer'],['beast','fox'],['warden','duelist'],['duelist','healer'],['beast','warden']],4:[['fox','beast'],['raider','healer'],['duelist','fox'],['beast','fox','healer'],['warden','duelist'],['beast','raider','fox']],5:[['duelist','warden'],['healer','beast'],['warden','fox'],['duelist','healer','warden'],['beast','fox','healer'],['warden','duelist','fox']]};return sets[c][[2,4,6,8,9,10].indexOf(node)]||[];}
  function makeEnemy(kind,c,index,elite){const f=foes[kind],hp=Math.round((115+c*28)*f.hp*(elite?1.2:1));return {kind,hp,maxHp:hp,attack:Math.round((15+c*5)*f.attack),shield:f.shield,maxShield:f.shield,weak:f.weak,burn:0,slow:0,stagger:0,offset:index,boss:['ferryman','swordmaster','sandKing','gatekeeper'].includes(kind)};}
  function startBattle(s){const j=s.journey,m=current(s),n=j.node;if(s.battle||j.trial||m.cleared.includes(n)||!['battle','elite','boss'].includes(types[n]))return false;return makeBattle(s,squad(j.chapter,n),j.chapter,types[n]!=='battle',n);}
  function makeBattle(s,kinds,c,elite,node){s.battle={kind:'journey',enemies:kinds.map((k,i)=>makeEnemy(k,c,i,elite)),round:1,focus:trait(s,'duet')?1:0,target:0,cooldowns:{},poison:0,qi:3,log:[],result:null,node,chapter:s.journey.chapter,trial:!!s.journey.trial};return true;}
  function intent(enemy,b){if(enemy.hp<=0)return 'fallen';if(enemy.stagger>0)return 'stagger';if(enemy.boss&&enemy.hp<=enemy.maxHp/2&&b.round%2===0)return 'heavy';const cycle=foes[enemy.kind].cycle;return cycle[(b.round-1+enemy.offset)%cycle.length];}
  function target(s,index){if(!s.battle||s.battle.kind!=='journey'||s.battle.result||!Number.isInteger(index)||!s.battle.enemies[index]||s.battle.enemies[index].hp<=0)return false;s.battle.target=index;return true;}
  function tactic(s,id){if(!['heal','break','strike'].includes(id)||s.battle?.result)return false;s.journey.tactic=id;return true;}
  function log(b,key,values={}){b.log.push({key,values});}
  function hit(s,e,power,element,breakPower=0){const b=s.battle;if(e.hp<=0)return 0;breakPower+=(s.journey.trial?.boons.filter(x=>x==='breaker').length||0);const weak=element===e.weak,shielded=e.shield>0;let broken=false;
    if(shielded&&(weak||breakPower)){e.shield=Math.max(0,e.shield-((weak?2:breakPower)+(weak?(s.journey.trial?.boons.filter(x=>x==='breaker').length||0):0)));if(e.shield===0){e.stagger=1;b.focus=Math.min(5,b.focus+1);broken=true;log(b,'jBroken',{name:e.kind});}}
    let damage=Math.round(power*(shielded&&!broken?.55:e.shield===0?1.3:1));if(weak)damage=Math.round(damage*1.15);
    e.hp=Math.max(0,e.hp-damage);return damage;
  }
  function actionAllowed(s,action){const b=s.battle,j=s.journey;if(!b||b.kind!=='journey'||b.result)return false;if(['attack','guard','flee'].includes(action))return true;if(action==='duet')return b.focus>=5;if(action==='potion')return s.potions>0&&s.hp<s.maxHp;if(action==='tonic')return j.tonics>0&&s.mp<s.maxMp;if(skills[action])return j.loadout.includes(action)&&s.mp>=skills[action].mp&&!(b.cooldowns[action]>0);return false;}
  function act(s,action){if(!actionAllowed(s,action))return {ok:false};const b=s.battle,j=s.journey,st=stats(s);b.log=[];let total=0;const guarded=action==='guard';
    if(action==='flee'){b.result='fled';log(b,'jFled');return {ok:true,result:'fled',damage:0};}
    for(const id of Object.keys(b.cooldowns))b.cooldowns[id]=Math.max(0,b.cooldowns[id]-1);
    let chosen=b.enemies[b.target];if(!chosen||chosen.hp<=0){b.target=b.enemies.findIndex(e=>e.hp>0);chosen=b.enemies[b.target];}
    const counters=chosen&&intent(chosen,b)==='counter'&&chosen.shield>0;
    if(action==='attack'){total=hit(s,chosen,st.attack,'none',trait(s,'pierce')?1:0);s.mp=Math.min(s.maxMp,s.mp+5+(trait(s,'spirit')?3:0));}
    if(skills[action]){const sk=skills[action];s.mp-=sk.mp;b.cooldowns[action]=sk.cooldown;if(action==='mend'){s.hp=Math.min(s.maxHp,s.hp+65+j.talents.flow*5);b.poison=0;log(b,'jMend');}else{const targets=sk.all?b.enemies:[chosen];for(const e of targets){total+=hit(s,e,st.attack*sk.power,sk.element,action==='sever'?2:0);if(action==='ember'&&e.hp>0)e.burn=3;if(action==='frost'&&e.hp>0)e.slow=1;}}}
    if(action==='duet'){b.focus=0;total=hit(s,chosen,st.attack*(trait(s,'duet')?3.6:3),'none',3);s.hp=Math.min(s.maxHp,s.hp+30);}
    if(guarded){s.mp=Math.min(s.maxMp,s.mp+14+j.talents.flow*2);b.poison=Math.max(0,b.poison-1);log(b,'jGuard');}
    if(action==='potion'){s.potions--;s.hp=Math.min(s.maxHp,s.hp+100);log(b,'jPotion');}
    if(action==='tonic'){j.tonics--;s.mp=Math.min(s.maxMp,s.mp+45);log(b,'jTonic');}
    if(total){log(b,'jHit',{n:total});if(trait(s,'flame')&&chosen.hp>0)chosen.burn=Math.max(2,chosen.burn);}
    if(action!=='duet'&&!['potion','tonic'].includes(action))b.focus=Math.min(5,b.focus+1);
    if(counters&&chosen.hp>0&&chosen.shield>0&&total>0){let d=Math.max(1,Math.round(chosen.attack*.7)-st.defense);if(trait(s,'barrier')&&b.round<=2)d=Math.ceil(d*.5);s.hp=Math.max(0,s.hp-d);log(b,'jCounter',{n:d});}
    // The companion spends a visible resource; changing her tactic never grants an extra action.
    if(s.hp>0&&b.qi>0){const alive=b.enemies.find(e=>e.hp>0&&e.shield>0)||b.enemies.find(e=>e.hp>0);
      if(j.tactic==='heal'&&s.hp<s.maxHp*.78){b.qi--;const amount=24+j.talents.flow*3+(trait(s,'vigor')?12:0);s.hp=Math.min(s.maxHp,s.hp+amount);log(b,'jPartnerHeal',{n:amount});}
      else if(j.tactic==='break'&&alive){b.qi--;hit(s,alive,0,'none',1);log(b,'jPartnerBreak');}
      else if(j.tactic==='strike'&&alive){b.qi--;const amount=hit(s,alive,st.attack*.45,'wood');log(b,'jPartnerHit',{n:amount});}
    }
    for(const e of b.enemies)if(e.hp>0&&e.burn>0){const d=11+j.talents.blade*2+(trait(s,'flame')?5:0);e.hp=Math.max(0,e.hp-d);e.burn--;log(b,'jBurn',{n:d});}
    if(s.hp<=0){b.result='lost';log(b,'jLost');}
    else if(b.enemies.every(e=>e.hp===0))win(s);
    else{
      for(const e of b.enemies){if(e.hp<=0)continue;const move=intent(e,b);if(move==='stagger'){e.stagger--;continue;}let damage=0;
        if(move==='heal'){const amount=22+j.chapter*3;for(const ally of b.enemies)if(ally.hp>0)ally.hp=Math.min(ally.maxHp,ally.hp+amount);log(b,'jEnemyHeal');}
        else if(move==='ward'){e.shield=Math.min(e.maxShield,e.shield+2);log(b,'jEnemyWard');}
        else if(move==='counter'){e.shield=Math.min(e.maxShield,e.shield+1);}
        else{damage=Math.max(3,Math.round(e.attack*(move==='heavy'?2.3:move==='hex'?.65:1))-st.defense);if(e.slow){damage=Math.ceil(damage*.5);e.slow=0;}if(guarded)damage=Math.ceil(damage*.28);if(trait(s,'barrier')&&b.round<=2)damage=Math.ceil(damage*.5);s.hp=Math.max(0,s.hp-damage);log(b,'jEnemyHit',{name:e.kind,n:damage});
          if(move==='poison'&&!guarded&&!trait(s,'cleanse'))b.poison=3;
          if(move==='siphon')s.mp=Math.max(0,s.mp-(guarded?3:10));
          if(move==='hex'&&!guarded)b.focus=Math.max(0,b.focus-1);
          if(guarded&&trait(s,'mirror'))e.hp=Math.max(0,e.hp-8);
        }
        if(s.hp===0)break;
      }
      if(b.poison&&s.hp>0){const d=guarded?3:9;s.hp=Math.max(0,s.hp-d);b.poison--;log(b,'jPoison',{n:d});}
      if(s.hp===0){b.result='lost';log(b,'jLost');}
      else if(b.enemies.every(e=>e.hp===0))win(s);
      else{b.round++;if(b.round%2===0)b.qi=Math.min(3,b.qi+1);if(trait(s,'spirit'))s.mp=Math.min(s.maxMp,s.mp+2);if(j.trial?.boons.includes('renewal'))s.hp=Math.min(s.maxHp,s.hp+6*j.trial.boons.filter(x=>x==='renewal').length);if(j.trial?.boons.includes('clarity'))s.mp=Math.min(s.maxMp,s.mp+3*j.trial.boons.filter(x=>x==='clarity').length);if(j.trial?.boons.includes('harmony')&&b.round%3===0)b.focus=Math.min(5,b.focus+j.trial.boons.filter(x=>x==='harmony').length);}
    }
    if(!b.result&&b.enemies[b.target].hp<=0)b.target=b.enemies.findIndex(e=>e.hp>0);
    b.log=b.log.slice(-7);return {ok:true,damage:total,result:b.result};
  }
  function win(s){const b=s.battle,j=s.journey;b.result='won';j.battles++;
    const xp=45+j.chapter*12+(b.enemies.some(e=>e.boss)?80:0),gold=28+j.chapter*10;
    if(b.trial){j.trial.bankXp+=xp;j.trial.bankGold+=gold;j.bestTrial=Math.max(j.bestTrial,j.trial.floor);const pool=[...boons];j.trial.offer=[];for(let i=0;i<3;i++)j.trial.offer.push(pool.splice(Math.floor(rand(j)*pool.length),1)[0]);}
    else{const m=current(s);if(!m.cleared.includes(b.node)){m.cleared.push(b.node);m.kills++;s.xp+=xp;j.gold+=gold;j.ore+=types[b.node]==='elite'?3:1;j.herbs++;if(types[b.node]==='elite')m.keys.push(b.node);if(types[b.node]==='boss')giveItem(s,chapters[j.chapter].weapon);}}
    if(trait(s,'vigor'))s.hp=Math.min(s.maxHp,s.hp+25);log(b,'jWin',{n:xp,gold});
  }
  function leaveBattle(s){const b=s.battle,j=s.journey;if(!b||b.kind!=='journey'||!b.result)return false;
    if(b.result==='lost'||b.result==='fled'){if(j.trial){cashOut(s,b.result==='lost'?.5:1,true);}place(s,j.chapter,0);s.hp=Math.round(s.maxHp*.7);s.mp=Math.round(s.maxMp*.7);s.potions=Math.max(2,s.potions);}
    s.battle=null;return true;
  }
  function startTrial(s){const j=s.journey;if(s.battle||j.trial||j.node!==0)return false;j.trial={floor:1,bankGold:0,bankXp:0,boons:[],offer:[]};syncStats(s,true);return trialBattle(s);}
  function trialBattle(s){const j=s.journey,tr=j.trial;if(!tr||s.battle||tr.offer.length)return false;const kinds=['raider','fox','healer','duelist','warden','beast'];const list=Array.from({length:tr.floor%3===0?3:2},()=>kinds[Math.floor(rand(j)*kinds.length)]);if(tr.floor%5===0)list[0]=chapters[Math.min(5,j.chapter)].boss;return makeBattle(s,list,j.chapter+(tr.floor-1)*.45,true,-1);}
  function chooseBoon(s,id){const tr=s.journey.trial;if(!tr||s.battle||!tr.offer.includes(id))return false;tr.boons.push(id);tr.offer=[];tr.floor++;if(id==='spring'){s.hp=Math.min(s.maxHp,s.hp+Math.round(s.maxHp*.3));}if(id==='clarity')s.mp=s.maxMp;syncStats(s);return true;}
  function cashOut(s,ratio=1,internal=false){const j=s.journey,tr=j.trial;if(!tr||s.battle&&!internal)return false;s.xp+=Math.floor(tr.bankXp*ratio);j.gold+=Math.floor(tr.bankGold*ratio);j.trial=null;syncStats(s);place(s,j.chapter,0);return true;}
  function restore(raw,E){try{const s=typeof raw==='string'?JSON.parse(raw):structuredClone(raw);if(!s?.journey)return E.restore(s);const j=s.journey,int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b,arr=(x,a,b)=>Array.isArray(x)&&x.every(v=>int(v,a,b))&&new Set(x).size===x.length;
    if(j.version!==2||s.phase!==7||!s.started||!s.companion||!['keep','free'].includes(s.ending)||!int(s.level,1,12)||!int(s.xp,0,1e8)||!int(s.potions,0,100000)||!int(j.chapter,2,5)||!int(j.unlocked,j.chapter,5)||!int(j.node,0,17))return null;
    if(['gold','ore','herbs','tonics','points','bestTrial','battles','mercy','insight','seed'].some(k=>!int(j[k],0,4294967295)))return null;
    if(!Array.isArray(j.bag)||j.bag.length>20||j.bag.some(id=>!items[id])||new Set(j.bag).size!==j.bag.length)return null;
    if(!j.gear||['weapon','robe','charm'].some(slot=>!j.bag.includes(j.gear[slot])||items[j.gear[slot]].slot!==slot))return null;
    if(!j.upgrades||Object.entries(j.upgrades).some(([id,n])=>!j.bag.includes(id)||!int(n,0,3)))return null;
    if(!j.talents||['blade','ward','flow'].some(id=>!int(j.talents[id],0,5)))return null;
    if(!Array.isArray(j.loadout)||j.loadout.length!==2||new Set(j.loadout).size!==2||j.loadout.some(id=>!skills[id]||skills[id].chapter>j.unlocked)||!['heal','break','strike'].includes(j.tactic))return null;
    if(typeof j.finished!=='boolean'||j.finished&&!['together','keeper','dawn','wanderer'].includes(j.ending)||!j.finished&&j.ending!==null)return null;
    for(const c of [2,3,4,5]){const m=j.maps?.[c];if(!m||!arr(m.visited,0,17)||!arr(m.cleared,0,17)||!arr(m.gathered,0,17)||!arr(m.keys,8,10)||!int(m.kills,0,7)||typeof m.relic!=='boolean'||![null,'mercy','insight'].includes(m.choice)||!Array.isArray(m.claims)||m.claims.some(x=>!['hunt','medicine','relic'].includes(x))||new Set(m.claims).size!==m.claims.length)return null;const p=m.puzzle;if(!p||p.type!==chapters[c].puzzle||!int(p.moves,0,1e7))return null;if(c===2&&(!Array.isArray(p.cells)||p.cells.length!==9||p.cells.some(x=>x!==0&&x!==1)))return null;if(c===3&&(!int(p.x,0,4)||!int(p.y,0,4)||iceWalls.some(([x,y])=>p.x===x&&p.y===y)))return null;if(c===4&&(!Array.isArray(p.jars)||p.jars.length!==3||p.jars.some((x,i)=>!int(x,0,[8,5,3][i]))||p.jars.reduce((a,b)=>a+b,0)!==8||p.selected!==null&&!int(p.selected,0,2)))return null;if(c===5&&(!Array.isArray(p.rings)||p.rings.length!==4||p.rings.some(x=>!int(x,0,3))))return null;}
    if(!current(s).visited.includes(j.node)||s.zone!==chapters[j.chapter].zone)return null;
    if(j.trial){const tr=j.trial;if(!int(tr.floor,1,1000)||!int(tr.bankGold,0,1e8)||!int(tr.bankXp,0,1e8)||!Array.isArray(tr.boons)||tr.boons.length>1000||tr.boons.some(x=>!boons.includes(x))||!Array.isArray(tr.offer)||![0,3].includes(tr.offer.length)||tr.offer.some(x=>!boons.includes(x)))return null;}
    const st=stats(s);if(s.maxHp!==st.hp||s.maxMp!==st.mp||!int(s.hp,0,s.maxHp)||!int(s.mp,0,s.maxMp)||!Number.isFinite(s.x)||!Number.isFinite(s.y)||s.x<3||s.x>97||s.y<48||s.y>92)return null;
    if(s.battle){const b=s.battle;if(b.kind!=='journey'||!Array.isArray(b.enemies)||b.enemies.length<1||b.enemies.length>3||!int(b.round,1,1e7)||!int(b.focus,0,5)||!int(b.qi,0,3)||!int(b.poison,0,3)||!int(b.target,0,b.enemies.length-1)||![null,'won','lost','fled'].includes(b.result)||typeof b.trial!=='boolean'||b.trial!==!!j.trial)return null;for(const e of b.enemies)if(!foes[e.kind]||!int(e.hp,0,e.maxHp)||!int(e.maxHp,1,100000)||!int(e.attack,1,10000)||!int(e.shield,0,e.maxShield)||!int(e.maxShield,1,6)||!['wind','water','fire','metal'].includes(e.weak)||!int(e.burn,0,3)||!int(e.slow,0,1)||!int(e.stagger,0,1)||!int(e.offset,0,2)||typeof e.boss!=='boolean')return null;if(!b.cooldowns||Object.entries(b.cooldowns).some(([id,n])=>!skills[id]||!int(n,0,3)))return null;if(!Array.isArray(b.log)||b.log.length>8)return null;if(b.result==='won'&&!b.enemies.every(e=>e.hp===0)||b.result==='lost'&&s.hp!==0||!b.result&&(s.hp===0||b.enemies.every(e=>e.hp===0)))return null;}
    else if(s.hp===0)return null;
    return s;
  }catch{return null;}}
  const api={chapters,links,types,names,mapPositions,items,skills,foes,boons,iceWalls,iceGoal,stats,enter,fresh,current,available,travel,fastTravel,rest,harvest,resolve,advance,finish,xpCost,cultivate,talent,respec,equip,forgeCost,forge,loadSkill,buy,craft,consume,claim,puzzle,resetPuzzle,startBattle,intent,target,tactic,actionAllowed,act,leaveBattle,startTrial,chooseBoon,trialBattle,cashOut,restore};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;root.CloudJourney=api;
})(typeof globalThis!=='undefined'?globalThis:window);


