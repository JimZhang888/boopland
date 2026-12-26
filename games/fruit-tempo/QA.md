# 谁快谁再挑 · 第 383 款

2026-12-26 完成本地验收。[游戏入口](index.html) · [建议清单](catalog-entry.json) · [大厅封面](cover.webp)

## 来源与成品

按编号在独立 Chrome 打开工作区的《Boopland-第382至396款精选试玩.html#383》。使用默认推荐，读说明并操作第一局和进阶局。此编号没有第三个挑战入口。没有切换对照原案，也没有从旧复选取材。

- 第一局先拿 7 星、5 拍的桃子，狐狸连挑三次，实玩 10 比 14。重试先拿 6 星、1 拍的苹果，接着抢 2 拍的梨取得连吃，以 14 比 10 胜出。
- 进阶局先抢 1 拍的苹果，实玩 28 比 31。改为先拿 6 星、2 拍的桃子，之后拿葡萄再凑梨对，以 25 比 24 胜出。
- 成品人机第 1、7 盘保留这两桌的水果、分数、用时和摆法。另行制作规则引擎、其余桌面、人物与果物、双人、残局、提示和复盘。没有引用试玩页资源或代码。

## 操作与深度

- 点或单击一份水果。金星即时入账，蓝表是要增加的用时。用时按水果累加，思考没有倒计时。累计少的一方先挑，用时相同换到对方。拿完最后一份只比星数，分数相同平局。
- 时间轨上下两枚小动物标记落在对应刻度，后段向前滚动。回转箭头表示拿完还能再挑。名字旁保留尚未配成对的水果，每两份同种水果结算一次 5 星奖励。牌角提前标出当前一方能兑现的 +5。配对不改变用时公式。
- 人机 24 盘。1–6 盘用六份水果学习用时和连吃。7–12 盘引入八份水果与配对。13–18 盘双方各有不同的起手果，19–24 盘九份水果中还会出现同种多份。狐狸计算到桌面清空，优先取得最高终局分差。等价应手优先保住挑选权，之后看得分和用时。
- 四果残局 16 盘。从合法的八果对局取前四手后的状态，保留比分、用时和单果。第 4 盘开局落后 10 星，可以 23 比 21 翻盘。
- 同屏双人 24 盘。开场可换先手，按角色提示传递操作权，连吃不交手。下一张新桌交换先手。双人不提供解题提示。逐手回看可核实拿取顺序、加分、连吃、累计比分与用时。
- 数字键 1–9 按从上到下、从左到右的牌位挑选，Z 撤回，Esc 暂停和继续。人机撤回到白兔上一选择前，包含狐狸在此之后的所有动作。双人撤回一手。暂停、结算可逐手回看。人机失利或平局可回到第一次丢掉必胜局面的那一步，查看可赢分差与推荐水果。
- 网格按钮选盘。各模式、各盘独立记住进度。随机一盘会在可用桌中换桌并重排位置和果种，同时映射双方单果，保留所有原有收益与用时。重试、撤回与刷新保留本桌排列。若其他桌全部在进行中，优先接回已有对局。公共信息流的 random=1 单独使用加载器提供的临时存储，从人机前半区抽盘。
- 游戏无外部数据请求依赖，无音频。统计、加载器和语言使用项目公共脚本。普通入口能直接以 file:// 打开，服务器下也可作为大厅子页面运行。

## 分轮验证

### 第一轮 · 规则和完整对局枚举

早期候选盘中，大分或最快的首选容易反复奏效，普通先手盘也可能带有固定优势。改为按终局分差筛选，单人要求只有一种稳胜首选，双人另选对称且双方能保平的盘。以独立计数器记录每方果种数量，用偶数次收取配对奖励，对照游戏的按位单果算法。逐分支验证加分、时间、换手和结束，独立枚举终局向前归算分差，再与带缓存的求解器核对。

