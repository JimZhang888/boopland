'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('./engine.js'),G=require('./guide.js');

test('every first expedition uses visible paths, finds a ruin and offers a real project',()=>{
  for(const scenario of E.SCENARIOS)for(let seed=0;seed<50;seed++){
    let s=E.create({scenario,seed,difficulty:E.DIFFICULTIES[seed%3]});
    for(const kind of ['scout','ruins','research','queue']){
      const original=E.serialize(s),u=s.units[0],g=G.suggest(s,u.tile,'unit');
      assert.equal(g.kind,kind);
      assert.equal(E.serialize(s),original);
      const fog=E.clone(s);
      fog.tiles.forEach((t,n)=>{if(!s.explored[0][n]){t.terrain='water';t.ruin=!t.ruin;}});
      assert.deepEqual(G.suggest(fog,u.tile,'unit'),g);
      if(g.to!=null){
        const route=E.routeTo(s,u,g.to);
        assert.equal(route.at(-1),g.to);
        route.forEach((n,i)=>{assert(s.explored[0][n]);assert.equal(E.distance(i?route[i-1]:u.tile,n),1);});
      }
      const output=G.run(s,g.actions);assert(output.ok);s=output.state;
    }
    assert.equal(s.players[0].science,12);assert.equal(s.players[0].gold,50);
    assert.equal(s.units[0].moves,0);assert.equal(s.players[0].research,'agriculture');
    assert.equal(s.cities[0].project,'warrior');
  }
});

test('worker shortcut is all-or-nothing even when the second action fails',()=>{
  let s=E.create({difficulty:'calm'});const worker=s.units[1];
  s=E.act(s,{type:'research',tech:'agriculture'}).state;
  while(!s.players[0].tech.includes('agriculture'))s=E.endTurn(s).state;
  const site=G.build(s,E.unitAt(s,worker.tile)),original=E.serialize(s);
  assert.equal(site.actions.length,2);assert(site.site.worked);
  const invalid=G.run(s,[site.actions[0],{...site.actions[1],improvement:'market'}]);
  assert.equal(invalid.ok,false);assert.equal(invalid.state,s);
  const result=G.run(s,site.actions);
  assert.equal(E.serialize(s),original);assert(result.ok);
  assert.equal(result.state.tiles[site.to].improvement,'farm');
  assert.equal(E.unitAt(result.state,site.to).moves,0);
  assert.equal(result.state.players[0].gold,s.players[0].gold-12);
  assert.equal(E.forecast(result.state,0).food,E.forecast(s,0).food+site.site.change.food);
});

test('suggestion-only play can expand and finish, without automatic combat or cycling focus',()=>{
  const counts=new Set();
  for(let seed=0;seed<12;seed++){
    let s=E.create({seed,difficulty:'calm'}),selected=s.units[0].tile,kind='unit',settlers=0;
    while(!s.result){
      const seen=new Set();
      for(let i=0;i<100;i++){
        const a=G.suggest(s,selected,kind);
        assert(i<99,'the guide must reach a decision or end of turn');
        if(['battle','result','ready'].includes(a.kind)){assert(!a.actions);break;}
        if(a.kind==='focus'){
          assert(!seen.has(a.unit.id),'unit loop');seen.add(a.unit.id);
          selected=a.unit.tile;kind='unit';continue;
        }
        const out=G.run(s,a.actions);assert(out.ok);
        s=out.state;seen.clear();
        if(a.kind==='queue'){selected=a.city.tile;kind='city';}
        else if(a.kind==='found'){kind='city';settlers++;}
        else if(a.unit)selected=s.units.find(u=>u.id===a.unit.id).tile;
      }
      if(!s.result)s=E.endTurn(s).state;
      assert(E.validate(s));
    }
    assert(settlers>0);counts.add(s.result.winner);
  }
  assert(counts.has(0)&&counts.has(1));
});
