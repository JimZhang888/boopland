'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const origin = 'https://www.boopland.com';
const registry = {};
vm.runInNewContext(read('gamelist.js'), { window: registry });
const games = registry.GAME_LIST;
const picks = registry.GAME_PICKS;
const languages = ['zh-CN', ...Object.keys(games[0].locales).filter(code => code !== 'zh-CN')];
const slug = game => game.path.split('/')[2];
const byId = new Map(games.map(g => [slug(g), g]));
if (!games.length || games.length !== byId.size) throw Error('Empty or duplicate games in gamelist.js');
for (const game of games) {
  if (!/^\.\/games\/[a-z0-9-]+\/index\.html$/.test(game.path) ||
      !/^\.\/games\/[a-z0-9-]+\/[\w.-]+$/.test(game.cover) ||
      !fs.statSync(path.join(root, game.path)).isFile() || !fs.statSync(path.join(root, game.cover)).isFile()) {
    throw Error('Check game path and cover: ' + game.path);
  }
  for (const code of languages) {
    const copy = code === 'zh-CN' ? game : game.locales[code];
    if (!copy?.title?.trim() || !copy.description?.trim()) throw Error(game.path + ' missing ' + code);
  }
}

// The first six shelves partition the whole catalogue. Themes can overlap them.
// Titles and blurbs describe real mechanics. The order here never changes the lobby.
const shelves = [
  ['puzzle', 'Puzzle Games', 'categoryPuzzle', '益智',
    'Push a crate across the ice, sort colors into bottles or turn four numbers into 24. Pick a puzzle and try a different first move.'],
  ['mystery', 'Logic & Mystery Games', 'categoryMystery', '解谜',
    'Study a paper mechanism or follow clues through a story. Work out which piece to move and what the scene is hiding.'],
  ['casual', 'Casual Games', 'categoryCasual', '休闲',
    'Tend a little farm, dress a paper doll or make something by hand. Start a small project and see where it takes you.'],
  ['action', 'Action Games', 'categoryAction', '动作',
    'Aim a shot, dodge an obstacle or time a jump. Try a quick round and see how far a small change in timing takes you.'],
  ['strategy', 'Strategy Games', 'categoryStrategy', '策略',
    'Build a line of towers, manage a workshop or plan a turn. Decide what to spend now and what to save for later.'],
  ['board', 'Board & Card Games', 'categoryBoard', '棋牌',
    'Choose a classic card game or a match on a paper board. Plan your next move in Gomoku, Reversi or Solitaire.'],
  ['cat', 'Cat Games', 'cats', game => /猫/.test(game.title.replaceAll('熊猫', '')),
    'Drop kittens into a box in Kitty Merge, help a cat push crates across ice or run a hot spring inn for feline guests.'],
  ['merge', 'Merge Games', 'categoryMerge', game => game.genres?.includes('合成'),
    'Match kittens, combine bunnies or craft gear for an expedition. Look for combinations that open up space for the next piece.'],
  ['dress-up', 'Dress Up Games', 'categoryDress', game => game.genres?.includes('穿衣搭配'),
    'Layer clothes on a paper doll, style hair and makeup for a portrait or finish a puppy makeover with a scarf.'],
  ['two-player', 'Two Player Games', 'categoryDuo', game => game.genres?.includes('双人同屏'),
    'Share one screen with a friend. Flick bottle caps across a desk, take turns on a board or race to react first.'],
  ['relaxing', 'Relaxing Games', 'categoryRelaxing', game => game.genres?.includes('解压'),
    'Cast a fishing line, shape clay with your fingertips or catch a kitten’s expression in a photo. Pick a little break that suits your mood.'],
  ['tower-defense', 'Tower Defense Games', 'categoryTower', game => game.genres?.includes('塔防'),
    'Study the route before the first wave. Place defenders where their ranges overlap and adjust your plan as the lanes fill up.']
];
const ranked = [...games].sort((a, b) => (b.compositeScore ?? 0) - (a.compositeScore ?? 0));
const collections = shelves.map(([key, name, label, match, intro]) => {
  const items = ranked.filter(typeof match === 'function' ? match : g => g.category === match);
  if (!items.length) throw Error('Empty collection ' + key);
  return { dir: key + '-games', name, label, intro, items };
});
if (new Set(collections.slice(0, 6).flatMap(c => c.items)).size !== games.length) throw Error('Unmapped game category');

const genres = {
  模拟经营: 'Management', 种植养成: 'Growing & Care', 冒险探索: 'Adventure', 侦探推理: 'Detective',
  体育运动: 'Sports', 建造规划: 'Building', 回合战术: 'Turn-Based Strategy', 物理机关: 'Physics Puzzle',
  驾驶竞速: 'Driving', 经典纸牌: 'Card', 穿衣搭配: 'Dress Up', 剧情流: 'Story', 塔防: 'Tower Defense',
  消除: 'Matching', 收纳整理: 'Sorting', 推箱滑块: 'Sliding Puzzle', 跳跃闪避: 'Jump & Dodge',
  反应挑战: 'Reflex', 瞄准弹射: 'Aiming', 数字逻辑: 'Logic Puzzle', 棋类对弈: 'Board',
  解压: 'Relaxing', 连线铺路: 'Path Puzzle', 合成: 'Merge', 美食制作: 'Cooking', 找茬寻物: 'Hidden Object',
  手工创作: 'Craft', '3D休闲': '3D Casual', 卡牌构筑: 'Deckbuilding', 双人同屏: 'Two Player',
  策略: 'Strategy', 休闲: 'Casual', 动作: 'Action', 解谜: 'Logic Puzzle', 棋牌: 'Tabletop', 益智: 'Puzzle'
};
const featuredGenres = {
  'cat-merge': 'Cat Merge', 'cat-sokoban': 'Sokoban Puzzle', 'core-digger': 'Mining',
  'paper-wardrobe': 'Dress Up', 'desk-curling': 'Curling', 'paper-lace': 'Paper Cutting',
  'pocket-traffic': 'Parking Puzzle', 'rabbit-merge': 'Animal Merge'
};
function genre(game) {
  return featuredGenres[slug(game)] || genres[game.genres?.[0]] || genres[game.category];
}
module.exports = { root, read, origin, games, languages, byId, picks, slug, collections, genre };
