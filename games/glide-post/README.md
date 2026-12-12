# 滑行邮差 · Glide Post

噗通纸感漫画风的协作滑行益智游戏。选择兔子邮差，让它一直滑到边缘、花盆或同伴，再借彼此停到同字母邮筒。所有邮差同时到站即可完成；邮筒本身不会让邮差停下，已经到站的邮差仍能移动。

## 游玩

直接打开 `index.html`，或从大厅进入。不需要安装、构建、联网资源或后台；支持普通静态服务器和网站子目录。

- 鼠标：选邮差后点方向按钮，或直接点棋盘上的虚线落点。
- 触摸：选邮差后在棋盘上滑动，也可点方向按钮；滑动后立即点撤销可用。
- 键盘：方向键 / WASD 移动；1–3 选邮差；Z 撤销；H 提示。Tab 可访问按钮，弹窗保留返回大厅入口。
- 没有倒计时、生命或等待。撤销最多保留最近 400 步，重开需要确认。
- 提示从**当前局面**重新计算最短解，只标记下一步，不代走。走入不可解状态时明确提示撤销；不伪造解法。
- 三星：不使用提示并达到最短步数；二星：不使用提示且最多超过最短 4 步；其他完成为一星。撤销会恢复步数，但不会退还提示次数。重开才重置本次提示数，历史最佳星章保留。

## 内容

| 章节 | 关卡 | 棋盘 / 邮差 | 最短步数 | 主要变化 |
| --- | --- | --- | --- | --- |
| 初晴小巷 | 1–12 | 5×5 / 1–2 位 | 2–8 | 滑行、花盆、首次互相停靠 |
| 河畔来信 | 13–24 | 6×6 / 2 位 | 8–12 | 布置停靠点与投递次序 |
| 三人同行 | 25–36 | 6×6 / 3 位 | 10–14 | 三人配合，已到站的邮差让路 |
| 山间邮路 | 37–48 | 7×7 / 3 位 | 14–18 | 倒推终点、长路线规划 |

48 关全部可选。换关 / 换模式会开始新的尝试，菜单明确说明；历史星章不会丢失。固定关卡由 `author-levels.cjs` 可复现地生成，浏览器读取静态 `levels.js`。前两关手工安排，后续筛选确定步数范围、所有邮差都需要移动的局面。44 关的最短路线包含利用同伴停靠。

“今日来信”以设备本地日期作为种子，生成 6×6、两位邮差、9–12 步的题目；相同日期和版本为同题。“随心一局”生成 6×6、三位邮差、11–16 步的新路线。生成器先探索实际可达状态，再选取终点，保证可解。日期切换不会打断已开始的一局。

以每关数十秒至数分钟、分次完成四册为设计目标；这不是实测真人通关时长。没有真人留存或长期难度研究。重复遇到同一种停靠结构仍可能发生，不声称每条随机路线都有独特机制。

## 语言、存档与素材

使用项目统一 `BooplandI18n`，完整提供中文、英语、日语、韩语、法语、德语、西语、巴西葡语；仅欢迎页切换语言。游戏文字、提示、弹窗、无障碍标签和大厅卡片均有译文，返回链接保留 `lang`，语言变化不重置局面。

存档键 `boopland-glide-post-v1`，保存当前关卡 / 生成种子、位置、选择、步数、提示次数、撤销历史、教程状态和最佳记录。48 关记录永久保留，另保留最近 90 条每日 / 随机记录。读取时验证版本、位置、重复占位、障碍、计数和历史合法移动；异常数据安全回退，存储不可用时提示并继续游玩。

棋盘与插画采用项目的噗通艺术风格，以《街角咖啡店》G 版「人物精修」为参考。封面取材于首关第二步，兔子从左上角沿石板路向右滑，到右边界的红邮筒停下。三位邮差分别戴砖红便帽、系蓝围巾、戴叶饰贝雷帽，目标邮筒分别为圆柱形、带旗立式、屋顶形。实心字母标记邮差，浅底字母标记邮筒，到站另显示勾号。花盆、同伴和落点的点击区域与棋盘格对齐。滑行动画遵循系统减少动画设置。

