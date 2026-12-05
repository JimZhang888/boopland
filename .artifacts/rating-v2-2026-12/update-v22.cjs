'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'../..');process.chdir(root);
const out='docs/game-rating-reports',policy=JSON.parse(fs.readFileSync('docs/game-rating-policy.json','utf8'));
const prior=JSON.parse(fs.readFileSync(out+'/2026-12-05-v2-readiness.json','utf8')),added=JSON.parse(fs.readFileSync(path.join(__dirname,'additional-journeys.json'),'utf8'));
const adjustments=new Map(policy.traditionalPenalty.games.map(g=>[g.slug,g]));
const additions=new Map(added.games.map(g=>[g.slug,g]));
const data=structuredClone(prior);data.ruleVersion=policy.version;data.reason='按用户要求排除声音并增加传统牌棋偏好扣分；其余严格流程与逐维评价继续补齐。';
data.policyPath='docs/game-rating-policy.json';data.counts.audioListeningRequired=0;data.counts.audioExcluded=data.games.length;data.counts.traditionalPenaltyGames=adjustments.size;
data.rankingUnchanged=false;
data.lobbyRanking={version:'v1+traditional-2',report:'docs/game-rating-reports/2026-12-05-lobby-ranking.json',strictV22Published:false};
data.sharedFingerprintScope='历史实测时的公共文件指纹；大厅偏好调整后的清单版本见 lobbyRanking.report。';
for(const g of data.games){
 g.dimensions=g.dimensions.filter(d=>d.id!=='D8');g.audio={status:'excluded-by-user',affectsEligibility:false,sourcePaths:g.audio.sourcePaths};g.applicableWeightTotal=96;g.baseScore=null;g.preferenceDeduction=adjustments.has(g.slug)?2:0;g.rankingScore=null;
 g.remaining=g.remaining.filter(x=>!x.startsWith('D8：'));g.evidence.functionalRoute.limits=g.evidence.functionalRoute.limits.replace('；D8 听感未完成。','。').replace('；无声设计的适用性仍待确认。','。');
 const a=additions.get(g.slug);
 if(a?.status==='passed'){
  g.evidence.functionalRoute={kind:'normal-input-outcome',summary:a.checks.join('；'),file:'.artifacts/rating-v2-2026-12/additional-journeys.cjs',limits:'浏览器实际输入与模拟触摸；部分路线由独立求解器、关卡已知解或可见提示规划；不等于玩家真实通关时长或主观趣味评测。'};
  g.evidence.additional={status:a.status,outcomes:a.outcomes,rounds:a.rounds,inputs:a.inputs,mouse:a.mouse,touchInputs:a.touchInputs,elapsedMs:a.elapsedMs,layoutLocaleSamples:a.matrix.length,pageErrors:a.errors,evidenceFile:'.artifacts/rating-v2-2026-12/additional-journeys.json'};
  g.remaining=g.remaining.filter(x=>!x.startsWith('尚缺经核验的普通输入'));
 }
 assert.equal(g.dimensions.length,9);assert.equal(g.dimensions.reduce((n,d)=>n+d.weight,0),96);assert.equal(g.total,null);
}
data.counts.normalInputOutcomeGames=data.games.filter(g=>g.evidence.functionalRoute.kind==='normal-input-outcome').length;
data.counts.additionalGames=added.games.filter(g=>g.status==='passed').length;data.counts.additionalOutcomes=added.games.reduce((n,g)=>n+g.outcomes,0);data.counts.additionalMatrixSamples=added.games.reduce((n,g)=>n+g.matrix.length,0);
fs.writeFileSync(out+'/2026-12-05-v2.2-readiness.json',JSON.stringify(data,null,2)+'\n');
const title=slug=>data.games.find(g=>g.slug===slug).title;
const lines=['# 151 款小游戏 v2.2 复评进度\n',
'日期：2026-12-05。当前规则：[九维评分与传统牌棋偏好调整](../game-rating-rules.md)。本文件是当前有效进度，v2.0 记录仅保留作历史证据。\n',
'**整批严格复评尚未完成，没有发布正式 v2.2 榜单，也没有把待评分数写入大厅。**\n',
'大厅已接入独立的过渡排序 `v1+traditional-2`：四维历史基础分加上 20 款传统牌棋减 2 分。详见[实际榜单数据](2026-12-05-lobby-ranking.json)和[当前评分表](../game-ratings.md)。这不会补齐或替代本文件记录的九维待评项。\n',
'## 已确认的评分政策\n',
'- 所有 151 款都不计声音，不需要人工听感记录。D1–D7、D9、D10 原始权重合计 96，统一归一到百分制。',
'- 传统牌类、棋类按最终百分制减 2 分；明确名单目前共 20 款，见[扣分名单及边界](traditional-games-adjustment.md)。',
'- 卡牌构筑与卡片经营不因使用卡片扣分。原始分项、基础综合分、偏好扣分、榜单得分分别保存。',
'- 初始的完整流程、触摸、关键状态、八语言及稳定性要求仍然适用；声音排除不等于这些检查自动通过。\n',
'## 已完成的验证\n',
'| 项目 | 数量 / 结果 |\n| --- | --- |',
'| 基线视口与语言采样 | 151 款、4,832 组；不等于逐款通关 |',
'| 规则脚本覆盖 | 137 款所选规则脚本通过 |',
'| 原有专项浏览器脚本 | 53 个：52 通过，1 个过期基线断言；不计为游戏故障 |',
`| 经核对的正常输入目标流程 | ${data.counts.normalInputOutcomeGames} 款至少一条；仍须按各款覆盖范围评价 |`,
`| 本轮追加 | ${data.counts.additionalGames} 款、${data.counts.additionalOutcomes} 次关卡/短局/作品目标达成，${data.counts.additionalMatrixSamples} 组关键状态视口语言采样 |`,
'| 当前正式分数发布 | 0 款；不存在旧版分数换算或未测项补分 |\n',
'新增流程采用 Chrome 158、实际鼠标/键盘与模拟触摸，不注入游戏进度，不加速游戏时钟。部分游戏启用了浏览器减少动态效果偏好。求解器和已知解只负责规划操作。输入脚本的 10–47 秒执行时长不代表人的游玩时长。\n',
'| 游戏 | 本轮实际达成 | 鼠标/触摸动作数 | 执行秒数 | 关键状态矩阵组数 |\n| --- | --- | ---: | ---: | ---: |'];
for(const a of added.games)lines.push(`| ${title(a.slug)} | ${a.rounds.map(x=>x.level?`第 ${x.level} 关`:x.page?`第 ${x.page} 页`:x.letter?`第 ${x.letter} 封`:x.work?`第 ${x.work} 作`:x.pairs?`${x.pairs} 对`:x.id||'一局').join('、')} | ${a.inputs} | ${(a.elapsedMs/1000).toFixed(1)} | ${a.matrix.length} |`);
lines.push('\n补测记录与截图：[additional-journeys.json](../../.artifacts/rating-v2-2026-12/additional-journeys.json)。公开入口、游玩和结局截图在同目录 `additional/<slug>/`。已查看本轮开始与目标达成的图像联系表。\n',
'## 后续评分所需工作\n',
`- 仍有 ${151-data.counts.normalInputOutcomeGames} 款尚未核实普通输入完整目标流程；已有流程也不代表所有模式、策略样本和失败路径均已覆盖。`,
'- 逐款补齐有代表性的连续运行、切出返回、实际反馈观察及九个维度的编辑评分依据。不能用自动化解题速度推断难度，也不能只由通过率推断趣味或稳定性。',
'- 《纸间衣橱》的短横屏收藏册入口问题仍为 P1，D10 最高 5 分；修复复验之前不具备正式参榜资格。其他复现问题沿用[历史检查记录中的证据](2026-12-05-v2-audit.md)。',
'- 分项证据及最低覆盖齐全后，再统一计算基础分、扣分、榜单分和稳定排序。评分政策已经确定，声音不再是待补项。\n',
'## 机器可读记录\n',
'[151 款九维复评状态和预设扣分](2026-12-05-v2.2-readiness.json)。每款九个计分维度、基础分和榜单分均保持待评/空值，偏好扣分按白名单预设 0 或 2；本文件不保存过渡榜单分，实际大厅值见独立的[榜单记录](2026-12-05-lobby-ranking.json)。\n');
fs.writeFileSync(out+'/2026-12-05-v2.2-progress.md',lines.join('\n')+'\n');
console.log(JSON.stringify(data.counts));
