'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),cp=require('node:child_process');
const root=path.resolve(__dirname,'../..'),out=path.join(root,'docs/game-rating-reports');
process.chdir(root);
const read=name=>JSON.parse(fs.readFileSync(path.join(__dirname,name+'.json'),'utf8'));
const manifest=read('manifest'),baseline=read('browser-baseline'),rules=read('rule-results'),extra=read('extra-rule-results'),suites=read('browser-suite-results'),focused=read('focused-journeys'),layout=read('layout-followup');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const evidencePrefix='../../.artifacts/rating-v2-2026-12/';
const link=(label,file)=>`[${label}](${file})`;
const evidence=(label,file)=>link(label,evidencePrefix+file);
const route=(summary,file,line,limits)=>({kind:'normal-input-outcome',summary,file,line,limits});
// Manually inspected test bodies, not inferred from test titles or PASS counts.
// These are functional routes; none is a subjective rating or proof of all v2.0 gates.
const routes={
 'freecell':route('种子 1：鼠标逐步收齐，刷新、撤销胜利、再完成和下一局','games/freecell/tests/browser-check.cjs',101,'只确认 1 局完整鼠标流程；三局笔记最后一页另用存档样例，不算普通流程。'),
 'pencil-kakuro':route('普通入口开始 easy → medium → hard 三段旅程，逐格输入及中途刷新','games/pencil-kakuro/browser-test.cjs',87,'答案由题库读取；证明流程与输入，不证明新手推理体验。'),
 'akari-lanterns':route('24 关通过鼠标逐格放灯，下一关、全通关及恢复','games/akari-lanterns/browser-test.js',102,'使用已知解规划输入；难度和提示价值仍需体验判断。'),
 'ink-poker':route('PAPER 种子：320px 德语界面完成 24 试炼和商店决策','games/ink-poker/browser.test.cjs',170,'规划读取引擎的最优手牌；还需独立策略对照和节奏评价。'),
 'paper-spire':route('PAPER 种子：568×320 德语界面完整旅程到胜利，再重开','games/paper-spire/browser.test.cjs',71,'独立求解器提供行动序列；只确认这一条完整路线。'),
 'backpack-frontier':route('种子 123：短横屏触摸操作 16 轮到失败结局并重开','games/backpack-frontier/browser-check.cjs',53,'胜利用例载入求解器已完成存档，不能当作另一条普通输入获胜路线。'),
 'charm-reels':route('PAPER-012：真实按钮操作完成 12 章、胜利、重开及返回','games/charm-reels/browser.test.cjs',116,'独立规划器给出策略；第二条不同策略尚未核实。'),
 'room-drafts':route('320px 德语：真实地图、房间和谜题控件完成三章','games/room-drafts/browser.test.cjs',63,'使用求解器规划路线；不把快速自动化时长当作玩家通关时长。'),
 'corridor-anomalies':route('四章 80 次真实方向按钮决策、完成图鉴和结局','games/corridor-anomalies/browser.test.cjs',97,'通过 SVG 结构比较识别异常；不能据此证明肉眼辨识难度合理。'),
 'summit-journal':route('20 段、280 次移动、4 个营地，通过可见控件到登顶与重开','games/summit-journal/browser.test.cjs',190,'仅一条既定攀爬路线；失败与绳索用例另使用引擎存档。'),
 'night-guestbook':route('普通 UI 完成十夜，在第四夜刷新续玩','games/night-guestbook/browser.test.cjs',76,'规划读取公开线索接口；仍需对照不同接待策略及文本理解。'),
 'rescue-dispatch':route('8 日完整战役，214 次 UI 行动，完成 47/48 个委托','games/rescue-dispatch/browser-check.cjs',99,'使用成功率预览规划队伍；尚不证明其他策略的平衡。'),
 'deep-dig-notebook':route('鼠标和键盘逐步回放合法开采与购买，完成 12 个目标','games/deep-dig-notebook/browser.test.cjs',51,'规划器提供路线；失败救援用例另载入耗尽存档。'),
 'relic-cabinet':route('逐个真实鉴定、图鉴与提交按钮完成 24 案并选择结局','games/relic-cabinet/browser.test.cjs',66,'根据数据预先求解；需另外评价线索可读性与实际推理体验。'),
 'seat-harmony':route('32 关逐人选择座位，验证约束、结算及后续关卡','games/seat-harmony/browser.test.cjs',83,'独立求解器提供座位答案；不从解题速度推断难度。'),
 'skybound-caravan':route('PAPER/swift、MOSS/bastion、GLASS/ember 三条鼠标或触摸完整胜利路线','games/skybound-caravan/browser.test.cjs',19,'另有真实输入失败重试；576 个后段布局组合使用本次取得的存档，不重复计作通关；D8 听感未完成。'),
 'one-page-detective':route('三案各 6 物证、2 矛盾、时间线、结案；错误组合、人物、重置和恢复','' + '.artifacts/rating-v2-2026-12/focused-journeys.cjs',1,'解答预先读取案件定义；尚未完成叙事和推理体验的逐项编辑评价。'),
 'lights-out':route('3×3、4×4、5×5 各完成一局，提示、撤销、重开及下一局','' + '.artifacts/rating-v2-2026-12/focused-journeys.cjs',1,'根据可见灯状态求解，未注入棋盘；无声设计的适用性仍待确认。'),
 'pencil-nonogram':route('第 1、6、12 页逐格点选通关，覆盖 5×5、8×8、10×10','' + '.artifacts/rating-v2-2026-12/focused-journeys.cjs',1,'采用已知图案答案；本轮未独立验证连续拖动和整笔撤销体验。'),
 'paper-wardrobe':route('3 套不同搭配的创作、保存、防重复、刷新、删除和实际 PNG 导出','' + '.artifacts/rating-v2-2026-12/focused-journeys.cjs',1,'仅自由装扮流程；短横屏收藏册入口失效，切回桌面后才完成管理与导出检查。')
};
const special={
 'mahjong-solitaire':{kind:'initial-fixture-pointer-outcome',summary:'注入初始 journey/20261201 后，真实鼠标完成 3×144 张牌；最后的结局恢复另用存档',file:'games/mahjong-solitaire/browser-check.js',line:188,limits:'未注入中途进度，但普通入口到该旅程的完整链路不能由此用例单独证明。'},
 'pencil-bridges':{kind:'synthetic-dom-outcome',summary:'24 关使用 DOM .click() 连续触发提示；只证明提示与结算衔接',file:'games/pencil-bridges/tests/browser.test.cjs',line:147,limits:'不是普通鼠标/触摸逐步解谜。'},
 'card-shop-notebook':{kind:'synthetic-dom-outcome',summary:'14 日经营在 page.evaluate 中循环 DOM .click()；只证明处理器流程',file:'games/card-shop-notebook/browser.test.cjs',line:99,limits:'绕过了真实输入的可达性和时间推进，不能认定正常游玩流程。'},
 'peg-expedition':{kind:'ending-fixture',summary:'胜负画面从引擎跑出的结局存档载入；有实际投球局部输入',file:'games/peg-expedition/browser.test.cjs',line:173,limits:'未认定从普通入口开始的整条 UI 旅程。'},
 'sky-traffic':{kind:'ending-fixture',summary:'胜负结局从引擎存档载入；另有实际调度、降落和离场局部路线',file:'games/sky-traffic/browser.test.cjs',line:183,limits:'未认定完整正常输入战役。'},
 'siege-tactics':{kind:'partial-normal-route',summary:'真实 UI 完成第一场战斗；后续胜负用例使用预置局面',file:'games/siege-tactics/browser-check.js',line:31,limits:'尚不能当作完整战役和前中后代表流程。'}
};
const issues=[
 {id:'V2-001',slug:'paper-wardrobe',severity:'P1',dimension:'D10',cap:5,title:'568×320 隐藏收藏册和帮助唯一入口',steps:'新建搭配并保存 → 将视口切为 568×320 → 查找收藏册/帮助 → 切回 1280×720 对照',expected:'收藏册和帮助入口在短横屏仍可达，允许调整排版或提供替代入口。',actual:'@media(max-height:500px) 将 .header-actions 设为 display:none；#album、#help 均在其中，没有替代入口。该布局无法查看和管理已存搭配。',frequency:'本轮实测复现；CSS 条件确定性触发，未声称实体手机复测。',source:'games/paper-wardrobe/style.css',line:6,evidence:['journeys/paper-wardrobe/short-landscape-hidden-controls.png','focused-journeys.json']},
 {id:'V2-002',slug:'paper-wardrobe',severity:'P2',dimension:'D10',title:'320px 长译文挤出右侧控件',steps:'320×568 分别载入 de、fr、pt-BR',actual:'页面横向超出 33、18、24px；德语/葡语帮助及最右分类触区在视口外。与 V2-001 同归 D10，不叠加固定扣分。',evidence:['layout-followup/paper-wardrobe-de-320x568.png','layout-followup.json']},
 {id:'V2-003',slug:'paper-pinball',severity:'P2',dimension:'D10',title:'320px 德语帮助入口被挤出',steps:'320×568 载入 de，观察顶部和右侧',actual:'横向超出 29px，帮助按钮中心不可命中；弹台右侧和右侧按键部分裁切，仍有可用的右翻板触区。',evidence:['layout-followup/paper-pinball-de-320x568.png','layout-followup.json']},
 {id:'V2-004',slug:'pencil-fences',severity:'P2',dimension:'D10',title:'320px 德语地图入口与棋盘右侧裁切',steps:'320×568 载入 de 第一关',actual:'横向超出 52px，地图文字与棋盘右侧部分越界；被检查的边线中心仍可命中，不夸大为完全不可操作。',evidence:['layout-followup/pencil-fences-de-320x568.png','layout-followup.json']},
 {id:'V2-005',slug:'echo-maze',severity:'P2',dimension:'D10',title:'320px 德语右侧内容裁切',steps:'320×568 载入 de，等待字体完成',actual:'横向超出 16px，右侧进度/棋盘边缘裁切；方向与回声操作仍在视口内。',evidence:['layout-followup/echo-maze-de-320x568.png','layout-followup.json']},
 {id:'V2-006',slug:'paper-reversi',severity:'P2',dimension:'D10',title:'320px 德语说明及重开文字部分裁切',steps:'320×568 载入 de',actual:'横向超出 44px；右侧说明、重开文本部分超出，按钮中心仍可命中。',evidence:['layout-followup/paper-reversi-de-320x568.png','layout-followup.json']},
 {id:'V2-007',slug:'kite-on-the-wind',severity:'P2',dimension:'D10',title:'320px 德语指南按钮移出视口',steps:'320×568 载入 de',actual:'横向超出 25px，顶部指南按钮中心不可命中，主要开始/飞行操作可见。',evidence:['layout-followup/kite-on-the-wind-de-320x568.png','layout-followup.json']}
];
const dimensionNames=['核心玩法与趣味性','操作手感与即时反馈','规则引导与信息表达','难度、平衡与公平性','内容与流程完成度','深度与持续体验价值','美术表现与风格一致性','音效与声音设计','性能与运行稳定性','设备适配、易用性与本地化'];
const weights=[25,12,8,10,10,10,8,4,7,6];
const bySlug=a=>new Map(a.map(x=>[x.slug,x]));const bm=bySlug(baseline.games),rm=bySlug(rules.games),fm=bySlug(focused.games);
const fingerprints=[];
for(const g of manifest.games)for(const f of g.sources){const actual=hash(fs.readFileSync(f.path));assert.equal(actual,f.sha256,'Source changed: '+f.path);fingerprints.push({path:f.path,sha256:actual});}
const shared=['gamelist.js','games.html','i18n.js','analytics.js'].filter(fs.existsSync).map(file=>({path:file,sha256:hash(fs.readFileSync(file))}));
for(const file of ['gamelist.js','games.html'])assert.equal(hash(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')),hash(cp.execFileSync('git',['show','HEAD:'+file],{encoding:'utf8',windowsHide:true}).replace(/\r\n/g,'\n')),'Ranking source unexpectedly changed: '+file);
const rows=manifest.games.map(g=>{
 const b=bm.get(g.slug),r=rm.get(g.slug),e=extra.filter(x=>x.slug===g.slug),s=suites.results.filter(x=>x.slug===g.slug),f=fm.get(g.slug),flow=routes[g.slug]||special[g.slug]||{kind:'not-yet-certified',summary:'尚未核实普通输入完整流程',limits:'不表示该游戏无法通关；仅表示当前批次尚无经审核的相应证据。'};
 const gameIssues=issues.filter(x=>x.slug===g.slug),hasP1=gameIssues.some(x=>x.severity==='P1');
 const gaps=['逐维体验观察与理由尚未完成，D1–D7、D9、D10 不从脚本通过率或缩略图推算','最低覆盖需逐项闭合：失败/重试、代表样本或策略、各关键状态的四类视口与八语言、连续运行与切出恢复'];
 if(flow.kind!=='normal-input-outcome')gaps.unshift('尚缺经核验的普通输入开始至目标达成/结算流程');
 if(g.audioSources.length)gaps.push('D8：缺实际听感、静音及切出恢复的听音记录');
 else if(g.slug!=='one-page-detective')gaps.push('D8：尚需确认无声设计是否符合 N/A 条件；静态未检出音频不自动等于不适用');
 if(hasP1)gaps.push('存在 P1，需先修复并复测，才能参榜');
 const audioStatus=g.slug==='one-page-detective'?'not-applicable-confirmed':g.audioSources.length?'listening-required':'applicability-pending';
 return{id:g.id,slug:g.slug,title:g.title,category:g.category,entry:g.entry,sourceHash:g.sourceHash,status:hasP1?'需整改':'待评',eligible:false,total:null,rank:null,dimensions:dimensionNames.map((name,i)=>({id:'D'+(i+1),name,weight:weights[i],status:i===7&&audioStatus==='not-applicable-confirmed'?'N/A':'待评',score:null,reason:i===7&&audioStatus==='not-applicable-confirmed'?'README 明示无音效，三案实际指针流程的收证、错误及结案均有视觉/文字反馈。':null,cap:i===9&&hasP1?5:null})),audio:{status:audioStatus,sourcePaths:g.audioSources},evidence:{baselineSamples:b.localeChecks.length,baselinePageErrors:b.errors,ruleTests:r.tests,ruleStatus:r.status,extraRuleChecks:e,browserSuites:s.map(({slug,tail,...x})=>x),functionalRoute:flow,focused:f?{status:f.status,samples:f.samples,inputs:f.inputs.length,startedAt:f.startedAt,finishedAt:f.finishedAt,checks:f.checks}:null,visualTriage:'current contact sheets visually inspected; thumbnail triage only'},issues:gameIssues.map(x=>x.id),remaining:gaps};
});
assert.equal(rows.length,151);assert.equal(new Set(rows.map(x=>x.slug)).size,151);assert(rows.every(x=>x.total===null&&x.rank===null&&!x.eligible));
const counts={games:rows.length,baselineSamples:rows.reduce((n,r)=>n+r.evidence.baselineSamples,0),nodeRuleGames:rules.summary.passed,extraRuleScripts:extra.length,extraRuleGames:new Set(extra.map(x=>x.slug)).size,ruleGames:new Set([...rules.games.filter(x=>x.status==='passed').map(x=>x.slug),...extra.filter(x=>x.code===0).map(x=>x.slug)]).size,browserScripts:suites.results.length,browserPassed:suites.results.filter(x=>x.status==='passed').length,browserBaselineOutdated:suites.results.filter(x=>x.status!=='passed').length,browserGames:new Set(suites.results.map(x=>x.slug)).size,normalInputOutcomeGames:rows.filter(x=>x.evidence.functionalRoute.kind==='normal-input-outcome').length,audioListeningRequired:rows.filter(x=>x.audio.status==='listening-required').length,formal:0};
assert.equal(counts.baselineSamples,4832);assert.equal(counts.ruleGames,137);assert.equal(counts.audioListeningRequired,41);
const report={date:'2026-12-05',timezone:'Asia/Shanghai',ruleVersion:'v2.0',state:'incomplete',reason:'严格覆盖及编辑分项尚未齐全；当前工具不支持音频输入，实际听感需人工记录。',commit:manifest.commit,environment:{os:process.platform,browser:baseline.browserVersion,entry:'file://',viewports:[[320,568],[568,320],[768,1024],[1280,720]],languages:['zh-CN','en','ja','ko','fr','de','es','pt-BR'],input:'isolated headless Chrome; mouse/keyboard; selected routes use emulated touch; no physical mobile device'},counts,rankingUnchanged:true,sharedFingerprint:shared,issues,games:rows};
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'2026-12-05-v2-readiness.json'),JSON.stringify(report,null,2)+'\n');
fs.writeFileSync(path.join(__dirname,'source-verification.json'),JSON.stringify({date:'2026-12-05',commit:manifest.commit,files:fingerprints,shared},null,2)+'\n');
const md=[];const add=s=>md.push(s);
add('# 151 款小游戏 v2.0 严格复评记录（未完成）\n');
add('日期：2026-12-05（Asia/Shanghai） · 规则：[v2.0](../game-rating-rules.md) · 基准提交：`'+manifest.commit+'`\n');
add('**这是一份验证进度和证据账本，不是新评分榜。151 款尚未全部满足严格复评要求，正式综合分和新名次均未发布。旧版 `gamelist.js` 分数及大厅顺序保持原样。**\n');
add('本批包含新增的《纸上远征：浮岛商旅》。采用用户确认的“逐款验证，证据齐全后再更新排序”方式；不会用自动化通过率、历史四维分数或功能数量替代十维体验评分。\n');
add('## 当前完成情况\n');
add('| 项目 | 本轮结果 | 能证明什么 / 不能证明什么 |\n| --- | --- | --- |');
add('| 清单和版本 | 151 款，逐款源码指纹；共享脚本另记指纹 | 指向本轮检查对象，不代表质量分数。 |');
add('| 启动、视口及语言采样 | 151 × 4 视口 × 8 语言 = 4,832 组；未记录到页面脚本异常 | 部分仍处于开始/帮助状态；不等于所有游戏状态已覆盖，更不等于 151 款通关。 |');
add('| 规则自动化 | 128 款所选 Node 测试通过，另 9 款的 10 个 verify 脚本通过，共 137 款 | 规则与边界的辅助证据；未选到脚本不等于游戏质量低。 |');
add('| 专项浏览器脚本 | 51 款的 53 个脚本，52 通过、1 个旧基线断言失败 | 已检查失败来自测试自身的清单数量假设；不算游戏故障。 |');
add('| 经源码与执行日志核对的正常输入目标流程 | '+counts.normalInputOutcomeGames+' 款至少有一条；见下方明细 | 可证明对应输入流程到达结算/目标；不能自动证明趣味、难度、长期平衡或所有最低覆盖。 |');
add('| 画面初筛 | 已查看全部 151 款当前基线截图的 13 张联系表 | 仅初筛是否渲染，不能替代开始、游玩、结算和动态美术评价。 |');
add('| 声音 | 41 款运行源码含声音实现，实际听感均待补 | 本轮成功录制一个样本，但工具不支持音频输入；没有声称听过，也没有把听不到标成 N/A。 |');
add('| 正式评分与排序 | 0 款发布正式 v2.0 分数；不更新排名 | 分项缺证据就保持待评；《纸间衣橱》另有 P1，应标需整改。 |\n');
add('## 环境、证据种类与边界\n');
add('- Windows，Chrome `'+baseline.browserVersion+'`，隔离的无头浏览器；主要入口为本地 `file://`。部分专项脚本还验证了静态 HTTP 子目录。\n- 基线视口：320×568、568×320、768×1024、1280×720。语言：zh-CN、en、ja、ko、fr、de、es、pt-BR。专项脚本可能另含更多视口，具体以日志为准。\n- 真实浏览器鼠标/键盘事件、模拟触摸、DOM `.click()`、引擎模拟和存档注入分别记载。没有进行实体手机、Safari、Firefox 或屏幕阅读器验证。\n- 基线的通用方向键可能不适用于某款游戏，不能当作有效游玩动作；部分截图仍为开始页。八语言采样检查结构与布局，尚未形成逐款全部关键动态文案和译文语义的完整复核。\n- 自动化执行时长只表示脚本用时，不能写成真实玩家体验时长。求解器和已知答案可辅助验证流程，但不能用于推断推理难度、手感或趣味。\n- 自定义三案/三局流程最快只有数秒，仍需补充有代表性的连续运行、切出恢复和编辑体验记录。\n');
add('## 已核实的流程证据\n');
add('下面的“正常输入”仅指浏览器实际鼠标、键盘或模拟触摸从正常开始推进到目标；并不表示该款已经满足 v2.0 全部参榜条件。\n');
add('| 游戏 | 实际覆盖 | 明确限制 | 源码依据 |\n| --- | --- | --- | --- |');
for(const r of rows.filter(r=>r.evidence.functionalRoute.kind!=='not-yet-certified')){const f=r.evidence.functionalRoute;add(`| ${r.title} | ${f.kind==='normal-input-outcome'?'正常输入：':'补充/局部证据：'}${f.summary} | ${f.limits} | ${link('脚本第 '+f.line+' 行','../../'+f.file)} |`);}
add('\n所有以上脚本均为本轮重新运行。部分专项用例与其他局面复查共用一个脚本，通过整份脚本不能把其中的注入存档也算成普通通关。\n');
add('## 已复现问题\n');
for(const i of issues){const game=rows.find(r=>r.slug===i.slug);add(`### ${i.id} · ${i.severity} · ${game.title} · ${i.title}\n`);add(`- 归属维度：${i.dimension}${i.cap?'；该维度最高 '+i.cap+' 分，存在 P1 时不参榜':''}。\n- 复现：${i.steps}。\n- 实际结果：${i.actual}\n- 证据：${i.evidence.map(f=>evidence(path.basename(f),f)).join('、')}。\n- 复验条件：在对应语言和视口重新检查按钮可见、可触达及相关流程，不能只验证页面不报错。\n`);}
add('### 不计入游戏扣分的事项\n');
add('- 《浮岛商旅》的 `integration.test.cjs` 用 `HEAD` 的游戏数加 1 作为预期；该游戏已经在 HEAD 中，实际 151 被错误地与 152 比较。这是测试基线过期。其独立浏览器和键盘脚本均通过；本轮不把这个断言作为游戏 P0/P1。\n- 《山道速降》法语初筛曾报横向溢出 11px，等待字体完成后独立重载没有复现，记为初筛疑点消除。\n- 《方格战记》《墨牌工坊》《地底手记》在弹层打开时检测到背景横向超出，但弹层主要动作仍可达；影响程度待进一步复查，未直接定级或扣分。\n- 其他游戏没有出现在问题表，不代表没有问题。\n');
add('## 151 款逐款账本\n');
add('按登记 ID 排列，**不是名次**。所有综合分与新名次均为空。“未核实”表示证据尚未审定，不能理解成游戏失败。规则列只记录本轮所选脚本，专项列中的数量是脚本数。\n');
add('| ID | 游戏 | 规则脚本 | 专项浏览器 | 正常输入目标流程 | D8 声音 | 状态 / 已知问题 |\n| ---: | --- | --- | --- | --- | --- | --- |');
for(const r of rows){const e=r.evidence,hasExtra=e.extraRuleChecks.some(x=>x.code===0),ruleText=e.ruleStatus==='passed'?'通过':hasExtra?'verify 通过':'未选到脚本',bs=e.browserSuites.length?e.browserSuites.filter(x=>x.status==='passed').length+'/'+e.browserSuites.length+' 通过':'—',flowText=e.functionalRoute.kind==='normal-input-outcome'?'已有对应流程':e.functionalRoute.kind==='not-yet-certified'?'未核实':'仅局部/补充证据',audio=r.audio.status==='listening-required'?'待人工听音':r.audio.status==='not-applicable-confirmed'?'N/A（无声设计）':'适用性待核实';add(`| ${r.id} | ${link(r.title,'../../'+r.entry.replace(/^\.\//,''))} | ${ruleText} | ${bs} | ${flowText} | ${audio} | ${r.status}${r.issues.length?'；'+r.issues.join('、'):''} |`);}
add('\n## 剩余工作与切换条件\n');
add('1. 为尚未核实的游戏补普通输入完整流程；继续核实已有专项脚本，避免把预置局面误计为完整游玩。\n2. 逐款闭合 v2.0 最低样本：短局 3 局、前中后代表关卡、策略/随机类至少两条路线，适用的失败重试及全部关键状态。\n3. 补鼠标/触摸、长文案、动态语言、连续运行与切出恢复记录；已有证据能复用时，先核对版本与实际覆盖。\n4. 取得 41 款的人工听感记录；其余游戏逐款确认声音适用性。可填写[人工声音验收表](2026-12-05-audio-review.md)。本工具当前不能完成主观听音，这部分需要外部证据。\n5. 对每款 D1–D10 写明观察、短板和证据后再给 0.5 分档；未测项不填零分或均值。修复并复验已知 P1 后才能参榜。\n6. 全批证据齐全后，统一计算、复核同分稳定排序，再同步历史评分表和 `gamelist.js`。当前没有执行这一步。\n');
add('## 可追溯文件\n');
add('- '+link('机器可读的逐款状态、空分项及问题记录','2026-12-05-v2-readiness.json')+'。\n- '+evidence('151 款清单和源码指纹','manifest.json')+'；'+evidence('结束时源码逐文件核对','source-verification.json')+'。\n- '+evidence('基线结果','browser-baseline.json')+'、'+evidence('规则脚本结果','rule-results.json')+'、'+evidence('补充规则结果','extra-rule-results.json')+'。\n- '+evidence('专项浏览器结果和日志路径','browser-suite-results.json')+'、'+evidence('4 款追加流程','focused-journeys.json')+'、'+evidence('布局二次复查','layout-followup.json')+'。\n- 新产生的专项截图归档于 `../../.artifacts/rating-v2-2026-12/suite-output/`，避免覆盖各游戏原有验收快照；当前基线在同目录的 `screens/`，图像初筛在 `contact-sheets/current-*.jpg`。\n- 测试未改动游戏实现。验证时生成的已有跟踪截图已先归档，再恢复到原样。\n');
fs.writeFileSync(path.join(out,'2026-12-05-v2-audit.md'),md.join('\n')+'\n');
const am=['# v2.0 人工声音验收表（待填写）\n','评估批次：2026-12-05 · 基准提交：`'+manifest.commit+'` · [完整复评进度](2026-12-05-v2-audit.md)\n','运行源码中识别到下列 41 款包含声音实现。**本表全部待听，没有预填分数。** 当前代理能捕获声音文件，但工具不支持音频输入，不能提供主观听感验证。剩余 110 款未检出上述实现，不自动表示 D8 可记 N/A。\n','## 每款如何验收\n','按普通入口开启声音，听取核心操作、成功/失败、重复或背景循环；再检查静音、恢复声音、暂停和切出返回。只记录游戏实际具备的声音。记录设备、浏览器、扬声器/耳机、音量、实际时长和版本。出现不适、爆音或不同步时记录触发场景；没有配乐本身不扣分。\n','评分：0–10，按 0.5 分递增。3 分为明显干扰或不可靠；6 分为基本可用；8 分为提示清楚、同步舒适且控制有效；9–10 分需更充分场景支持。依据[规则 D8](../game-rating-rules.md)，不能因无法听音填写 N/A。\n','## 待验收清单\n','| ID | 游戏 | 本轮源码指纹（前 12 位） | 听音人 / 日期 / 设备 | 场景与实际听感 | 静音 / 暂停 / 切出恢复 | D8 分数 | 证据或记录位置 |\n| ---: | --- | --- | --- | --- | --- | --- | --- |'];
for(const r of rows.filter(r=>r.audio.status==='listening-required'))am.push(`| ${r.id} | ${link(r.title,'../../'+r.entry.replace(/^\.\//,''))} | \`${r.sourceHash.slice(0,12)}\` | 待填 | 待填 | 待填 | 待评 | 待填 |`);
am.push('\n## 可复制的单款记录\n','```text\n游戏 / slug：\n提交或源码指纹：\n听音人 / 日期：\n系统 / 浏览器 / 输出设备 / 音量：\n实际时长（分钟）：\n听取场景（核心操作 / 成功 / 失败 / 循环）：\n同步和提示是否清楚，重复是否舒适：\n静音、重新开启、暂停、切出返回的实际结果：\n问题及复现步骤：\nD8 分数（0.5 分递增）及理由：\n未验证场景：\n```\n','人工记录补齐 D8 后，仍须结合其他维度及本批完整覆盖再决定是否参榜；本表本身不产生综合分或名次。\n');
fs.writeFileSync(path.join(out,'2026-12-05-audio-review.md'),am.join('\n')+'\n');
console.log(JSON.stringify({counts,written:['docs/game-rating-reports/2026-12-05-v2-audit.md','docs/game-rating-reports/2026-12-05-v2-readiness.json','docs/game-rating-reports/2026-12-05-audio-review.md'],sourceFilesChecked:fingerprints.length,rankingUnchanged:true},null,2));
