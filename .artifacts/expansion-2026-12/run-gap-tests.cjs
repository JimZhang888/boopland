const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const root=path.resolve(__dirname,'../..');
const baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'baseline-results.json'),'utf8'));
const known={
  'paper-farm':'种植/浇水/收获、资源守恒、免费作物防软锁、完整订单链与存档恢复',
  'one-page-detective':'3 案件、54 个证据组合及 54 个重构假设、唯一结论、边界与存档',
  'tiny-factory':'8 张订单全部达成、96 件交付、配方/合流守恒、死路恢复与保存',
  'paper-wardrobe':'12 个任务可获满分、衣物互斥/解锁/分数边界、24 格相册与存档',
  'suitcase-story':'6 关精确覆盖求解、物件连通/旋转、碰撞/越界、撤销/重开',
  'parcel-sorter':'暂停、奖励倍率、错误/漏件扣血、计时结束、完整班次',
  'pencil-sudoku':'12 题唯一解、给定值锁定、笔记/擦除/撤回、冲突与完成',
  'pencil-fences':'6 题唯一环解、逐边回放、错误数字/分离环/分叉/断路',
  'fold-cat':'6 页合法折叠提示可完成、不能折过猫位置、路线/回头边界',
  'gusu-hidden-objects':'8 个物件前置交互、命中选取、重复领取防护、航船锁与重开',
  'shadow-theatre':'像素并集计分、86% 覆盖与14% 溢出阈值、透明度边界',
  'color-code':'全部 1296 种密码的重复颜色反馈样例、未填满/胜负/8 次上限与重开',
  'memory-album':'4 档牌组配对守恒、重复点击/忙碌锁、全配对胜利与重开旧定时器隔离',
  'school-goalkeeper':'扑救/擦球毫秒边界、十脚分布、10 次结算、重复输入/暂停/重开',
  'tightrope-walk':'3 段独立反馈控制均可通过、持续偏向失败、风与得分范围、终局冻结',
  'elevator-dispatch':'3 班自动调度乘客守恒、4 人容量、最终结算、无效请求/撤销/时间步长',
  'last-ferry':'6 关独立 BFS 最短路径回放、容量/掌舵/岸边约束、撤回与非法出航',
  'echo-maze':'60 关独立 BFS 通关、墙/无效方向、回声次数与冷却、胜利冻结/重开',
  'woodblock-print':'4 幅满分可达、顺序/颜料/位置/角度计分、位移边界、撤回/重开',
  'peg-solitaire':'5 盘合法路线和提示完成、每步减一、跳跃占位边界',
  'music-box-roll':'4 首逐拍核对含休止/和弦、逐位打孔/修正、完成状态及自由创作隔离',
  'post-office-99':'6 封独立路线搜索、路标替代、顺序地标/精确步数/封桥与非法印章'
};
const gamesCoverage=baseline.gamesWithoutTestFiles.map(g=>{
  const slug=g.path.split('/')[2];
  const old='games/'+slug+'/verify.cjs';
  const isExisting=fs.existsSync(path.join(root,old));
  const file=isExisting?old:'.artifacts/expansion-2026-12/gap-tests/'+slug+'.test.cjs';
  return {slug,title:g.title,testFile:file,source:isExisting?'existing verify.cjs newly included':'new gameplay regression tests',
    format:/require\(['"]node:test['"]\)/.test(fs.readFileSync(path.join(root,file),'utf8'))?'node:test':'assert-script',
    scope:known[slug],coverage:slug==='shadow-theatre'?'scoring-only; canvas rasterization remains unverified':'rules-and-boundaries'};
});
const args=['--test','--test-concurrency=2','--test-timeout=120000','--test-reporter=tap',...gamesCoverage.map(g=>g.testFile)];
const startedAt=new Date().toISOString(),log=path.join(__dirname,'gap-tests.tap');
const fd=fs.openSync(log,'w');
const processResult=cp.spawnSync(process.execPath,args,{cwd:root,windowsHide:true,stdio:['ignore',fd,fd],timeout:300000});
fs.closeSync(fd);
const output=fs.readFileSync(log,'utf8'),testSummary={};
for(const key of ['tests','suites','pass','fail','cancelled','skipped','todo','duration_ms']){
  const m=output.match(new RegExp('^# '+key+' ([\\d.]+)$','m'));if(m)testSummary[key]=Number(m[1]);
}
testSummary.assertScriptFiles=gamesCoverage.filter(g=>g.format==='assert-script').length;
testSummary.nodeTestSubtests=(testSummary.tests||0)-testSummary.assertScriptFiles;
const result={startedAt,finishedAt:new Date().toISOString(),status:processResult.status===0?'passed':'failed',exitCode:processResult.status,
  command:['node',...args],gamesCoverage,testSummary,fixedBugs:[],
  existingVerifyScripts:gamesCoverage.filter(g=>g.source.startsWith('existing')).length,
  newTestFiles:gamesCoverage.filter(g=>g.source.startsWith('new')).length,
  failedTestNames:[...output.matchAll(/^not ok \d+ - (.+)$/gm)].map(x=>x[1]),
  remainingGaps:[{slug:'shadow-theatre',reason:'已验证主胜利评分规则与阈值；尚未在真实 Canvas 上自动逐关拼合目标，光栅轮廓与指针命中仍需浏览器玩法验证。'}],
  limitations:['新增 Node VM 逻辑测试隔离绘图/音频/布局函数，使用原始玩法函数；不将其视为真实浏览器或触屏验证。','八音盒声音输出、皮影 Canvas 光栅、物理视觉效果均不在本次 Node 测试范围。','通过既有及新增测试不构成所有玩法无 bug 的证明。','此前“22 款无测试”仅指未命中 *.test.cjs/*.test.js 扫描；其中 8 款实际已有 verify.cjs，本次已纳入。']};
const browserFile=path.join(__dirname,'shadow-browser-results.json');
if(fs.existsSync(browserFile)){
  const browser=JSON.parse(fs.readFileSync(browserFile,'utf8'));
  if(browser.status==='passed'&&browser.scenes.length===6){
    result.browserVerification={game:'shadow-theatre',report:'.artifacts/expansion-2026-12/shadow-browser-results.json',status:browser.status,acts:6,checkedAt:browser.finishedAt};
    result.gamesCoverage.find(g=>g.slug==='shadow-theatre').coverage='rules-and-real-canvas-targets; actual mouse complete act 1';
    result.remainingGaps=result.remainingGaps.filter(g=>g.slug!=='shadow-theatre');
    result.limitations.push('皮影另经真实 Chrome Canvas 验证六幕目标与错误轮廓、实际拖动、重开及下一幕；第 1 幕用鼠标拖动完成，第 2–6 幕完成使用测试注入目标姿态，未声称全流程手动拼合。');
  }
}
fs.writeFileSync(path.join(__dirname,'gap-results.json'),JSON.stringify(result,null,2));
baseline.testDiscoveryPattern='**/*.test.cjs and **/*.test.js only';
baseline.gamesWithoutTestFilesMeaning='No matching *.test.* file at baseline snapshot; not a claim of no automated tests. Eight had verify.cjs and are tested by run-gap-tests.cjs.';
if(!baseline.limitations.some(x=>x.includes('verify.cjs')))baseline.limitations.push('Eight of the 22 games without matching test filenames had verify.cjs. See gap-results.json for those runs and added gameplay tests.');
fs.writeFileSync(path.join(__dirname,'baseline-results.json'),JSON.stringify(baseline,null,2));
console.log(JSON.stringify({status:result.status,coveredGames:gamesCoverage.length,existingVerifyScripts:result.existingVerifyScripts,newTestFiles:result.newTestFiles,testSummary,failedTestNames:result.failedTestNames,remainingGaps:result.remainingGaps},null,2));
process.exitCode=processResult.status||0;
