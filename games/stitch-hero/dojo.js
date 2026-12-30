/* A bout is a short, deterministic program. The exact same event stream drives
   playback, review and the optional hint. Each half-card exists only once. */
const Dojo = (() => {
  'use strict';
  const trials = [
    ['hare',3,'111'],
    ['ox',3,'3'],
    ['fox',4,'13'],
    ['owl',4,'31'],
    ['ox',5,'5'],
    ['tiger',5,'23','20','n-'],
    ['hare',5,'131','020','-k-'],
    ['fox',5,'113','000','-nk'],
    ['owl',6,'222','000','n-h'],
    ['ox',7,'313','020','-n-'],
    ['fox',6,'213','200','k-h'],
    ['tiger',7,'1231','0020','h--k'],
    ['owl',7,'2131','0000','n-k-'],
    ['hare',8,'12212','00000','-h--n'],
    ['king',9,'3132','0200','--kh']
  ];
  // A digit marks the damage ceiling of a single window. A heavy punch takes two shields.
  function foe(i) {
    const [kind,hp,caps,heavy='',ban=''] = trials[i];
    return {kind,hp,start:i>=5?2:1,beats:[...caps].map((cap,j)=>({cap:+cap,cost:heavy[j]==='2'?2:1,ban:ban[j]||'-'}))};
  }
  const rewards={2:['odd','twins'],5:['any','fan'],9:['forge','shell']};
  function deck(i,picks) {
    const when=['block','hit'], what=['pin','mend','maul'];
    if(i>=2){when.push('first','bare');what.push('focus')}
    if(i>=3)when.push('gain');
    if(i>=4)when.push('last');
    if(i>=5){when.push('even','deflect');what.push('kick')}
    for(const code of picks){
      if(['odd','any'].includes(code))when.push(code);
      if(['twins','fan'].includes(code))what.push(code);
    }
    return {when,what,size:i<2?2:i<5?3:4};
  }
  function battle(enemy,picks,cards,record=true) {
    let hp=enemy.hp, shield=enemy.start+Number(picks.includes('shell')), charge=0, hammers=picks.includes('forge')?2:1;
    let double=true, turn=-1, step=0, peak=0, used=0;
    const events=[], beats=enemy.beats;
    function add(type,id=-1,value=0){
      if(record)events.push({type,id,value,hp,shield,charge,turn,step,hammers,double});
    }
    add('ready');
    for(turn=0;turn<beats.length;turn++){
      const {cap,cost,ban}=beats[turn];
      let room=cap;
      step=0;
      if(shield<cost){add('pierced',-1,cost-shield);break}
      shield-=cost;
      add('block',-1,cost);
      // A new trigger runs immediately. Resume the interrupted row afterwards.
      // Consume its bit BEFORE dispatch, even for blocked or exhausted effects.
      let fired=0;
      function trigger(reason){
        for(let j=0;j<cards.length && hp>0;j++){
          if(fired&(1<<j))continue;
          const [when,what]=cards[j];
          if(!what||!when)continue;
          if(reason==='base'){
            if(!(when==='block'||when==='first'&&turn===0||when==='last'&&turn===beats.length-1||
              when==='even'&&turn%2===1||when==='odd'&&turn%2===0))continue;
          }else if(reason!==when&&!(when==='any'&&(reason==='hit'||reason==='damage')))continue;
          fired|=1<<j;
          used|=1<<j;
          peak=Math.max(peak,++step);
          if(what==='twins'&&!double||what==='maul'&&!hammers){add('spent',j);continue}
          if(what==='kick'&&!shield){add('empty',j);continue}
          if(what==='fan'&&turn%2===0){add('wait',j);continue}
          if(what==='mend'||what==='twins'){
            const n=what==='mend'?1:2;
            if(n===2)double=false;
            shield+=n;
            add(what,j,n);
            trigger('gain');
          }else if(what==='focus'){
            charge=2;
            add(what,j,2);
          }else{
            if(what==='maul')hammers--;
            if(what==='kick')shield--;
            if((what==='pin'&&ban==='n')||(what==='maul'&&ban==='h')||(what==='kick'&&ban==='k')){add('repel',j);trigger('deflect');continue}
            if(!room){add('capped',j);trigger('deflect');continue}
            const power=(what==='kick'?3:what==='pin'?1:2)+charge;
            const n=Math.min(hp,power,room);
            hp-=n;
            room-=n;
            charge=0;
            add(what,j,n);
            if(hp)trigger(what==='pin'?'hit':'damage');
          }
        }
      }
      // The last shield opens a reaction window before the regular row order.
      // Spending a shield on a kick does not cause a second block.
      if(!shield)trigger('bare');
      trigger('base');
      if(hp===0){add('win');break}
      if(turn===beats.length-1)add('survive',-1,hp);
    }
    return {win:hp===0,hp,shield,turn,peak,used,events};
  }
  return {trials,foe,rewards,deck,battle};
})();