大厅、玩法说明和关卡信笺共用 `cover-play.webp`，桌面和手机按中心裁切。`art.js` 用 SVG 绘制圆角石板、石缝嫩芽和邮戳，再从 `tokens.webp` 取出邮差、邮筒和花盆。滑行虚线在邮筒下方，邮差停在任意邮筒上时保留目标底色和左上角字母，右下角显示邮差自己的字母。`lane.webp` 为背景，`postmark.svg` 用于页签和界面图标。`cover.svg` 是早期插画，当前页面不再引用。

<details>
<summary>插画生成提示词</summary>

**石板路封面**　内置 imagegen 工具绘制，压缩为 960 × 960 WebP。参考图依次为上一版大厅插画、首关向上滑动后的实机画面（见 [首关路线](qa/desktop-route.png)）和《猫咪推箱子》的大厅封面。

Use case: illustration-story. Reillustrate the supplied game cover (image 1) with a NEW composition. Image 2 is a screenshot for the new paving, dotted path and mailbox design only. Image 3 is a reference ONLY for the drawing style, soft paper color, character charm and horizontal arrangement. Never draw the cat or box.
Create an exquisite text-free square children's picture-book vignette for the Glide Post puzzle game. On a clean pale warm ivory paper (#fcf2df) draw ONE small white rabbit postman joyfully GLIDING to the RIGHT towards ONE red pillar mailbox across a single short row of softly rounded creamy paving stones. No other characters. Center this horizontal action in the middle strip of the square, with generous EMPTY pale cream paper above and below. Let the whole subject span 88% of the width, 47% of height, for a wide landscape crop. Make the rabbit large at left, very cute, rounded snout, bright attentive dark eye on the letterbox, pink inner ears swept back by the motion under a jaunty brick-red postal cap, sage jacket, tiny honey-brown leather shoulder satchel with stitching and clasp bouncing back. One paw proudly stretches forward holding a little white envelope with a red wax seal. Low sliding pose, one foot forward skimming the stone and other trailing, little pencil speed strokes. Front paws and feet anatomically clear. A short, unambiguous horizontal sage green DASHED ARROW in the gap points right from the rabbit toward the mailbox. At right a charming substantial vermilion cylindrical pillar postbox with domed cap, dark horizontal brass-rimmed slot facing viewer and broad base, on the LAST paving stone. A soft pale peach circular postal stamp with a fine dashed inner rim behind the mailbox. Ground is ONLY one horizontal strip of very light ivory warm flagstones with rounded edges, thin subtle tan joints, soft pencil cast shadows and a tiny pair of sage leaves growing between stones. No full grid. Soft warm brown colored pencil contours, gently shaded watercolor washes, storybook personality, delicate tactile paper grain as in third image. Clear silhouette even at thumbnail size. No extra background, plant pots, scenery, trees, frames, captions, letters, numbers, badges, UI or logos.

**早期投信插画**　第一张参考图为兔子投信初稿，第二张为项目 G 版画风参考。

Refine image 1 (rabbit delivering mail) into the exact graphic language of reference image 2 (the cafe drawing). Keep image 1's subject, pose, single ivory rabbit and terracotta pillar postbox, paw delivering the envelope into the mail slot, ear angles, warm friendly feeling and local streetscape. Use image 2 as a strong STYLE reference: clean, soft brown pencil outline, large FLAT matte color fields, simplified botanical and architectural outlines and rounded facial features; far fewer interior strokes and very soft short shadows. Remove dense all-over hatching and distressed speckles. The paper is warm ivory, light and luminous like image 2, the foreground sage jacket, ochre leather satchel and dusty red cap and postbox are softly colored. Natural picture-book character with a little cheek color, two or three subtle construction lines on the satchel, sleeve cuff and brass slot. Reframe as a slightly wider medium shot, showing both ear tips and both feet in comfortable margins; envelope/slot in the central third. A soft simplified receding lane and a single plant, with background subdued toward the edges. No text or logos. 3:2 landscape cover.

**棋子图集**　参考图为定稿封面。

