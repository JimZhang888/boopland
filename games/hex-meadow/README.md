# 六角小田园 / Hex Meadow

原创六角地块拼接小游戏，玩法灵感来自 Dorfromantik。森林、村庄、河流与麦田随着每次落子连成一幅田园插画。

## 2026-12-11 噗通艺术风格

农舍门边的花盆、林下的蘑菇、依偎的羊羔和船上的花农构成六种铅笔淡彩小景。小景跟随地块出现在地图、手牌、大厅封面和下载的明信片中。底层田界和河口依六边的实际方向绘制，转动手牌时仍可辨认连接关系。

## 2026-12-10 打磨

- **纸上田园手记**：重绘针叶树与阔叶树、农舍屋瓦与小径、风车麦田、羊群栅栏、河岸小船与木桥；地图加入地形线稿，手记采用纸页与胶带细节，大厅封面与游戏使用同一套原创插画。
- **更清楚的落点反馈**：预览显示实际总得分、吻合邻边和地块奖励；绿色实线标出吻合边，赭色虚线标出不匹配边，河口错误另显示叉号。任务条预告连通区域的增长和即将达成的心愿。
- **落点建议**：灯泡按钮或 H 推荐位置与方向，优先考虑奖励、连通增长与紧凑布局；需要玩家确认，不消耗换牌或改变游戏状态。
- **五段成长章节**：放置 0 / 8 / 20 / 40 / 70 块，依次抵达初见田园、村落初成、阡陌相连、山河入画、心中的故乡。章节随撤回与续玩正确恢复，不额外改动计分规则。
- **收藏自己的风景**：地图左下角和结算页可下载包含整幅田园、章节与成绩的独立 SVG 明信片，无网络依赖。
- **大地图体验**：预览复用连通区域索引；建议搜索合并重复朝向；已放置地块复用 SVG 节点。窗口变化保持地图视角，手机默认保持地块可辨识的比例，支持拖动探索和一键全景。
- **小屏与无障碍**：紧凑地形名称、分数与余块排布，八国语言同步覆盖新增内容；键盘、触屏和减少动态效果设置均可使用。

## 运行

- 独立入口：`games/hex-meadow/index.html`，也可从大厅「策略」或搜索「六角小田园」进入。
- 原生 HTML / CSS / JavaScript，普通脚本与相对路径；无构建、后端、CDN、外部素材或安装依赖。支持本地直接打开和静态服务器。
- 沿用全站 `i18n.js`，提供中文、英文、日文、韩文、法文、德文、西班牙文及巴西葡萄牙文；返回大厅保留语言。

## 游玩

1. 点击虚线空地预览，用按钮或 Q / E / R 旋转，再点击「放在这里」。选中地图后，方向键选地，Enter 放置，Esc 取消。H 或灯泡可推荐落点。
2. 放置得 10 分，每条同类邻边再得 10 分；至少 3 个邻居且邻边全部吻合，另得 30 分和 1 块地。
3. 森林、村庄、河流必须通过同类边连通。任务追踪最大连通区域，初始目标为 4 / 3 / 3；完成得 100 分和 5 块地，下一目标增加 3。
4. 河口必须与河口相接；其他地形允许不匹配，但不获得该边匹配分。
5. 田园旅程从 36 块开始，用尽后结算；自由造景不消耗地块。每局可换牌 3 次，支持连续撤回，牌序、奖励和任务一并恢复。
6. 拖动平移，滚轮或双指缩放；− / + 调整大小，⌖ 查看整幅风景。地图左下角下载风景明信片。
7. 新田园可选择模式；说明和结算使用弹窗。音效默认关闭；后台暂停声音与装饰动画，支持减少动态效果设置。

## 保存与边界

- 保留 `boopland-hex-meadow-v1` 存档格式，兼容已有合法存档；回放种子与操作序列恢复状态。成绩纪录键为 `boopland-hex-meadow-best`。
- 损坏存档恢复为可玩的新局；存储不可用时仍可游玩，并显示未保存提示。存档随浏览器与访问源隔离。
- 无倒计时。每局最多记录 2,000 次操作，达到后可欣赏风景、撤回或开启新田园。

## 文件与验证

- `engine.js`：随机袋、旋转、邻边检查、连通索引、奖励、建议、结束与存档回放。
- `art.js` 绘制矢量地形并组合小景，`cover.svg` 使用开局的七块地生成大厅封面。
- `game.js`、`style.css`、`index.html`：地图、交互、响应式布局与存档；`translations.js`：八国语言文案。
- `engine.test.cjs`：16 项规则、建议、连通预览、保存恢复、翻译及集成测试。
- `qa/verify.cjs`：使用本机 Chromium 与 CDP 的无依赖浏览器验收；`HEX_MEADOW_CHROME` 可指定浏览器路径。结果见 `qa/browser-results.json`，画面证据保存在同目录。
- `qa/author-cover.cjs`：从合法的种子地图再生成原创封面。

