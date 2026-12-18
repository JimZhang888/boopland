const assert=require('node:assert/strict')
const test=require('node:test')
const fs=require('node:fs'),vm=require('node:vm')
const {buildYard, mixedOrder,shifts}=vm.runInNewContext(fs.readFileSync(__dirname+'/yard.js','utf8')+'\n;({buildYard,mixedOrder,shifts})')
test('every mixed timetable keeps the same passengers and recomputes its switch budget',()=>{
  for(let i=0;i<shifts.length;i++){
    const original=buildYard(i)
    let previous=original.order
    for(let j=0;j<12;j++){
      const next=mixedOrder(i,previous,()=>j/12)
      assert.notEqual(next,previous)
      assert.deepEqual([...next].sort(),[...original.order].sort())
      const yard=buildYard(i,next)
      assert.ok(Number.isFinite(yard.par))
      assert.equal(yard.trains.map(t=>t.symbol).join(''),next)
      assert.equal(yard.need,original.need)
      previous=next
    }
  }
})