Derive a 3 by 3 GAME SPRITE SHEET from the supplied rabbit postal illustration as the style and character reference. Create precisely nine SEPARATE illustrated objects on a genuinely transparent background, aligned to a perfectly regular 3x3 grid in a SQUARE canvas. Each object entirely contained and centered in its own cell with clear transparent margins. No grid lines, no text, numbers, letters, badges, sheets, floor, borders, cast shadows or enclosing shapes. Each silhouette reads clearly at 45 px. Row 1: THREE full-body ivory rabbit mail couriers in charming compact mid-glide poses, each with a cream envelope and little leather satchel, puffy tail, long ears, one heel trailing: left sunny courier with terracotta peaked cap and olive jacket facing right; middle pale smoky gray rabbit with folded ear, teal-blue neckerchief and blue postal jacket looking to the left; right pale biscuit rabbit with ochre beret with a little leaf and mustard coat facing right. Faces attentive, ears and poses distinct, all full body, roughly the same apparent height. Row 2: THREE different freestanding SMALL POSTBOXES shown from a slight three-quarter angle; left terracotta cylindrical pillar post box with domed top, brass horizontal mail slot like reference, middle grey teal-blue rectangular rounded rural postbox on short tan wooden post with raised flag, right ochre mustard house-shaped mail pillar with pitched roof and horizontal slot. Row 3: THREE terracotta POTTED PLANTS, all physically blocked by squat heavy planters: a loose cluster of white daisies with ochre centers; broad sage-green leafy plant in a ribbed red clay pot; a little cluster of lavender spikes in a light ochre flowerpot. Match the style of the reference: flat softened colored pencil shapes, fine but readable warm umber outlines, soft cheek color, simple silhouettes and a few material seams. Same scale within each row, arranged with uniform spacing so each tile can be cropped as an individual transparent asset.

**街景底图**　参考图为定稿封面。

Create a companion background illustration for the supplied postal game cover, the same warm delicately pencilled town. Very wide landscape 16:9 panoramic airy visual, printed on a nearly plain ivory sheet of uncoated stationery. Compose as a light, delicate pencil-and-wash marginal sketch expanding in from the bottom corners of an otherwise empty page. Leftmost edge, a cropped two-story village post office facade with muted sage shutters, a gently striped awning, a planter at its doorstep and thin cobblestone marks. Far right edge a smaller narrow pair of rooftops with clay tiles, a slim tree and a garden wall. Quiet warm cream page fills the ENTIRE center 65% and upper two thirds, almost all loose linework and faint washes. Buildings predominantly at the OUTERMOST edges and along bottom, readable but intended to stay behind a puzzle board. Gently receding curb and a few tiny quiet roof silhouettes along bottom only. Warm-gray pencil lines, understated pale sage, light biscuit, dusty apricot, soft patches of warm afternoon shade. Match simple clean shapes and sensitive outlines of the reference, much lighter with more white paper. No text, symbols, mailboxes, players, people, animals, game interface, board, logos or picture frame.

</details>

## 验证

- `node games/glide-post/engine.test.cjs`：48 关独立网格 BFS 验证最短解；60 个每日种子、30 个三人种子、100 次离开初始局面的提示；存档与星级边界；八语言键名和插值一致。
- `node games/glide-post/browser.test.cjs`：本机 Chrome 无头浏览器，真实 CDP 鼠标、键盘、模拟触摸输入。完成前、中、后关卡和每日路线，检查刷新续玩、提示、撤销、结算后撤销、重开确认、生成路线恢复、损坏和禁用存储、file 与 HTTP 子目录访问。
- 8 种语言 × 9 种视口：320×568、375×667、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。游玩主操作不发生页面溢出；规则与关卡菜单允许弹窗内部滚动。
- 证据见 `qa/engine-results.json`、`qa/browser-results.json` 与该目录截图。测试脚本使用现有 Chrome / Edge 和 Node 22+，不增加网站运行依赖；仅关闭自己创建的浏览器。
- 未实测实体手机、Safari、Firefox，未做八语言母语审校。浏览器触摸模拟不等于实体手机性能验收。
- 本次噗通美术更新通过 48 关最短解、90 条生成路线和 Chrome 158 下全部 72 组语言与视口检查。浏览器实测了大厅搜索、封面加载、开局、提示、撤销、重开、结算与存档续玩。已查看桌面、手机、小竖屏、短横屏、玩法弹窗、结算和大厅卡片截图。

大厅编号 154，分类“益智”。91.3 为与大厅相同 v1 四维口径的编辑评价，不是玩家投票或外部商店分数；详细依据见 `../../docs/game-rating-reports/glide-post-2026-12-09.md`。