```sh
node --test games/hex-meadow/engine.test.cjs
node games/hex-meadow/qa/verify.cjs
node games/hex-meadow/qa/author-cover.cjs
```

已验证：16 项规则测试、67 项浏览器检查；鼠标与键盘落点、旋转、建议、确认、换牌、撤回、22 步连续游玩、章节升级、刷新续玩、帮助、新局、自由模式、最后一块地结算及结算撤回、SVG 下载、损坏存档恢复、存储被禁用、减少动态效果、语言传递、封面加载、本地 `file://` 直接游玩。最终运行无脚本异常。

已检查主要操作完整可见且无页面滚动：320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080；八国语言均检查 320×568，德语另检查 568×320。地图可平移，⌖ 才主动缩放到全景；大地图在小屏默认允许局部视图，以保持地块清晰。

触摸点选、拖动和双指缩放已用 Chromium 触屏事件模拟验证；未实测实体触屏硬件或实际扬声器效果。


<details>
<summary>插画素材与生成提示词</summary>

两幅素材均使用内置图像生成工具，以项目中的《街角咖啡店》G 版为画风参考。透明小景图集随 `assets/landmarks.js` 载入一次，地图页边插画保存在 `assets/field-paper.webp`。导出明信片时，SVG 内嵌图集，各地块引用同一份图像。

**透明小景图集**

Use case: illustration-story. Asset type: one transparent sprite atlas for Hex Meadow, an interactive illustrated countryside map, landscape aspect ratio 3:2. Precisely 3 equal columns and 2 equal rows. The image supplied is a STYLE reference only: match its gently wavering brown colored-pencil outlines, creamy gouache, faded warm colors, hand-made paper tooth INSIDE the painted shapes, and charming small details. Draw six separate miniature countryside landmarks, cohesive, friendly illustrated storybook look, seen from a gently elevated front three-quarter map view, sunlight from upper left, little short shadows. Each subject centered in its own square cell, with 10 percent clear transparent margin on every side of each cell, no overlap. TOP LEFT: one inviting ivory farmhouse with oversized dusty terracotta tile roof, chimney, softly blue shutters, front door, and small flower pot at doorstep. TOP MIDDLE: one tight cluster of three uneven pines and a small broadleaf, visible curved trunks, spruce green and warm sage, just one red-capped mushroom. TOP RIGHT: one woolly ewe facing her little lamb at a tiny low wooden fence, calm and expressive. BOTTOM LEFT: one charming cream-plaster tower windmill with four wooden lattice sails and a few oat stalks against the wall. BOTTOM MIDDLE: a second, distinct tiny barn with a russet gambrel roof, faded blue-green open barn door, leaning ladder and a hay bale. BOTTOM RIGHT: one short wooden rowboat at a three-quarter angle carrying a crouched straw-hatted gardener, a pair of oars. Each vignette has a strong, simple full-color silhouette, readable when just 70 pixels wide. All six have the same scale and line style. NO background, no paper behind the objects, no sky, no land bases, no tiles, no hexagon, no grid lines, no frame, NO letters or text, no drop shadow sticker outlines. True transparent alpha surrounding each vignette.

**地图页边插画**

Use case: illustration-story. Create a wide landscape illustration, 3:2 canvas, a quiet painted marginal illustration for an interactive countryside board game on warm ivory drawing paper (#faf5e8). Use the reference only for the delicate brown pencil line quality, restrained flat gouache and papery color. The playable board always occupies the center so the center 60% of the composition must be perfectly empty warm ivory paper from top to bottom. On the far lower left corner only: a close botanical vignette with a few ripe golden ears of wheat, three small white oxeye daisies and long sage leaves, delicately arranged over a little patch of meadow. On the far upper right edge only: a distant loosely drawn low line of pale blue-green hills and attenuated patchwork fields, a few faraway cypresses, receding into pale paper. Taper all silhouettes off into paper before they can reach the middle. Hand-painted study, sparse and airy, two carefully placed unequal corner illustrations with organically broken edges. Colors fairly muted and faded in the distance, finer pencil outline and more pigment in the wheat. Keep the top left, lower right and the whole large middle area clear. Full bleed unframed ivory page. No text, tile, hexagons, graphic border, symbols, labels, objects or houses in the middle. No perspective scene filling the frame.

</details>