| 最后重跑的检查 | 结果 |
| --- | --- |
| 24 盘人机、16 盘残局、24 盘双人各交换先手 | 88 个初始状态，共 7,996,704 条完整对局 |
| 访问状态节点，含重复路径 | 21,737,282 |
| 核对不同状态的候选手终局分差 | 824,238 次一致 |
| 非末手继续挑选 / 同拍换手 | 3,080,989 / 2,049,669 次，最长连挑 5 份 |
| 末手成对 / 平分结束 | 3,761,789 / 499,302 条路径 |
| 只拿当前得分最高的首选，含即时配对 | 40 盘单人中 36 盘所有该类首选都会输 |
| 只拿最省时的首选 | 28 盘所有该类首选都会输，其中 24 盘两类贪心都会输 |
| 按即时得分除以耗时选首手 | 29 盘所有该类首选都会输 |
| 单人可解 / 双人公平 | 40 盘均仅一个稳胜起手，双人每盘换两种先手最优终局均为平局 |

人机第 1 盘按牌位的最优终局分差依次为 −10、+4、−4、−12、−6、−6。第 7 盘依次为 +1、−12、−12、−1、−3、−12、−3、−10。另核对了连续同种水果的第二、第四份配对、第三份不重复计奖、已吃完不能再取、16 个残局前缀还原。数字是程序枚举，包括同一状态的不同到达次序。

### 第二轮 · Chrome 实玩、构图与交互

- 手机八果桌原为窄长的四列，果图和数字相隔太远。改为三列，末两张居中。时间头像压住刻度，调整上下错位。九果桌在矮桌面果图偏小，改用果图和数据左右并排。320 宽西语、葡语标题碰到按钮，重排标题并调整西文字体。检查单果、角色、已取牌、配对角标、结算与帮助。
- 触控模拟实玩时发现狐狸应手后第一下会被防双击逻辑吞掉，导致进阶盘漏拿葡萄。限定只有真人点选才触发短暂防连点。重放抢桃失败、回到失误、撤回、连吃、旋转、胜利、下一盘、进阶刷新恢复，实际得到 10 比 14、14 比 10、25 比 24。双人换先、连点保护、单步撤回及切模式恢复通过。
- 失分提示原来只给建议水果，补充了紧随失误的狐狸连吃或配对信息，并把推荐水果数据另排一行。复测能跳回选择前并亮出建议。增加逐手回看，核对了首盘输局和第 24 盘全部九手。

### 第三轮 · 加载、存档与输入

- 临时回环 HTTP 服务绑定随机端口，只在内存返回的清单中补入本条。搜索中文标题及三档卡片截图通过。分别延迟入口和必要果图，在下载中取消均返回原搜索，故意给苹果图片一次 503 后重试成功。进入游戏再返回，前进、后退和恢复对局通过，期间大厅清单只下载一次。独立入口延迟脚本，看到 44% 进度，德语返回链接与失败重试通过。
- 无头浏览器切换标签只报告失焦，不能当成实体手机后台。补充狐狸回合失焦暂停，验证新标签切出 1.25 秒后仍仅落一手，继续后再行动。另模拟 document.hidden 和 visibilitychange 确认冻结应手。修正 Esc 刚打开暂停又触发浏览器默认取消的冲突。数字键、Z、Esc、跨标签语言变化、存储被阻止仍能下棋均通过。
- 普通入口建立对局，带 random=1 操作、暂停、刷新重抽，回到普通入口仍完整保留原对局。普通模式直接打开、带语言返回、旋转和刷新续玩通过。

### 末轮 · 防固定位置与回归

