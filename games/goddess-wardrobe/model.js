'use strict';
const Studio = (() => {
  // Stable slot + index IDs. Append designs, do not renumber persisted looks.
  const groups = {
    fashion: ['dress','top','skirt','pants','coat','look'],
    beauty: ['face','skin','eyes','iris','brow','lips','makeup','detail'],
    salon: ['hair','dye','fringe','hat'],
    gems: ['ear','neck','glasses','wrist','pin'],
    extras: ['shoe','sock','bag','flowers'],
    studio: ['scene','effect','light','frame']
  };
  const palettes = {
    skin:['#ffe0ce','#ffebdf','#f3c29d','#d89b74','#a1644a','#75483b'],
    dye:['#704338','#392c34','#b9724b','#e3b57a','#883446','#c27d8b','#c5bec4','#555278','#282737','#927566','#9a5031','#dbc6a5'],
    iris:['#986047','#55818a','#6c825d','#9272aa','#503d45','#7392bd','#c98c47','#be7886'],
    lips:['#c45b62','#a12039','#e07287','#ba4850','#d47154','#883950','#be7674','#e49284','#aa4a68','#8a3c36','#cb273b','#b66550']
  };
  const counts={dress:12,top:8,skirt:8,pants:4,coat:4,look:8,face:6,eyes:6,brow:5,makeup:6,detail:4,
    hair:10,fringe:5,hat:8,ear:6,neck:6,glasses:4,wrist:4,pin:4,shoe:4,sock:8,bag:4,flowers:4,
    scene:8,effect:4,light:4,frame:4,...Object.fromEntries(Object.entries(palettes).map(([k,a])=>[k,a.length]))};
  const optional=['coat','makeup','detail','hat','ear','neck','glasses','wrist','pin','sock','bag','flowers','effect','light','frame'];
  const base={dress:0,top:-1,skirt:-1,pants:-1,coat:-1,face:0,skin:0,eyes:0,iris:0,brow:0,lips:0,makeup:0,detail:-1,
    hair:0,dye:0,fringe:0,hat:0,ear:0,neck:0,glasses:-1,wrist:-1,pin:-1,shoe:0,sock:-1,bag:-1,flowers:-1,
    scene:0,effect:-1,light:-1,frame:-1};
  const looks=[{}, {dress:1,dye:1,hair:3,hat:2,ear:2,neck:2,shoe:1,scene:2,lips:1,effect:1},
    {dress:2,hair:6,dye:3,hat:4,flowers:1,scene:1,iris:1,neck:-1,shoe:2},
    {dress:-1,top:0,skirt:4,hair:2,dye:8,fringe:2,glasses:0,sock:2,bag:1,shoe:1,scene:2,hat:5,neck:-1},
    {dress:-1,top:3,pants:3,hair:4,dye:2,fringe:1,hat:-1,shoe:3,scene:1,neck:-1,bag:2},
    {dress:-1,top:1,pants:1,coat:2,hair:1,dye:1,hat:-1,shoe:1,bag:3,scene:2,glasses:2},
    {dress:3,hair:7,dye:3,hat:1,flowers:0,effect:0,light:0,scene:3},
    {dress:7,hair:8,iris:3,dye:6,hat:2,ear:3,neck:3,effect:3,scene:2}].map(l=>({...base,...l}));
  const valid=(k,v)=>Number.isInteger(v)&&v>=0&&v<counts[k];
  function restore(raw) {
    const s={...base};
    for(const k in s) if(valid(k,raw?.[k]) || (raw?.[k]===-1 && optional.includes(k)))s[k]=raw[k];
    if(raw?.dress===-1){
      s.dress=-1;
      if(s.top<0)s.top=0;
      if(s.pants>=0)s.skirt=-1;
      else if(s.skirt<0)s.skirt=0;
    }else s.top=s.skirt=s.pants=-1;
    return s;
  }
  function select(old,k,i) {
    if(!valid(k,i)&&!(optional.includes(k)&&i===-1))return old;
    if(k==='look')return {...looks[i]};
    const s={...old,[k]:i};
    if(k==='dress')s.top=s.skirt=s.pants=-1;
    if(['top','skirt','pants'].includes(k)){
      s.dress=-1;
      if(k==='pants')s.skirt=-1;
      if(k==='skirt')s.pants=-1;
      if(s.top<0)s.top=0;
      if(s.skirt<0&&s.pants<0)s.skirt=0;
    }
    return s;
  }
  function shuffle(s){
    const roll=k=>Math.floor(Math.random()*counts[k]);
    let next={...s};
    for(const k in base)next[k]=optional.includes(k)&&Math.random()<0.55?-1:roll(k);
    if(Math.random()<0.55)next.dress=-1;
    if(Math.random()<0.65)next.pants=-1;
    next.skin=s.skin; next.face=s.face;
    return restore(next);
  }
  // Each editorial keeps one signature accessory. Reusing another
  // requested piece is disallowed, including across nonadjacent shots.
  const series=[
    {keep:'neck',sets:[
      [0,'dress',[0,5,7],'flowers',[0,2,3]],
      [2,'dress',[0,7,8],'flowers',[0,1,2]],
      [4,'dress',[1,7,8],'flowers',[0,2,3]]]},
    {keep:'hat',sets:[
      [3,'skirt',[2,3,5],'top',[0,2,3]],
      [5,'skirt',[0,2,7],'top',[0,2,4]],
      [6,'skirt',[0,4,6],'top',[0,5,6]]]},
    {keep:'bag',sets:[
      [1,'pants',[0,2,3],'coat',[0,2,3]],
      [6,'pants',[0,1,2],'coat',[0,1,2]],
      [7,'pants',[0,1,3],'coat',[0,2,3]]]}
  ];
  function brief(i,shots,s){
    const {keep,sets}=series[i];
    if(shots.length>=sets.length)return [];
    const [scene,k,choices,j,props]=sets[shots.length];
    return [['scene',[scene]],[keep,shots.length?[shots[0][keep]]:null],[k,choices],[j,props]].map(([slot,items])=>{
      const allowed=items&&items.filter(v=>slot===keep||!shots.some(previous=>previous[slot]===v));
      return {slot,allowed,ok:allowed?allowed.includes(s[slot]):s[slot]>=0};
    });
  }
  function restoreShots(raw){
    return series.map((_,i)=>{
      const shots=[];
      if(Array.isArray(raw?.[i]))for(const item of raw[i].slice(0,3)){
        const s=restore(item);
        if(!brief(i,shots,s).every(rule=>rule.ok))break;
        shots.push(s);
      }
      return shots;
    });
  }
  const same=(a,b)=>Object.keys(base).every(k=>a[k]===b[k]);
  return {groups,counts,palettes,optional,base,looks,select,restore,shuffle,same,series,brief,restoreShots};
})();
