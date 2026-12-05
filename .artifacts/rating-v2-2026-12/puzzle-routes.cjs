'use strict';
const assert=require('assert/strict');
module.exports=({sizes})=>({
 'water-sort':async({p,act,shot,matrix,r})=>{
  const levels=require('../../games/water-sort/levels.js');
  for(let i=0;i<levels.length;i++){
   if(i)await act('#dialog-actions .primary');if(i%8===0){await p.setViewportSize({width:sizes[i/8][0],height:sizes[i/8][1]});r.touch=i>0;}
   for(const [from,to]of levels[i].solution){await act(`[data-bottle="${from}"]`);await act(`[data-bottle="${to}"]`);await p.waitForFunction(()=>!document.querySelector('#levels').disabled);}
   await p.locator('#dialog[open]').waitFor();assert.equal(await p.locator('#dialog-title').innerText(),await p.evaluate(()=>BooplandI18n.t('waterSort.winTitle')));if([0,11,23].includes(i))await shot('complete-'+(i+1));if(i===23)await matrix('win');r.rounds.push({level:i+1,colors:levels[i].colors,moves:levels[i].solution.length});
  }
  await act('#close-dialog');await act('#undo');await matrix('playing');await act('#hint');await p.waitForFunction(()=>!document.querySelector('#hint').disabled);await act('#help');await matrix('help');await act('#close-dialog');await p.reload();await act('#levels');assert.equal(await p.locator('.level-choice.solved').count(),24);r.outcomes=24;r.checks.push('24 sequential levels completed via bottle pairs; hint, undo after result, progress reload and level selection');
 },
 'cat-sokoban':async({p,act,shot,matrix,r})=>{
  const levels=require('../../games/cat-sokoban/levels.js'),{solve}=require('../../games/cat-sokoban/engine.test.cjs');
  const dirs={U:'up',R:'right',D:'down',L:'left'};
  for(let i=0;i<levels.length;i++){
   if(i)await act('[data-action="next"]');if(i%4===0){await p.setViewportSize({width:sizes[i/4][0],height:sizes[i/4][1]});r.touch=i>0;}
   const answer=solve(levels[i].rows);assert(answer);
   for(const dir of answer.route)await act(`[data-direction="${dirs[dir]}"]`);
   await p.locator('#dialog[open]').waitFor();assert.equal(await p.locator('#board').getAttribute('data-won'),'true');if([0,5,11].includes(i))await shot('solved-'+(i+1));if(i===11)await matrix('win');r.rounds.push({level:i+1,moves:answer.route.length,pushes:answer.pushes});
  }
  await act('#close-dialog');await act('#undo');await shot('undo-ending');await matrix('playing');await act('#help');await matrix('help');await act('#close-dialog');await act('#restart');await p.locator('#board').focus();await p.keyboard.press('ArrowLeft');r.outcomes=12;r.checks.push('12 sequential levels via independent push-state BFS and actual directional controls; undo ending, restart, keyboard');
 },
 'one-road':async({p,act,shot,matrix,r})=>{
  const E=require('../../games/one-road/engine.js');
  for(let i=0;i<12;i++){
   if(i)await act('#next');if(i%4===0){await p.setViewportSize({width:sizes[i/4][0],height:sizes[i/4][1]});r.touch=i>0;}
   const l=E.levels[i];
   const points=await p.locator('#board').evaluate((el,{size,solution})=>{const m=el.getScreenCTM();return solution.map(([x,y])=>{const a=new DOMPoint(72+x*456/(size-1),72+y*456/(size-1)).matrixTransform(m);return{x:a.x,y:a.y};});},{size:l.size,solution:l.solution});
   if(i===0){await p.mouse.move(points[0].x,points[0].y);await p.mouse.down();for(const pt of points.slice(1))await p.mouse.move(pt.x,pt.y,{steps:3});await p.mouse.up();r.inputs+=points.length;r.mouse+=points.length;}
   else for(const pt of points){if(r.touch){await p.touchscreen.tap(pt.x,pt.y);r.touchInputs++;}else{await p.mouse.click(pt.x,pt.y);r.mouse++;}r.inputs++;}
   assert.equal(await p.locator('.notebook').evaluate(n=>n.classList.contains('is-won')),true);if([0,5,11].includes(i))await shot('connected-'+(i+1));if(i===11)await matrix('win');r.rounds.push({level:i+1,steps:l.solution.length-1});
  }
  await act('#undo');await matrix('playing');await act('#hint');await shot('hint');await act('#help');await matrix('help');await act('#close-dialog');await p.reload();assert.match(await p.locator('#progress').innerText(),/12/);r.outcomes=12;r.checks.push('12 connected routes, including a true continuous desktop drag and touch taps; undo, hint, help, completion persistence');
 },
 'twenty-four':async({p,act,shot,matrix,r})=>{
  const E=require('../../games/twenty-four/engine.js');
  for(let round=0;round<3;round++){
   if(round)await act('#next');await p.setViewportSize({width:sizes[round][0],height:sizes[round][1]});r.touch=round>0;
   const numbers=(await p.locator('.card-value').allTextContents()).map(Number),trace=E.solve(E.makeCards(numbers));assert(trace);
   for(const a of trace){await act(`[data-card="${a.firstId}"]`);await act(`[data-card="${a.secondId}"]`);await act(`[data-operator="${a.operator}"]`);}
   assert.match(await p.locator('#selection').innerText(),/= 24/);await shot('solution-'+round);if(round===2)await matrix('success');r.rounds.push({numbers,trace});
  }
  await act('#reset');for(let n=0;n<3;n++){await act(p.locator('[data-card]').nth(0));await act(p.locator('[data-card]').nth(1));await act('[data-operator="-"]');}await shot('not-24');await act('#undo');assert.equal(await p.locator('[data-card]').count(),2);await act('#reset');await matrix('playing');await act('#help');await matrix('help');await act('#close-dialog');await act('#hint');await shot('hint');await act('#close-dialog');r.outcomes=3;r.checks.push('Three ordinary random hands solved with exact fractions; non-24 outcome, undo, reset and hint');
 },
 'pencil-sudoku':async({p,act,shot,matrix,r})=>{
  const puzzles=await p.evaluate(()=>PencilSudoku.puzzles);
  function solve(values,n){const a=values.slice(),side=Math.sqrt(n);function run(){let cell=-1,opts=null;for(let i=0;i<a.length;i++)if(!a[i]){const row=Math.floor(i/n),col=i%n,used=new Set();for(let j=0;j<n;j++){used.add(a[row*n+j]);used.add(a[j*n+col]);const br=Math.floor(row/side)*side+Math.floor(j/side),bc=Math.floor(col/side)*side+j%side;used.add(a[br*n+bc]);}const choices=Array.from({length:n},(_,j)=>j+1).filter(x=>!used.has(x));if(!choices.length)return false;if(!opts||choices.length<opts.length){cell=i;opts=choices;}}if(cell<0)return true;for(const v of opts){a[cell]=v;if(run())return true;}a[cell]=0;return false;}assert(run());return a;}
  for(const [round,id]of ['intro-1','medium-2','hard-3'].entries()){
   await act('#album-button');await act(`[data-puzzle="${id}"]`);await p.setViewportSize({width:sizes[round][0],height:sizes[round][1]});r.touch=round>0;const data=puzzles.find(x=>x.id===id),answer=solve(data.givens,data.size);
   for(let i=0;i<answer.length;i++)if(!data.givens[i]){await act(`[data-index="${i}"]`);await act(`[data-value="${answer[i]}"]`);}
   await p.locator('#dialog[open]').waitFor();await shot('solved-'+id);if(round===2)await matrix('win');r.rounds.push({id,size:data.size,filled:data.givens.filter(x=>!x).length});await act('#close');
  }
  await act('#help-button');await matrix('help');await act('#close');await p.reload();await act('#album-button');await matrix('book');r.outcomes=3;r.checks.push('Intro unlock followed by middle and hard 9x9 pages via visible cells and number pad; ordinary solver independent of UI; completion and book restore');
 }
});
