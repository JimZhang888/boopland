'use strict';
// One-time migration for the saved 2026-12-05 baseline, not an ongoing score updater.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
process.chdir(root);
const read = file => fs.readFileSync(file, 'utf8');
const write = (file, text) => fs.writeFileSync(file, text);
for (const [source, backup] of [
  ['gamelist.js', 'pre-lobby-adjustment-gamelist.js'],
  ['docs/game-ratings.md', 'pre-lobby-adjustment-ratings.md']
]) {
  const target = path.join(__dirname, backup);
  if (!fs.existsSync(target)) fs.copyFileSync(source, target, fs.constants.COPYFILE_EXCL);
}
const source = read(path.join(__dirname, 'pre-lobby-adjustment-gamelist.js'));
const oldDoc = read(path.join(__dirname, 'pre-lobby-adjustment-ratings.md'));
const scope = { window: {} };
vm.runInNewContext(source, scope);
const policy = JSON.parse(read('docs/game-rating-policy.json'));
const penalties = new Set(policy.traditionalPenalty.games.map(game => game.slug));
const table = new Map(oldDoc.split(/\r?\n/).filter(line => /^\| \d+ \|/.test(line)).map(line => {
  const cells = line.split('|').slice(1, -1).map(cell => cell.trim());
  return [cells[2].match(/games\/([^/]+)\/index\.html/)[1], cells];
}));
const games = Array.from(scope.window.GAME_LIST, (game, index) => {
  const slug = game.path.match(/games\/([^/]+)\/index\.html/)[1];
  const baseScore = game.compositeScore;
  const preferenceDeduction = penalties.has(slug) ? policy.traditionalPenalty.points : 0;
  assert.equal(Number(table.get(slug)[3]), baseScore);
  return { slug, title: game.title, registryOrder: index + 1, baseScore, preferenceDeduction,
    rankingScore: Math.round(Math.max(0, baseScore - preferenceDeduction) * 10) / 10,
    previousRank: Number(table.get(slug)[0]) };
});
assert.equal(games.length, 151);
assert.equal(games.filter(game => game.preferenceDeduction).length, 20);
assert.equal(new Set(games.map(game => game.slug)).size, games.length);
const bySlug = new Map(games.map(game => [game.slug, game]));
for (const slug of penalties) assert(bySlug.has(slug), slug);
let updated = 0;
let registry = source.replace(/^  \{[\s\S]*?^  \}/gm, block => {
  const slug = block.match(/"?path"?: "\.\/games\/([^/]+)\/index\.html"/)[1];
  updated++;
  const game = bySlug.get(slug);
  assert(/"?compositeScore"?: [\d.]+/.test(block));
  return block.replace(/("?compositeScore"?: )[\d.]+(,?)/, (_, prefix, comma) =>
    `${prefix}${game.rankingScore}${comma}${game.preferenceDeduction ? ` // v1 基础分 ${game.baseScore}；传统牌棋偏好 -${game.preferenceDeduction}。` : ''}`);
});
assert.equal(updated, games.length);
registry = registry.replace('// 本次编辑评估的维度、权重与逐款依据见 docs/game-ratings.md。',
  '// 当前排序口径：v1 历史基础分 + 传统牌棋偏好减 2 分（20 款），九维 v2.2 复评仍待完成。\n// 基础分、扣分与当前榜单分见 docs/game-ratings.md；勿对已扣分的 compositeScore 再次扣分。');
write('gamelist.js', registry);
const hash = crypto.createHash('sha256').update(registry).digest('hex').slice(0, 12);
write('games.html', read('games.html').replace(/gamelist\.js\?v=[a-f0-9]+/, `gamelist.js?v=${hash}`));
const ranked = [...games].sort((a, b) => b.rankingScore - a.rankingScore || a.registryOrder - b.registryOrder);
ranked.forEach((game, index) => { game.rank = index + 1; game.page = Math.ceil((index + 1) / 12); });
const report = { date: '2026-12-05', version: 'v1+traditional-2', baseRuleVersion: 'v1',
  preferencePolicyVersion: 'v2.2', strictV22Complete: false,
  note: '大厅过渡排序：全部游戏沿用四维历史基础分，仅对传统牌棋白名单减 2 分；不是九维正式复评榜单。声音未在 v1 中计分。',
  gameCount: games.length, adjustedCount: penalties.size, cacheVersion: hash, games: ranked };
write('docs/game-rating-reports/2026-12-05-lobby-ranking.json', JSON.stringify(report, null, 2) + '\n');
let preface = oldDoc.slice(0, oldDoc.indexOf('## 全部评分'));
preface = preface.replace(/本文保留大厅当前使用[^\r\n]+/, '当前大厅采用 **v1 历史基础分 + 传统牌棋偏好减 2 分** 的过渡排序（`v1+traditional-2`）。全部 151 款仍使用同一套四维基础分，20 款白名单游戏按百分制减 2 分，其余不变；声音原本未在四维评分中计分。本次并非九维 v2.2 正式复评，未完成的九维分项继续保留待评。');
preface = preface.replace(/2026-12-05：当前采用[^\r\n]+/, '2026-12-05：偏好扣分已写入大厅 `compositeScore`，下表序位、页码与大厅同步。规则见[九维评分 v2.2](./game-rating-rules.md)，范围见[扣分名单](./game-rating-reports/traditional-games-adjustment.md)，当前数据见[榜单记录](./game-rating-reports/2026-12-05-lobby-ranking.json)，严格复评状态见[最新进度](./game-rating-reports/2026-12-05-v2.2-progress.md)。');
preface = preface.replace('计算：综合分 = 可玩性 × 3.5 + 完成度 × 2.5 + 耐玩性 × 2.5 + 操作体验 × 1.5。', '计算：v1 基础分 = 可玩性 × 3.5 + 完成度 × 2.5 + 耐玩性 × 2.5 + 操作体验 × 1.5，保留原有的一位小数；当前榜单分 = max(0, v1 基础分 − 偏好扣分)。扣分只执行一次，不改变四维分项，也不作为九维评分。');
preface = preface.replace('全部游戏先按综合分降序排列', '全部游戏先按扣分后的榜单分降序排列');
preface = preface.replace('`compositeScore` 字段；调整分数时同步本表。', '`compositeScore` 字段，保存扣分后的最终值；基础分和扣分分别保存在本表及榜单记录中。调整时同步，并更新大厅脚本版本参数。');
preface = preface.replace('## 检查及边界', '## 历史检查及边界');
preface = preface.replace('原 150 款的分数与评价保持不变，序位及页码按 151 款重算。', '这是 2026-12-04 的历史新增记录；当前偏好扣分与排序以本页下表为准。');
const lines = ['## 全部评分\n', '四个分项沿用历史 10 分制评价。基础分、偏好扣分、榜单分采用 100 分制；页码对应未筛选的完整大厅。\n',
  '| 序位 | 页码 | 游戏 | 榜单分 | v1 基础分 | 偏好扣分 | 可玩性 | 完成度 | 耐玩性 | 操作体验 | 主要依据与取舍 |',
  '| ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |'];
for (const game of ranked) {
  const cells = table.get(game.slug);
  lines.push(`| ${game.rank} | ${game.page} | ${cells[2]} | ${game.rankingScore.toFixed(1)} | ${game.baseScore.toFixed(1)} | ${game.preferenceDeduction} | ${cells.slice(4).join(' | ')} |`);
}
write('docs/game-ratings.md', preface + lines.join('\n') + '\n');
console.log(JSON.stringify({adjusted: penalties.size, firstPage: ranked.slice(0, 12), movements: ranked.filter(g => g.rank !== g.previousRank).length, hash}, null, 2));
