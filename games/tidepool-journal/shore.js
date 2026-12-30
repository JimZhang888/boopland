/* Plain turn-based rules. Times are minutes remaining to high water.
   A route is a set of field requests, never an imposed collection order. */
const Tidepool = (() => {
  'use strict';
  const limit = 18, capacity = 4;
  const seasons = ['spring','summer','autumn','winter'];
  const traces = {
    razor:  'razor dollar worm sandcrab',
    cockle: 'cockle scallop oyster surf mussel',
    crab:   'crab fiddler mantis lobster snow',
    shrimp: 'shrimp horse jelly puffer squid octo prawn angler dragon',
    hermit: 'hermit star urchin moon cowrie olive cone slug whelk brittle anemone',
    cuttle: 'cuttle goby pipe ray butterfly moray parrot nautilus sole blenny lion frog ice skate needle box'
  };
  const signs = {}, species = {};
  Object.entries(traces).forEach(([sign,ids],i) => {
    for (const id of ids.split(' ')) {
      signs[id] = sign+'Sign';
      species[id] = ['spade','spade','tongs','net','tongs','net'][i];
    }
  });
  const flats = [
    {name:'egret',depth:'near',walk:2},
    {name:'reeds',depth:'middle',walk:4},
    {name:'reef',depth:'far',walk:6}
  ];
  const calendar = [
    ['razor cockle crab dollar fiddler','shrimp goby scallop pipe horse','hermit cuttle star urchin octo'],
    ['razor crab moon sandcrab ray','shrimp jelly puffer butterfly squid','hermit moray parrot cowrie nautilus'],
    ['cockle crab olive sole worm','shrimp blenny mantis oyster lion','cuttle lobster cone slug frog'],
    ['razor surf whelk ice skate','mussel needle prawn box angler','hermit brittle anemone snow dragon']
  ].map(areas => areas.flatMap(line => line.split(' ')));
  // The last site on each flat is a short encounter. The reefs are exposed
  // earlier than the sand bar. Winter's rarest sightings last just one turn.
  const windows = [
    [18,4],[18,4],[18,4],[18,13],[6,4],
    [16,6],[16,6],[16,11],[10,6],[12,6],
    [14,8],[14,8],[14,8],[14,11],[10,8]
  ];
  const changes = [
    {},
    {3:[16,12],4:[8,4],8:[10,7],9:[10,6],13:[14,12],14:[12,10]},
    {1:[18,12],4:[6,4],7:[14,10],9:[8,6],14:[10,9]},
    {3:[18,16],4:[4,4],8:[10,6],9:[8,8],13:[14,12],14:[8,8]}
  ];
  const routes = [
    [[0,2],[3,7,6],[5,8,9],[13,10,14],[1,11,12,4],[3,7,14,4]],
    [[1,2],[0,3,5],[7,8,9],[13,11,14],[6,10,12,4],[13,14,9,4]],
    [[0,1],[3,7,8],[5,6,9],[13,12,14],[2,10,11,4],[3,7,14,4]],
    [[0,2],[3,7,6],[5,8,9],[13,12,14],[1,10,11,4],[13,10,9,4]]
  ];
  const jobs = routes.map((list,s) => list.map(route => route.map(i => calendar[s][i])));
  function info(s,id) {
    const n = calendar[s].indexOf(id);
    if (n < 0) return null;
    const [from,to] = changes[s][n] || windows[n];
    return {id,zone:Math.floor(n/5),rare:n%5===4,from,to};
  }
  const positions = [[18,36],[49,23],[77,39],[33,72],[67,76]];
  function newTrip(practice=false, remix=false, random=Math.random, season=0, job=0) {
    const locations = flats.map((flat,z) => {
      const ids = calendar[season].slice(z*5,z*5+5);
      if (remix && !practice) for (let i=ids.length-1;i>0;i--) {
        const j = Math.floor(random()*(i+1));
        [ids[i],ids[j]] = [ids[j],ids[i]];
      }
      return {...flat, spots:ids.map((id,i)=>[id,...positions[i]])};
    });
    return {season,job,practice,flats:locations,zone:0,left:limit,bucket:[],
      selected:null,holes:flats.map(()=>[]),result:null,tutorialStep:0,misses:0,waits:0,log:[]};
  }
  function phase(trip,id) {
    if (trip.practice) return 'open';
    const {from,to} = info(trip.season,id);
    return trip.left > from ? 'early' : trip.left < to ? 'late' : 'open';
  }
  function end(trip,safe) {
    if (trip.result) return trip.result;
    const recorded = safe && !trip.practice;
    const delivered = recorded && jobs[trip.season][trip.job].every(id=>trip.bucket.includes(id));
    const perfect = delivered && !trip.misses && !trip.waits && trip.bucket.length===capacity;
    trip.result = {
      type: trip.practice ? 'practised' : safe ? 'landed' : 'rescued',
      kept: recorded ? trip.bucket.slice() : [],
      lost: recorded ? [] : trip.bucket.slice(),
      seal: perfect ? 2 : delivered ? 1 : 0
    };
    return trip.result;
  }
  function spend(trip,cost) {
    if (!trip.practice) trip.left = Math.max(0,trip.left-cost);
    if (!trip.left) end(trip,false);
  }
  function move(trip,zone) {
    if (trip.practice || trip.result || !Number.isInteger(zone) || !flats[zone] || zone===trip.zone) return false;
    const distance = Math.abs(trip.zone-zone);
    trip.zone=zone;
    trip.selected=null;
    trip.log.push(zone);
    spend(trip,2*distance);
    return true;
  }
  function wait(trip) {
    if (trip.practice || trip.result) return false;
    trip.waits++;
    trip.log.push('wait');
    spend(trip,2);
    return true;
  }
  function inspect(trip,index) {
    if (trip.result || !Number.isInteger(index) || !trip.flats[trip.zone].spots[index]) return 'choose';
    if (trip.practice && index!==0) return 'teachSpot';
    if (trip.holes[trip.zone].includes(index)) {
      trip.selected=null;
      return 'empty';
    }
    trip.selected=index;
    if (trip.practice) trip.tutorialStep=1;
    return 'sign';
  }
  function gather(trip,tool) {
    if (trip.result) return 'finished';
    if (trip.bucket.length>=capacity) return 'full';
    if (trip.selected===null) return 'choose';
    const index=trip.selected;
    if (trip.holes[trip.zone].includes(index)) return 'empty';
    const [id]=trip.flats[trip.zone].spots[index];
    const state=phase(trip,id);
    if (state!=='open') return state;
    trip.log.push([index,tool]);
    if (species[id]!==tool) {
      trip.misses++;
      spend(trip,1);
      return 'wrong';
    }
    trip.holes[trip.zone].push(index);
    trip.bucket.push(id);
    trip.selected=null;
    if (trip.practice) trip.tutorialStep=2;
    spend(trip,2);
    return 'caught';
  }
  function release(trip,id) {
    const index=trip.bucket.indexOf(id);
    if(trip.practice||trip.result||index<0)return false;
    // A released animal swims away. Its original spot remains spent.
    trip.bucket.splice(index,1);
    trip.log.push(['release',id]);
    spend(trip,1);
    return true;
  }
  function back(trip) {
    if (trip.result) return trip.result;
    const cost=flats[trip.zone].walk;
    const safe=trip.practice || trip.left>=cost;
    if (!trip.practice) trip.left=Math.max(0,trip.left-cost);
    return end(trip,safe);
  }

  // Restore only a legal sequence of player actions. Never trust stored
  // costs, time, collected species, or arbitrary strings as asset names.
  function snapshot(t) {
    return {season:t.season,job:t.job,order:t.flats.flatMap(f=>f.spots.map(p=>p[0])),
      log:t.log.slice(),selected:t.selected};
  }
  function restore(data) {
    if (!data || !Number.isInteger(data.season) || !Number.isInteger(data.job)
      || !jobs[data.season]?.[data.job] || !Array.isArray(data.order) || data.order.length!==15
      || !Array.isArray(data.log) || data.log.length>=limit) return null;
    const t=newTrip(false,false,null,data.season,data.job);
    if (new Set(data.order).size!==15) return null;
    for (const [i,id] of data.order.entries()) {
      const z=Math.floor(i/5);
      if (info(t.season,id)?.zone!==z) return null;
      t.flats[z].spots[i%5][0]=id;
    }
    for (const entry of data.log) {
      if (entry==='wait') wait(t);
      else if (Array.isArray(entry) && entry.length===2 && entry[0]==='release') {
        if(!release(t,entry[1]))return null;
      }
      else if (Array.isArray(entry) && entry.length===2 && ['spade','net','tongs'].includes(entry[1])) {
        if (inspect(t,entry[0])!=='sign' || !['wrong','caught'].includes(gather(t,entry[1]))) return null;
      } else if (!move(t,entry)) return null;
      if (t.result) return null;
    }
    if (data.selected===null) t.selected=null;
    else if (inspect(t,data.selected)!=='sign') return null;
    return t;
  }
  return {limit,capacity,species,signs,flats,seasons,calendar,info,jobs,newTrip,
    move,wait,inspect,gather,release,phase,back,snapshot,restore};
})();
