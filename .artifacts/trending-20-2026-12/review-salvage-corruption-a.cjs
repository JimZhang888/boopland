const assert=require('node:assert/strict'),path=require('node:path');
const {finalSnapshot,saveEvidence,base}=require('./review-a-helpers.cjs');
const game=finalSnapshot('salvage-shift'),E=game.engine,results=[];
for(const field of ['type','weight','value']){
 const raw=JSON.parse(E.serialize(E.create(9127)));
 raw.items[0].status='loaded';raw.items[0][field]=field==='type'?-1:field==='weight'?-100:1000000000;
 const s=E.restore(JSON.stringify(raw));let outcome,error;
 if(s){E.start(s);try{if(field==='type')E.hitCargo(s,120);else if(field==='weight')outcome=E.weight(s);else{E.interact(s);outcome=s.delivered;}}catch(e){error=e.message;}}
 assert.ok(s,'unknown fields may be safely ignored while preserving valid progress');
 assert.equal(s.items[0][field],E.create(9127).items[0][field]);assert.equal(error,undefined);assert.ok(Number.isFinite(s.items[0].condition));
 if(field==='value')assert.equal(outcome,E.create(9127).items[0].value);
 if(field==='weight')assert.equal(outcome,E.create(9127).items[0].weight);
 results.push({field,injected:raw.items[0][field],restoredWithUnknownFieldIgnored:true,actualDefinition:s.items[0][field],outcome,error});
}
const nested=JSON.parse(E.serialize(E.create(9127)));nested.guards[0].route='bad';nested.guards[0].rethink='bad';nested.guards[0].target.extra=123;nested.player.extra=123;nested.cart.extra=123;nested.upgrades.extra=123;nested.items[0].extra=123;
const safe=E.restore(JSON.stringify(nested));assert.ok(safe);assert.deepEqual(safe.guards[0].route,[]);assert.equal(safe.guards[0].rethink,0);for(const o of [safe.guards[0].target,safe.player,safe.cart,safe.upgrades,safe.items[0]])assert.equal(Object.hasOwn(o,'extra'),false);E.start(safe);E.tick(safe,{},.05);assert.ok(Number.isFinite(safe.guards[0].x));
const old=require(path.join(base,'rule-review-a-snapshots/salvage-shift/b55e5c478187/engine.js'));const original=old.create(87);old.start(original);for(let i=0;i<31;i++)old.tick(original,{x:1},1/60);const raw=old.serialize(original),a=old.restore(raw),b=E.restore(raw);assert.deepEqual(b,a);old.start(a);E.start(b);for(let i=0;i<120;i++){old.tick(a,{},1/60);E.tick(b,{},1/60);}assert.equal(E.serialize(b),old.serialize(a));
const report={slug:game.slug,revision:game.revision,sourceUnchanged:game.unchanged(),results,nestedRuntimeFieldsIgnored:7,legacySaveAnd120ContinuationStepsIdentical:true};saveEvidence('salvage-corruption-a.json',report);console.log(JSON.stringify(report,null,2));