- 前四个残局原有相同的正确首选位置，改为第 3、1、4、2 格。随机桌另做位置及果种的双射置换，避免靠记位置重玩。重新枚举后结果见第一轮。对全部 64 桌各做一次浏览器随机映射检查，核对果种、星数、用时、起手配对和单人提示。洗牌后刷新和重试保持一致。
- Chrome 内加速定时器，按枚举路线操作页面控件，共 64 盘、436 次拿取。核对每步轮次、人机选牌、提示、终局和完成标记，全部匹配。另用正常计时的鼠标、模拟触控和键盘走关键流程。鼠标残局第 4 盘得 23 比 21，双人首盘 18 平。人机第 3 盘平局可回到失误。Chrome CPU 限速 4 倍，人机 24 盘末局得到 29 比 27。
- 八语分别检查 6、8、9 果盘、提示、帮助、暂停、选盘、残局、双人，共 648 组布局状态。另查失败结算及回看共 144 组。没有页面横纵滚动或关键操作出屏。帮助、回看和选盘内容过长时仅弹窗内容区滚动。校验八语各 60 个翻译键和占位符、七份清单翻译、UTF-8 无 BOM 单对象、脚本语法与路径。
- 最终回归重复正常计时人机操作、同屏换先、逐手回看、随机入口隔离、HTTP 加载重试与大厅恢复。无意外脚本错误。

## 尺寸、素材与范围

使用 Windows 本地 Chrome 159.0.8154.113 独立无头实例，Playwright Core 1.66.0。实测 CSS 视口为 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。前七种另在 isMobile、DPR 3 下用模拟触控选第 19 盘、拿推荐果、等狐狸、重试。主要操作区达到 44×44 CSS 像素。八语为中文、英语、日语、韩语、法语、德语、西班牙语、巴西葡萄牙语。

看过《街角咖啡店》G、桌面与手机封面定稿，并对照《猫咪推箱子》和《一个消消乐》。[cover.webp](cover.webp) 按人机首盘 6 星 1 拍苹果与 7 星 5 拍桃子的选择绘制。首稿上下留白略紧，导出时扩展纸边。最终 640×424 WebP，底部 13 行各通道中位数为 #fdf1dc。预览 308×187、174×138、139×104 并排比较，另在 1440、390、320 宽临时大厅检查实际卡片，角色、两份水果和分值可见，底色衔接自然。

没有测试实体手机、Safari、Firefox、真实操作系统冻结及恢复、带刘海实机、浏览器大字模式、线上环境或其他游戏。此作按回合计算，没有依赖帧率的动作判定，没有做实体高刷测试。公共文件及正式大厅登记由集成人处理，未提交或发布。

复核脚本、原画与截图放在工作区仓库外的 `D:/boopland/.qa/prod396/fruit-tempo/`。其中 `audit.cjs`、`prior.json`、`full-audit.csv` 保存枚举校验和分差结果，`flow2.cjs`、`mouse.cjs`、`all.cjs`、`layout.cjs`、`final.cjs`、`http.cjs`、`mobile.cjs` 用于浏览器复测。正式运行无需这些文件。

<details>
<summary>美术原稿、导出文件与生成提示</summary>

使用内置 imagegen。第一张透明图集保存在测试目录的 `atlas.png`，分切为本游戏目录下的 `hare.webp`、`fox.webp`、`watch.webp`、`apple.webp`、`peach.webp`、`pear.webp`、`grapes.webp`、`berry.webp`、`melon.webp`。第二张依据实机首屏和画风参考图创作，原稿为测试目录的 `original-cover.png`，大厅导出为本目录的 `cover.webp`。桌面木纹为手写 `tray.svg`，操作图标在入口 SVG 中。两项最终提示如下。

