const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {base,root,sha}=require('./review-a-helpers.cjs');
const file=path.join(base,'rule-review-a.json'),r=JSON.parse(fs.readFileSync(file,'utf8')),now=new Date().toISOString();
if(!r.findings.some(f=>f.id==='A-SS-01'))r.findings.push({id:'A-SS-01',severity:'P2',slug:'salvage-shift',status:'open',revision:'b55e5c478187',title:'恢复时无白名单复制货物字段，坏档可覆盖种子生成的类型、重量和价值',source:'games/salvage-shift/engine.js:261,268',impact:'非法 type 导致正常碰撞规则抛错；负 weight 破坏容量规则；额外 value 可以令正常卸货计入十亿元。',reproduction:["const raw=JSON.parse(E.serialize(E.create(9127))); raw.items[0].status='loaded';","分别设置 raw.items[0].type=-1、weight=-100、value=1e9；E.restore(JSON.stringify(raw)) 均接受。","对 type 夹具 start + hitCargo(120) 抛 fragile 错误；对 weight 夹具 E.weight=-100；对 value 夹具 start + interact 后 delivered=1e9。"],qualification:'仅在构造语义坏存档时复现，正常保存数据不会包含 type/weight/value 三个额外字段。合法五夜流程正常通过。',suggestion:'只恢复明确允许保存的字段；items 和 guards 均禁止未校验字段覆盖种子重建的规则数据。保留合法版本 1 存档兼容。',evidence:['salvage-corruption-a.json','salvage-rules-a.json']});
if(!r.reviews['salvage-shift'])r.reviews['salvage-shift']={status:'in-progress-fix-requested',revision:'b55e5c478187',findings:['A-SS-01'],independentValidation:JSON.parse(fs.readFileSync(path.join(base,'salvage-rules-a.json'),'utf8')),evidence:['salvage-rules-a.json','salvage-corruption-a.json']};
const salvageRules=JSON.parse(fs.readFileSync(path.join(base,'salvage-rules-a.json'),'utf8')),salvageFix=JSON.parse(fs.readFileSync(path.join(base,'salvage-corruption-a.json'),'utf8'));
if(salvageFix.legacySaveAnd120ContinuationStepsIdentical&&salvageFix.results.every(x=>x.restoredWithUnknownFieldIgnored)&&salvageFix.revision===salvageRules.revision){
 const f=r.findings.find(f=>f.id==='A-SS-01');f.status='resolved';f.resolution={revision:salvageFix.revision,verifiedAt:now,originalThreeBadFieldsNeutralized:true,nestedExtraFieldsIgnored:7,legacySaveAnd120ContinuationStepsIdentical:true,normalFiveNightsPassed:true,evidence:['salvage-corruption-a.json','salvage-rules-a.json']};
 r.reviews['salvage-shift']={status:'complete-fixed-and-retested',revision:salvageFix.revision,reviewedAt:now,productionSourceUnchanged:salvageFix.sourceUnchanged&&salvageRules.sourceUnchanged,findings:['A-SS-01'],independentValidation:salvageRules,fixValidation:salvageFix,evidence:['salvage-rules-a.json','salvage-corruption-a.json','salvage-corruption-a-before-b55e5c478187.json'],limits:['Unknown fields are ignored rather than rejecting otherwise valid progress; regenerated rule definitions remain authoritative.','Independent complete flow uses normal commands with intermediate save/resume; human play duration was not measured.']};
}
if(!r.findings.some(f=>f.id==='A-PE-01'))r.findings.push({id:'A-PE-01',severity:'P3',slug:'peg-expedition',status:'open',revision:'27885539af6d',title:'购买类型使用原型链 in 判断，非法命令能污染金币，已购买字段允许嵌套数组',source:'games/peg-expedition/engine.js: buy / valid shop.bought',impact:'有效商店状态中 buy(s,toString) 返回 true 并令 gold=NaN；正确 checksum 的 shop.bought=[[heal]] 可恢复为非字符串记录。',reproduction:["在 valid 的 shop 夹具中 E.buy(s,'toString') 返回 true；Number.isFinite(s.gold) 为 false。","把 shop.bought 改成 [['heal']] 后，E.restore(E.serialize(s)) 接受并保留数组元素。"],qualification:'低严重度防御入口问题。UI 仅传固定合法购买类型，没有发现普通玩家通过未修改界面触发 NaN 的路径；完整 24 节点流程正常。',suggestion:'buy 与 bought 校验统一要求字符串和 PRICES 自有键；非法动作原子失败。',evidence:['peg-shop-hardening-a.json']});
if(r.findings.find(f=>f.id==='A-PE-01').status==='open'){r.reviews['peg-expedition'].status='in-progress-minor-fix-requested';r.reviews['peg-expedition'].findings=['A-PE-01'];}
const pegRetestFile=path.join(base,'peg-shop-hardening-retest-a.json');
if(fs.existsSync(pegRetestFile)){
 const fix=JSON.parse(fs.readFileSync(pegRetestFile,'utf8')),normal=JSON.parse(fs.readFileSync(path.join(base,'peg-rules-a.json'),'utf8'));
 if(fix.originalBothReproductionsFixed&&fix.revision===normal.revision&&fix.sourceUnchanged&&normal.sourceUnchanged){
  const f=r.findings.find(f=>f.id==='A-PE-01');f.status='resolved';f.resolution={revision:fix.revision,verifiedAt:now,originalBothReproductionsFixed:true,rejectedSemanticBoughtSaves:fix.rejectedSemanticBoughtSaves,invalidBuyCommandsAtomic:fix.invalidBuyCommandsAtomic,validLegacyShopAndHealRestorePassed:true,unchangedCoreFunctions:fix.unchangedCoreFunctions,changedCoreFunctions:fix.changedCoreFunctions,freshFullCampaign:true,evidence:['peg-shop-hardening-retest-a.json','peg-rules-a.json']};
  r.reviews['peg-expedition']={status:'complete-fixed-and-retested',revision:fix.revision,reviewedAt:now,productionSourceUnchanged:true,findings:['A-PE-01'],independentValidation:normal,fixValidation:fix,evidence:['peg-rules-a.json','peg-shop-hardening-a.json','peg-shop-hardening-retest-a.json'],limits:['Low-severity defensive input/save issue had no unmodified-UI path observed.','Original physics campaign retained; the final fixed source also completed the same fresh legal campaign.','Analytic oracles cover selected physics/scoring; human play duration was not measured.']};
 }
}
const support=JSON.parse(fs.readFileSync(path.join(base,'review-support.json'),'utf8'));
for(const g of support.games){
 const current=sha(fs.readFileSync(path.join(root,'games',g.slug,'engine.js'))),matched=current===g.source.engineSha256;
 r.reviews[g.slug]={status:g.status==='passed'&&matched?'complete-fixed-and-retested-by-support':'pending-support-source-change',reviewer:'/root/baseline_game_audit',reviewedAt:support.completedAt,engineSha256:g.source.engineSha256,productionSourceUnchanged:matched,findings:g.findings.map(f=>f.id),independentValidation:{checks:g.checks,campaign:g.campaign},authorTestReview:g.authorTestAudit,evidence:['review-support.json','review-support.md'],limits:g.limitations};
 r.delegated[g.slug]={reviewer:'/root/baseline_game_audit',evidence:'review-support.json',status:r.reviews[g.slug].status};
 for(const f of g.findings){const normalized={id:f.id,slug:g.slug,severity:f.severity,status:f.resolution==='verified_fixed'?'resolved':'open',title:f.impact,source:'games/'+g.slug+'/engine.js',impact:f.impact,qualification:f.scope,evidence:['review-support.json',...f.originalFiles.map(p=>'support-save-repros/'+p)],resolution:f.fixVerification};const index=r.findings.findIndex(x=>x.id===f.id);if(index<0)r.findings.push(normalized);else r.findings[index]=normalized;}
}
const slugs=require('./plan.json').games.slice(0,10).map(g=>g.slug);r.currentSources=[];
for(const slug of slugs){
 const dir=path.join(root,'games',slug),delivery=JSON.parse(fs.readFileSync(path.join(dir,'delivery.json'),'utf8')),review=r.reviews[slug];
 const manifest=fs.readdirSync(dir).filter(n=>/\.(?:c?js|json|html|css)$/.test(n)&&fs.statSync(path.join(dir,n)).isFile()).map(name=>({name,sha256:sha(fs.readFileSync(path.join(dir,name)))}));
 const revision=sha(JSON.stringify(manifest)).slice(0,12),engineSha256=manifest.find(f=>f.name==='engine.js').sha256;
 let oldManifest=null;if(review?.revision){const p=path.join(base,'rule-review-a-snapshots',slug,review.revision,'review-snapshot.json');if(fs.existsSync(p))oldManifest=JSON.parse(fs.readFileSync(p,'utf8')).manifest;}
 const reviewedEngine=review?.engineSha256||oldManifest?.find(f=>f.name==='engine.js')?.sha256;
 const changes=oldManifest?manifest.filter(f=>oldManifest.find(o=>o.name===f.name)?.sha256!==f.sha256).map(f=>f.name):[];
 const record={slug,deliveryStatus:delivery.status,revision,engineSha256,reviewedRevision:review?.revision||null,reviewedEngineSha256:reviewedEngine||null,rulesSourceMatches:engineSha256===reviewedEngine,changedFilesSinceReview:changes,manifest};r.currentSources.push(record);
}
r.updatedAt=now;r.methodology={assertionCountsAreNotNodeTestCounts:true,productionFilesEdited:false,sourceSnapshotRequiredComplete:true,authorBrowserSuites:'Inspected but not rerun by A; root owns the final unified suite. Independent corridor rendering and backpack bad-save UI recovery used separate Chrome outputs.',limits:['Finite sampled campaigns and boundary checks cannot prove absence of every possible bug.','Some author planning policies were reused with independent live-transition monitoring; this is explicitly labeled per game.','No human play duration measured.']};
const open=r.findings.filter(f=>f.status!=='resolved'),done=slugs.filter(slug=>r.reviews[slug]?.status.startsWith('complete')&&r.currentSources.find(s=>s.slug===slug).rulesSourceMatches&&r.currentSources.find(s=>s.slug===slug).deliveryStatus==='complete');
r.summary={games:10,complete:done.length,pending:slugs.filter(s=>!done.includes(s)),historicalFindings:r.findings.length,resolvedFindings:r.findings.length-open.length,unresolvedFindings:open.map(f=>({id:f.id,slug:f.slug,severity:f.severity})),gamesWithCompleteLegalFlow:10};
r.status=done.length===10&&open.length===0?'complete':'in-progress';if(r.status==='complete')r.completedAt=now;
fs.writeFileSync(file,JSON.stringify(r,null,2));
const coverage={
 'ink-poker':'2,598,960 手独立牌型枚举；9 计分夹具；24 挑战、30 出牌；16 坏档和 23 非法交易复验',
 'paper-spire':'480 伤害/防御对照；24 节点、3 首领、273 合法操作；24 坏档/原子失败；旧档兼容',
 'backpack-frontier':'120 旋转、20,160 放置、12,800 星格、6 配方、40 战斗；3×16 轮；原 2 条 Chrome 故障复验',
 'charm-reels':'7 手算计分；10,800 权重抽取；12 次完整通关、9,344 操作；8 坏档拒绝',
 'peg-expedition':'120 伤害与 7 解析物理对照；94 次发射、24 节点、18 战斗；94 途中续算',
 'ricochet-delvers':'2,000 碰撞、576 合成、112 伤害；132,704 步进、20 波和 4 首领；66 续档/暂停',
 'salvage-shift':'15 地图、420 货物可达；27,103 连续步进、96 拾取、23 交付；五夜通关和 124 次保存检查',
 'summit-journal':'B 组辅助：20 路段、280 次攀移；11,898 断言；5 原始坏档拒绝、3 种包救援续玩',
 'room-drafts':'B 组辅助：三章完整 110 操作；2,671 断言；三机关独立唯一解；4 原始坏档拒绝',
 'corridor-anomalies':'32 异常实际 SVG/Chrome 渲染并逐图目视；24×80 合法判断、保存与重复命令检查'
};
const md=['# 独立规则审查 A：第 1–10 款','',`更新：${now}。状态：${r.status}。已完成 ${done.length}/10，未解决缺陷 ${open.length}。`,'','## 通过条目与当前版本','', '| 游戏 | 独立审查状态 | 本次覆盖 | 当前 revision |','| --- | --- | --- | --- |',...slugs.map(slug=>`| ${slug} | ${r.reviews[slug]?.status||'pending'} | ${coverage[slug]} | ${r.currentSources.find(s=>s.slug===slug).revision} |`),'','计数是各自命名的断言、组合、操作或模拟步数，不能相加当成 node:test 用例数。最终统一作者回归由主会话运行。','', '## 已确认问题与复验','',...r.findings.flatMap(f=>[`### ${f.id} · ${f.slug} · ${f.severity} · ${f.status}`,'',f.title,'',`位置：${f.source}`,'',f.qualification||'',...(f.reproduction||[]).map((s,i)=>`${i+1}. \`${s}\``),'',f.resolution?`修复复验：${JSON.stringify(f.resolution)}`:'修复待交付；不计最终通过。',`证据：${(f.evidence||[]).join('、')}`,'']),'## 范围与限制','','游戏生产代码全程只读。独立脚本、原始反例和来源快照位于本批 artifacts。针对正式 complete 交付冻结快照；currentSources 保存当前每个源文件 SHA-256，rulesSourceMatches 明确规则引擎是否仍匹配复核版本。','','正常流程全部通过真实公开规则操作。复用作者规划策略的项目已明确注明，并对实际状态变更、资源与阶段边界独立监控；边界夹具的人工状态不用于证明通关。有限流程和边界检查无法穷尽所有可能问题；未测量真人游玩时长。'];
fs.writeFileSync(path.join(base,'rule-review-a.md'),md.join('\n')+'\n');console.log(JSON.stringify({status:r.status,summary:r.summary,currentSources:r.currentSources.map(({slug,deliveryStatus,revision,rulesSourceMatches,changedFilesSinceReview,engineSha256})=>({slug,deliveryStatus,revision,rulesSourceMatches,changedFilesSinceReview,engineSha256}))},null,2));
