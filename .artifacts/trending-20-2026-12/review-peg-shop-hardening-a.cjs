const {finalSnapshot,saveEvidence}=require('./review-a-helpers.cjs');
const game=finalSnapshot('peg-expedition'),E=game.engine;
// Isolated valid shop fixture, used only for malformed-state/API boundary checks.
const s=E.newRun('SHOP-BOUNDARY');s.node=2;s.stats.nodes=2;s.stats.wins=2;s.history=[{act:0,node:0,kind:'battle',path:'grove'},{act:0,node:1,kind:'battle',path:'grove'}];E.chooseRoute(s,1);
const array=E.clone(s);array.shop.bought=[['heal']];const accepted=E.restore(E.serialize(array));
const bad=E.clone(s),before=JSON.stringify(bad);let result,error;try{result=E.buy(bad,'toString');}catch(e){error=e.message;}
const report={slug:game.slug,revision:game.revision,sourceUnchanged:game.unchanged(),validBaseFixture:E.valid(s),nonStringBoughtRestored:!!accepted,nonStringBoughtPreserved:accepted?.shop.bought,invalidCommand:{command:"buy(state,'toString')",result,error,finiteGold:Number.isFinite(bad.gold),stateUnchanged:JSON.stringify(bad)===before},qualification:'Low-severity defensive boundary issue. Current UI calls only fixed valid shop kinds; no normal-play or unmodified-UI path to NaN was found. The complete normal campaign remains valid.'};
saveEvidence('peg-shop-hardening-a.json',report);console.log(JSON.stringify(report,null,2));