```text
Use case: illustration-story. A transparent game sprite atlas for an original illustrated fruit-picking game. A square composition containing exactly NINE SEPARATE assets, in a precise evenly spaced 3 by 3 invisible grid, 3 objects per row. Every object floating isolated on TRANSPARENT background, no grid lines, no words, no numbers, no border, no stickers, no background shadow. Generous fully transparent gutters. Each subject fits within 80% of its own cell centered.
Top row left: a lovely chubby little ivory-white bunny with pink inner ears, two bright brown dot eyes and blush cheeks wearing a soft leaf-green tied neckerchief, waist-up portrait leaning slightly right looking eagerly down and right, two visible tiny paws resting in front, NO food. Top middle: its friendly rival chubby ginger orange baby fox with white cheeks and chest, dark ear tips and persimmon scarf leaning left looking eagerly down and left, waist-up with two paws resting in front, NO food. Top right: one tiny blue vintage stopwatch with a cream face, two hands, blue knob. 
Middle row from left to right: a ripe red apple with one leaf, a soft peach pink whole peach with dimple and green leaf, a golden-green pear with curved stem.
Bottom row: one bunch of purple grapes with a curled vine, one large vivid red strawberry with green crown and seeds, a wedge of juicy watermelon with green rind and three dark seeds. No faces on any objects except the rabbit and fox. All items same visual weight in equally sized cells. 
Style: exquisitely drawn traditional children's book illustrations, hand-drawn soft warm brown colored pencil contours, lightly layered delicate watercolor and gouache on subtly grainy paper WITHIN each asset. Small tapered hatches indicate fur tufts, seams and soft shadows, readable clear curving silhouettes, gentle natural apricot and sage color. Cute, life-filled, polished, designed to read at 72px on ivory paper. No vector or plastic gloss, avoid thick outlines.
```

```text
Use case: illustration-story, compositing. Recompose the game in image 1 into ONE original hand-drawn book illustration for a small landscape cover, 3:2 aspect ratio. Image 1 is the game: preserve its white rabbit in green neckerchief and baby ginger fox in orange scarf, their faces and clothing, red apple and pink peach, star and watch. Image 2 is a rendering style and background color reference ONLY, do not add its objects or cat. Aim for the same delicate colored pencil on soft, almost uniform vanilla paper (#fcf2df). 
Focus on ONE readable action: from the LEFT the rabbit eagerly leans in to pick up the plump RED APPLE, paws gently holding the apple just above the left card. From the RIGHT a slightly surprised friendly ginger fox with white cheeks reaches for the remaining rosy peach on the right card. Faces have simple expressive eyes gazing inward down at the fruit, cute small smiles, subtle blush, short gentle fur tufts. On the paper between the two animals: just TWO large off-white rounded playing tiles in very slight perspective, side by side, small soft warm contact shadows, light ochre pencil edge. Clearly visible at the bottom front of the LEFT tile a small yellow five-pointed star next to the single digit 6 and blue clock icon next to digit 1. Right tile has whole pink peach with green leaf, yellow star followed by 7 and blue clock with 5. No other text, no letters. 
Compact, tender, close grouping centered on generous warm cream paper, waist-up animals, no grid or game UI besides the two tiles, no trees, plants, landscape, frame, busy extra details or other food. Important for center-crop: confine characters, tiles, ears and paws within center 76% width and 74% height. Delicate lively warm brown colored pencil outlines and soft layered watercolor, sunny soft color blocks, restrained shading, very subtle tooth of paper, no heavy outlines. Keep shapes clear even at only 170 pixels wide.
```

</details>

## 集成后复测

缩短小窗口的人物区，横屏工具栏保留在同一屏内。实测在新页面选水果后关闭旧页，选取记录仍在。

普通存档通过 [game-progress.js](../../assets/game-progress.js) 防止旧页面在后台或退出时写回过期快照。沿用原存档键和格式，随机开局仍使用临时存储。当前入口的启动脚本计数为 6。大厅已统一登记，见[本批评分](../../docs/game-rating-reports/collection-396.md)。

Windows 无头 Chrome 另测中、德两种语言各 23 个视口的首屏与转屏、Esc 暂停与恢复、两个普通标签页先后关闭及 4 种损坏存档的启动与帮助。触控由浏览器模拟，未使用实体手机。

## 第三轮体验复测

长按 Esc 只暂停一次。Chrome 回放三个题组共 64 局、436 步，核对连选、电脑应对和题组进度。复查末局的小屏操作区，未发现按钮被遮挡。

Windows Chrome 模拟安全区。首屏检查 8 种尺寸与中、德、法、巴西葡萄牙语。用测试存档进入后段关卡，另查德、日、英、巴西葡萄牙语的 4 种尺寸与帮助窗口。长按 Esc 只暂停一次，松开再按可关闭。触控及安全边距为浏览器模拟，未在实体手机验证。
