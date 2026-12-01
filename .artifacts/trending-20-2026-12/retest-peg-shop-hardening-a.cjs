const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {finalSnapshot,saveEvidence,base}=require('./review-a-helpers.cjs');
const game=finalSnapshot('peg-expedition'),E=game.engine,old=require(path.join(base,'rule-review-a-snapshots/peg-expedition/27885539af6d/engine.js'));
const s=old.newRun('SHOP-BOUNDARY');s.node=2;s.stats.nodes=2;s.stats.wins=2;s.history=[{act:0,node:0,kind:'battle',path:'grove'},{act:0,node:1,kind:'battle',path:'grove'}];old.chooseRoute(s,1);assert.ok(old.valid(s));
const invalid=['toString','constructor','__proto__',['heal'],[['heal']],null,0,{},false];let badSaves=0,atomicFailures=0;
const originals=[];
for(const kind of invalid){
 const state=old.clone(s);state.shop.bought=[kind];const raw=old.serialize(state);assert.equal(E.restore(raw),null);badSaves++;
 if(JSON.stringify(kind)==='["heal"]')originals.push({name:'nested bought kind',raw});
 const direct=old.clone(s),before=JSON.stringify(direct);assert.equal(E.buy(direct,kind),false);assert.equal(JSON.stringify(direct),before);assert.ok(Number.isFinite(direct.gold));atomicFailures++;
}
const legal=E.restore(old.serialize(s));assert.deepEqual(legal,s);legal.hp=80;assert.ok(E.buy(legal,'heal'));assert.equal(legal.gold,10);assert.equal(legal.hp,110);const saved=E.serialize(legal);assert.equal(E.buy(legal,'heal'),false);assert.equal(E.serialize(legal),saved);assert.deepEqual(E.restore(saved),legal);
const core=['newRun','routeOptions','chooseRoute','orbFor','orbPower','launch','hitPeg','shotDamage','advance','intent','takeReward','rest','leaveShop','eventChoice'];
const same=core.filter(key=>E[key].toString()===old[key].toString()),changed=core.filter(key=>!same.includes(key));
const report={slug:game.slug,revision:game.revision,sourceUnchanged:game.unchanged(),originalBothReproductionsFixed:true,rejectedSemanticBoughtSaves:badSaves,invalidBuyCommandsAtomic:atomicFailures,validLegacyShopAndHealRestorePassed:true,unchangedCoreFunctions:same,changedCoreFunctions:changed,scope:'This is an input/save hardening fix; original full three-act physics campaign remains valid only for unchanged core. A fresh normal campaign is also run separately.',originalFixtures:originals};
saveEvidence('peg-shop-hardening-retest-a.json',report);console.log(JSON.stringify({...report,originalFixtures:originals.map(x=>x.name)},null,2));
