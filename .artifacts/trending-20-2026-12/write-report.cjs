const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),read=name=>JSON.parse(fs.readFileSync(path.join(__dirname,name),'utf8')),plan=read('plan.json'),threads=read('threads.json');
const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'gamelist.js'),'utf8'),context);const list=context.window.GAME_LIST;
const optional=name=>{try{return read(name);}catch{return null;}},tests=optional('expansion-results.json'),covers=optional('covers/verification.json'),acceptance=optional('final-acceptance.json'),locales=optional('locale-results.json'),lobby=optional('lobby-results.json'),concurrent=optional('concurrent-work.json');
const reviewA=optional('rule-review-a.json'),reviewB=optional('rule-review-b.json'),support=optional('review-support.json'),ux=optional('ux-acceptance.json'),storage=optional('storage-results.json');
const lines=['# 20 款流行玩法扩充记录','','开发开始：2026-12-01。最终验收：2026-12-02。仓库：D:\\boopland\\boopland。验收状态：'+(acceptance?.status==='passed'?'已通过':'进行中')+'。','','## 分类统计','','| 分类 | 本批之前 | 本批新增 | 当前登记 |','| --- | ---: | ---: | ---: |'];
for(const category of ['休闲','益智','解谜','动作','策略','棋牌'])lines.push('| '+category+' | '+plan.baseline.categories[category]+' | '+plan.games.filter(g=>g.category===category).length+' | '+list.filter(g=>g.category===category).length+' |');
lines.push('| 合计 | 129 | 20 | '+list.length+' |','','## 选择与差异','',plan.selectionNote,'',plan.durationNote,'','参考链接为官方商店页面，查询日期为 2026-12-01。旧作的近期活跃度仅作为选型线索，未将全部参考作称为当月榜单或新发售游戏。已避开项目现有的 Shapez 式流水线、Dorfromantik 式六角田园、通用割草和农场种植。','','| 游戏 | 分类 | 目标分钟 | 玩法参考 | 交付 |','| --- | --- | --- | --- | --- |');
for(const g of plan.games){const done=list.some(e=>e.path==='./games/'+g.slug+'/index.html');lines.push('| ['+g.title+'](../games/'+g.slug+'/index.html) | '+g.category+' | '+g.minutes+' | ['+g.inspiration+']('+g.source+') | '+(done?'已登记':'开发中')+' |');}
lines.push('','## 20 个开发会话','','每个会话只负责独立游戏目录，主会话负责公共清单、字体与集成验收。用户明确要求新开 20 个会话；本批已创建 '+threads.length+' 个，对应关系见 [threads.json](../.artifacts/trending-20-2026-12/threads.json)。','','## 玩法自动测试','');
if(tests?.summary)lines.push('独立汇总执行 '+tests.testFiles+' 个测试文件，'+tests.summary.pass+'/'+tests.summary.tests+' 项通过，失败 '+tests.summary.fail+'。包含规则边界、合法通关/多回合模拟、存档及异常数据验证；具体覆盖以各游戏 README 和测试文件为准。');
else lines.push('等待完成交付后汇总运行，尚未形成最终结果。');
if(tests?.standaloneBrowser?.length)lines.push('','另执行 '+tests.standaloneBrowser.length+' 份独立浏览器脚本（背包远征、夜班回收队、街区调度局），'+tests.standaloneBrowser.filter(g=>g.exitCode===0).length+' 份正常退出。它们的场景数独立记录，不混入上述 Node 测试计数。');
lines.push('','规则审查分为第 1–10 款与第 11–20 款，记录可复现的问题、修复和复验，避免把仅修改内部状态的测试当成合法通关证据。','','## 浏览器与小屏检查','');
if(reviewA&&reviewB&&support){
 const findings=[...new Map([...reviewA.findings,...reviewB.games.flatMap(g=>g.findings.filter(f=>f.confirmed)),...support.games.flatMap(g=>g.findings.filter(f=>f.confirmed))].map(f=>[f.id,f])).values()];
 const fixed=findings.filter(f=>f.status==='resolved'||f.resolution==='verified_fixed');
 lines.splice(lines.indexOf('## 浏览器与小屏检查'),0,'独立审查记录 '+findings.length+' 处问题，已复验修复 '+fixed.length+' 处。问题集中于人为构造的语义异常存档或非法 ID 输入：包含数组 ID、继承键和额外字段覆盖。未将这些反例描述为正常游玩必然出现的故障。','','独立证据包含 2,598,960 手五张扑克牌的牌型枚举、弹球碰撞解析对照、真实物理步进、多章节合法动作流程与恢复后状态一致性。具体方法、覆盖范围及作者策略复用情况分别见 [A 组审查](../.artifacts/trending-20-2026-12/rule-review-a.md)、[B 组审查](../.artifacts/trending-20-2026-12/rule-review-b.md) 和 [辅助审查](../.artifacts/trending-20-2026-12/review-support.md)。','');
}
lines.push(lobby?'大厅完成 '+lobby.routes.length+' 次 file/HTTP 进入与返回验证；'+lobby.locales.length+' 种语言检索记录。':'等待大厅集成后检查。');
if(ux?.complete)lines.push('','独立浏览器验收通过 '+ux.summary.passedGames+' 款、'+ux.summary.scenarios+' 组场景，其中 '+ux.summary.verifiedGameplayScenarios+' 组包含真实点击、触控或持续移动后的玩法结果断言；另做 '+ux.summary.rotationChecks+' 次横竖屏检查。页面错误 '+ux.summary.pageErrors+'，资源加载失败 '+ux.summary.resourceFailures+'，未解决候选问题 '+ux.summary.unresolvedCandidates+'。截图已人工复核，证据见 [浏览器验收](../.artifacts/trending-20-2026-12/ux-acceptance.json)。');
if(storage?.status==='passed')lines.push('','浏览器另完成 '+storage.games.reduce((n,g)=>n+g.checks.length,0)+' 次基础损坏存档恢复检查；更深入的语义异常档复现由规则审查单独记录。');
lines.push('','独立检查 320×568、568×320、1280×720，覆盖首次说明界面与开始后的交互。滚动区域中的次要选项与始终可达的主操作分别核验。','','## 插画封面检查','');
lines.push(covers?'本批 '+covers.static.length+' 款封面资源检查，'+covers.renders.length+' 次 SVG 解析渲染，'+covers.lobby.length+' 次大厅 file/HTTP、桌面/移动端实际图片解码与显示检查。':'每款必须有原创场景插画 cover.svg；完成后统一检查显示与构图。');
if(covers?.status==='passed')lines.push('','![20 款新游戏插画](../.artifacts/trending-20-2026-12/covers/all-20-covers.png)');
lines.push('','## 多语言与字体检查','',locales?'捕获 '+locales.results.filter(r=>r.status==='passed').length+' 款八语言词典；错误 '+locales.errors.length+'，未捕获 '+locales.unverified.length+'。':'等待所有词典完成后检查。','','大厅字体仅补入源字体支持的新文案字符，并保留原有字形。原有 129 款的清单和游戏资源另做哈希对比。','','## 验收证据','','- [本批规则和测试汇总](../.artifacts/trending-20-2026-12/expansion-results.json)','- [语言检查](../.artifacts/trending-20-2026-12/locale-results.json)','- [大厅往返检查](../.artifacts/trending-20-2026-12/lobby-results.json)','- [封面检查](../.artifacts/trending-20-2026-12/covers/verification.json)','- [最终验收](../.artifacts/trending-20-2026-12/final-acceptance.json)','','自动测试并不等于穷尽所有操作，也不代表真人完整游玩时长已测量。所有游戏都在本地项目中，未自动提交或发布。','');
if(concurrent)lines.push('## 并行工作保留','','本批期间，独立会话同时修改了口袋停车场与管线工坊的关卡内容。这些改动原样保留；本报告的新增游戏测试汇总仅计算本批 20 款，不将其他会话的测试结果重复计入。详情见 [并行工作记录](../.artifacts/trending-20-2026-12/concurrent-work.json)。','');
fs.writeFileSync(path.join(root,'docs/mini-game-trends-20-2026-12.md'),lines.join('\n'));
console.log(JSON.stringify({games:list.length,report:'docs/mini-game-trends-20-2026-12.md',status:acceptance?.status||'pending'}));
