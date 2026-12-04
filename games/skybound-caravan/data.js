(function(root){
  'use strict';
  const cards={};
  const add=(id,cost,effect,extra={})=>cards[id]={id,cost,...effect,...extra};
  add('shot',1,{attack:6});add('brace',1,{block:7});add('tack',0,{draw:1,evade:1},{exhaust:true});add('supply',1,{draw:2});
  // Every installed module adds its two cards. Shapes matter: all ports are on cell edges.
  const rows=[
    ['cannon','fire',[[0,0],[1,0]],32,['salvo',1,{attack:8,chain:2}],['fuse',0,{attack:3,draw:1},'exhaust']],
    ['magazine','fire',[[0,0],[0,1]],40,['volley',2,{attack:4,hits:3}],['reload',0,{energy:2,hurt:3},'exhaust']],
    ['scope','fire',[[0,0],[1,0],[1,1]],42,['needle',1,{attack:9,pierce:true}],['paint',1,{attack:3,expose:4}]],
    ['coil','fire',[[0,0],[1,0],[0,1],[1,1]],52,['arc',2,{attack:19}],['vent',1,{heal:4,draw:1},'exhaust']],
    ['flak','fire',[[0,0],[1,0],[0,1]],44,['scatter',1,{attack:6,block:5}],['intercept',1,{block:5,reflect:7}]],
    ['mortar','fire',[[0,0],[1,0],[2,0]],50,['shell',2,{attack:12,burn:5}],['spark',1,{burn:6}]],
    ['shield','guard',[[0,0],[1,0]],32,['screen',1,{block:10}],['answer',1,{block:6,reflect:5}]],
    ['mirror','guard',[[0,0],[0,1]],42,['echo',1,{block:5,reflect:9}],['ram',1,{ram:1,block:4}]],
    ['hull','guard',[[0,0],[1,0],[0,1]],38,['rivet',1,{block:8,retain:1}],['patch',1,{heal:7},'exhaust']],
    ['anchor','guard',[[0,0],[1,0],[0,1],[1,1]],48,['hold',2,{block:20,reflect:4}],['keel',1,{block:6,retain:1,draw:1}]],
    ['repair','guard',[[0,0],[0,1]],42,['mend',1,{heal:6,block:4},'exhaust'],['recycle',0,{draw:2},'exhaust']],
    ['ward','guard',[[0,0],[1,0],[2,0]],45,['veil',1,{evade:1,block:5}],['purify',0,{cleanse:1,draw:1},'exhaust']],
    ['sail','wind',[[0,0],[1,0]],32,['swoop',1,{attack:5,evade:1}],['tacking',0,{draw:2},'exhaust']],
    ['turbine','wind',[[0,0],[0,1]],42,['boost',0,{energy:2},'exhaust'],['draft',1,{attack:5,momentum:3}]],
    ['compass','wind',[[0,0],[1,0],[1,1]],42,['course',0,{draw:2,weak:2,block:3},'exhaust'],['slip',1,{evade:2}]],
    ['ballast','wind',[[0,0],[1,0],[0,1]],40,['release',0,{energy:1,draw:1},'exhaust'],['dive',1,{attack:7,scaleEvade:5}]],
    ['dynamo','wind',[[0,0],[1,0],[2,0]],48,['charge',1,{energy:2,block:4},'exhaust'],['discharge',2,{attack:9,scaleEnergy:4}]],
    ['kite','wind',[[0,0],[1,0],[0,1],[1,1]],50,['updraft',1,{draw:3},'exhaust'],['gust',1,{attack:7,weak:4}]]
  ];
  const modules={};rows.forEach(([id,family,shape,price,a,b])=>{modules[id]={id,family,shape,price,cards:[a[0],b[0]]};[a,b].forEach(([cid,cost,effect,ex])=>add(cid,cost,effect,{exhaust:ex==='exhaust',module:id}));});
  const ships={swift:{hp:68,modules:['sail','turbine','cannon'],family:'wind'},bastion:{hp:84,modules:['shield','mirror','sail'],family:'guard'},ember:{hp:72,modules:['cannon','magazine','shield'],family:'fire'}};
  const relics=['feather','thimble','lens','kettle','coin','chart','bell','seed','spool'];
  // The two visible outcomes are fixed. No invisible die rolls or reload fishing.
  const events=[
    [{gold:22,fuel:-1},{hp:8}], [{gold:-16,module:'scope'},{gold:12}],
    [{hp:-7,relic:'feather'},{fuel:2}], [{gold:-14,hp:22},{gold:8}],
    [{fuel:-2,module:'turbine'},{gold:14}], [{hp:-6,gold:30},{fuel:1,hp:4}],
    [{gold:-20,relic:'lens'},{hp:10}], [{gold:18,hp:-4},{fuel:2}],
    [{gold:-12,module:'repair'},{hp:12}], [{fuel:-1,relic:'chart'},{gold:10}],
    [{hp:-9,module:'mirror'},{fuel:2}], [{gold:-15,relic:'kettle'},{hp:9}],
    [{gold:26,fuel:-1},{hp:7,fuel:1}], [{gold:-18,module:'ballast'},{gold:11}],
    [{hp:-8,relic:'thimble'},{fuel:2}], [{gold:-12,hp:18,fuel:2},{gold:9}],
    [{fuel:-2,module:'mortar'},{hp:10}], [{hp:-6,gold:32},{gold:10,fuel:1}],
    [{gold:-20,relic:'bell'},{hp:12}], [{hp:-8,module:'ward'},{fuel:2}],
    [{gold:-16,relic:'spool'},{gold:12}], [{hp:-5,relic:'seed'},{hp:8}],
    [{gold:-18,module:'kite'},{fuel:2}], [{fuel:-1,relic:'coin'},{gold:14}]
  ];
  const enemies={
    raider:{hp:40,pattern:[['attack',10,1],['block',9],['attack',6,2]]},
    beetle:{hp:46,pattern:[['block',12],['attack',15,1],['attack',8,1]],armor:2},
    wasp:{hp:34,pattern:[['attack',4,3],['weak',3],['attack',12,1]]},
    corsair:{hp:48,pattern:[['attack',8,2],['charge',4],['attack',18,1]]},
    storm:{hp:40,pattern:[['attack',6,2],['attack',17,1],['block',6]],storm:true},
    sentinel:{hp:67,pattern:[['block',16],['attack',9,2],['attack',23,1]],armor:2},
    boss0:{hp:112,pattern:[['attack',7,2],['block',18],['breach',26,1],['weak',3]],boss:true},
    boss1:{hp:136,pattern:[['attack',5,4],['charge',4],['attack',25,1],['block',18]],boss:true},
    boss2:{hp:160,pattern:[['attack',10,2],['block',22],['attack',8,3],['breach',28,1]],boss:true,armor:2}
  };
  const api={cards,modules,ships,relics,events,enemies,goods:['tea','silk','ore'],prices:[[8,17,14],[15,8,18],[19,15,8]],version:1};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;root.SkyData=api;
})(typeof window!=='undefined'?window:globalThis);
