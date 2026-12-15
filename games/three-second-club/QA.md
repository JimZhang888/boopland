# 三秒大挑战 · 验收记录

2026-12-15，Codex 独立开发会话 02，起点 614136e。新目录未提交。[直接打开](index.html) · [建议条目](catalog-entry.json) · [验收目录](../../../.qa/three-second-club/) · [文件摘要与核对日志](../../../.qa/three-second-club/audit.log)。主会话负责真实清单登记、榜单和发布。按 v2.2 记录九维观察，声音排除。本作无音频、外部素材或构建步骤。

## 玩法

面向短时单指游玩。点“开始挑战”拿三颗心。每次成功得 1 分，每次失误失去一颗心。每连续赢 8 题补 1 颗，上限 3 颗。20 题为一轮，新轮前 4 题避开上一轮最后 4 题。每 5 题缩短一次时限，依次为 3.35、3.05、2.75、2.50、2.25 秒。另给 320 毫秒读图，主动落指可立刻开始。成功后 720 毫秒、失败后 1,030 毫秒切题。挑战结束可重开，也可直接练刚才失误的一题。

自由练习和贴纸册都可选慢、中、快三档。成功收集对应贴纸，最快档再得星。挑战与练习共享收藏，最高分和最长连胜仅计挑战。页面存储键 `boopland:three-second-club:1` 保存这两项纪录、贴纸状态和练习速度。短局刷新回主菜单。暂停、问号或 Esc 能冻结进度，恢复时重新落指。离开页面或失焦时暂停。存储不可用时在帮助页提示，仅当前页面有效。

### 逐项核对

按选题面板从左到右、从上到下编号。图示为浏览器注入指定题并冻结首帧。成败图分别来自模拟触摸最高速和鼠标初速练习。每行还有相反设备的日志，正常输入通过浏览器事件执行。

| 题 | 成功操作 | 失败操作 | 证据 |
|---|---|---|---|
| 1 接蛋 | 横移藤篮接住落蛋 | 停在另一边 | [图示](../../../.qa/three-second-club/first0.png) · [成功](../../../.qa/three-second-club/touch-0.png) · [失败](../../../.qa/three-second-club/fail-0.png) |
| 2 拍蚊子 | 点移动的蚊子 | 误点蜜蜂 | [图示](../../../.qa/three-second-club/first1.png) · [成功](../../../.qa/three-second-club/touch-1.png) · [失败](../../../.qa/three-second-club/fail-1.png) |
| 3 拔萝卜 | 抓住菜叶向上拖 | 向下拖 | [图示](../../../.qa/three-second-club/first2.png) · [成功](../../../.qa/three-second-club/touch-2.png) · [失败](../../../.qa/three-second-club/fail-2.png) |
| 4 躲雨 | 横向跟随小鸭撑伞 | 伞停在一边 | [图示](../../../.qa/three-second-club/first3.png) · [成功](../../../.qa/three-second-club/touch-3.png) · [失败](../../../.qa/three-second-club/fail-3.png) |
| 5 跳蘑菇 | 看距离点按起跳 | 过早起跳 | [图示](../../../.qa/three-second-club/first4.png) · [成功](../../../.qa/three-second-club/touch-4.png) · [失败](../../../.qa/three-second-club/fail-4.png) |
| 6 洗澡 | 擦过所有泥点 | 擦空白处 | [图示](../../../.qa/three-second-club/first5.png) · [成功](../../../.qa/three-second-club/touch-5.png) · [失败](../../../.qa/three-second-club/fail-5.png) |
| 7 风车 | 绕轴顺或逆时针转圈 | 往返摆动 | [图示](../../../.qa/three-second-club/first6.png) · [成功](../../../.qa/three-second-club/touch-6.png) · [失败](../../../.qa/three-second-club/fail-6.png) |
| 8 气球排队 | 从 1 依次点破 | 先点 2 | [图示](../../../.qa/three-second-club/first7.png) · [成功](../../../.qa/three-second-club/touch-7.png) · [失败](../../../.qa/three-second-club/fail-7.png) |
| 9 袜子 | 找同花纹的另一只 | 选不同花纹 | [图示](../../../.qa/three-second-club/first8.png) · [成功](../../../.qa/three-second-club/touch-8.png) · [失败](../../../.qa/three-second-club/fail-8.png) |
| 10 切苹果 | 一划穿过果心 | 从上方划过 | [图示](../../../.qa/three-second-club/first9.png) · [成功](../../../.qa/three-second-club/touch-9.png) · [失败](../../../.qa/three-second-club/fail-9.png) |
| 11 叠松饼 | 对准下层点落 | 在侧面点落 | [图示](../../../.qa/three-second-club/first10.png) · [成功](../../../.qa/three-second-club/touch-10.png) · [失败](../../../.qa/three-second-club/fail-10.png) |
| 12 倒茶 | 按到刻度带松手 | 一直按住 | [图示](../../../.qa/three-second-club/first11.png) · [成功](../../../.qa/three-second-club/touch-11.png) · [失败](../../../.qa/three-second-club/fail-11.png) |
| 13 送信 | 拖信连过两点到邮筒 | 离开路线松手 | [图示](../../../.qa/three-second-club/first12.png) · [成功](../../../.qa/three-second-club/touch-12.png) · [失败](../../../.qa/three-second-club/fail-12.png) |
| 14 钓鱼 | 浮漂下沉时点 | 提前点 | [图示](../../../.qa/three-second-club/first13.png) · [成功](../../../.qa/three-second-club/touch-13.png) · [失败](../../../.qa/three-second-club/fail-13.png) |
| 15 投篮 | 从球朝篮筐划 | 直上偏离 | [图示](../../../.qa/three-second-club/first14.png) · [成功](../../../.qa/three-second-club/touch-14.png) · [失败](../../../.qa/three-second-club/fail-14.png) |
| 16 藏星星 | 跟踪换位的杯子再选 | 选空杯 | [图示](../../../.qa/three-second-club/first15.png) · [成功](../../../.qa/three-second-club/touch-15.png) · [失败](../../../.qa/three-second-club/fail-15.png) |
| 17 浇花 | 连点到花开 | 只点一次 | [图示](../../../.qa/three-second-club/first16.png) · [成功](../../../.qa/three-second-club/touch-16.png) · [失败](../../../.qa/three-second-club/fail-16.png) |
| 18 摇铃 | 照箭头方向依次划 | 反向划 | [图示](../../../.qa/three-second-club/first17.png) · [成功](../../../.qa/three-second-club/touch-17.png) · [失败](../../../.qa/three-second-club/fail-17.png) |
| 19 偷奶酪 | 猫醒前松开，睡着再按 | 一直按到被发现 | [图示](../../../.qa/three-second-club/first18.png) · [成功](../../../.qa/three-second-club/touch-18.png) · [失败](../../../.qa/three-second-club/fail-18.png) |
| 20 托气球 | 快落地时点球托起 | 点空处 | [图示](../../../.qa/three-second-club/first19.png) · [成功](../../../.qa/three-second-club/touch-19.png) · [失败](../../../.qa/three-second-club/fail-19.png) |

## 环境与复跑

Windows 10.0.26300、Chrome 158.0.8127.108 无头模式、Node 24.15.0。Playwright Core 取自相邻的 p4art 目录。评估者知道机制。首次打开可见挑战和练习入口，选题后有短指令、手势和图示。测试脚本读取题目位置、动画时刻和结果，使用鼠标事件、Playwright 触摸或 CDP 触摸序列完成操作。练习和长局脚本未改时间、得分、生命、抽题或判定。未做陌生玩家首玩或人工反应速度研究。

在本机 PowerShell 7 中进入 [测试目录](../../../.qa/three-second-club/) 运行以下命令。复跑同名日志与截图会更新。浏览器每局自然随机，日志每行数组依次为题次、从零开始的题号、速度档、参数 v、方向、题内毫秒、结果、提示键、余心、得分。定种子的引擎测例另列。

```powershell
Set-Location D:/boopland/.qa/three-second-club
foreach ($mode in 'mouse','touch','fail','failT','run','runT') {
  node play.cjs $mode 82 > "$mode-final.log" 2>&1
}
foreach ($name in 'look','matrix','engine','tolerance','bee','edges','http','audit') {
  node "$name.cjs" > "$name.log" 2>&1
}
```

### 浏览器输入

- [公共环境](../../../.qa/three-second-club/base.cjs) · [主流程](../../../.qa/three-second-club/play.cjs)。1280 × 720 鼠标初速[成功](../../../.qa/three-second-club/mouse-final.log)、[失败](../../../.qa/three-second-club/fail-final.log)，390 × 844 触摸最快档[成功](../../../.qa/three-second-club/touch-final.log)，568 × 320 触摸最快档[失败](../../../.qa/three-second-club/failT-final.log)。四组各 20 题均与预期相符，包括误操作后剩余时间不足的自然超时。练习不扣挑战的心。
- [鼠标长局](../../../.qa/three-second-club/run-final.log)和[触摸长局](../../../.qa/three-second-club/runT-final.log)。两组各连续 85 题，故意在第 3 题失误，至第 11 题补满 3 心，前四轮逐轮核对题目无缺失或重复。第 21 题进入最高速。第 83 至 85 题连续失误，81 分结算。再开一局三次失误，结算选择练习这题并获胜，刷新后最高分 81、最长连胜 79、20 张满速星保留。[中段](../../../.qa/three-second-club/run-15.png) · [最快档](../../../.qa/three-second-club/run-21.png) · [结算](../../../.qa/three-second-club/runT-result.png) · [贴纸册](../../../.qa/three-second-club/touch-book.png)。
- 鼠标连续 150.221 秒共 21,478 个帧间隔，触摸连续 157.959 秒共 22,572 个帧间隔。两者中位数均约 6.9 毫秒，P95 均约 7.1 毫秒，超过 100 毫秒分别 0 次和 2 次。 数值包括自动截图和切换页面期间的主文档 requestAnimationFrame 采样，仅反映测试主机。多组测试同时运行。长局构建与最终版本仅差蜜蜂纵向轨迹，末次改动后复跑四组练习及专项命中测试。
- [异常操作脚本](../../../.qa/three-second-club/edges.cjs)和[日志](../../../.qa/three-second-club/edges.log)。320 × 568 从贴纸册选择 2.75 秒浇花，点两次后暂停，在暂停页切换八种语言并反复打开帮助，转成 568 × 320，继续四次浇花通过。练习重开、暂停重开和刷新收藏通过。[暂停](../../../.qa/three-second-club/pause.png) · [转屏成功](../../../.qa/three-second-club/rotated.png)。第二根手指不接管拖动，取消后可重新拔起萝卜。file 直开点返回到中文大厅。

### 注入和引擎检查

- [版式脚本](../../../.qa/three-second-club/matrix.cjs)注入各题与反馈状态。320 × 568、360 × 640、390 × 844、568 × 320、844 × 390、768 × 1024、1024 × 768、1280 × 720、1920 × 1080，分别遍历八语言。每组检查首页、帮助、练习、贴纸册，20 题操作、失败、结算以及成功反馈、暂停和练习结算，共 4,824 次。检查可见边界、按钮 44 像素、画布比例、状态栏与操作区重叠、帮助滚动和链接语言，未发现违规。[日志](../../../.qa/three-second-club/matrix.log) · [明细](../../../.qa/three-second-club/matrix.json) · [德语](../../../.qa/three-second-club/m320-de-stage.png) · [法语](../../../.qa/three-second-club/m568-fr-rules.png) · [葡语](../../../.qa/three-second-club/m320-pt-BR-book.png)。[首帧脚本](../../../.qa/three-second-club/look.cjs)另取 20 张静止图。[字典检查](../../../.qa/three-second-club/audit.cjs)核对每语 72 键、参数、标题、清单路径、脚本和文件摘要。
- edges.cjs 注入四份坏档、拒绝读写、失焦和页面隐藏事件，确认游戏仍可启动、进度冻结和恢复。[存储提示](../../../.qa/three-second-club/storage.png)。无头浏览器另开标签的 bringToFront 未引发暂停，实际系统后台行为未验。为测跨题按住，指定拔萝卜、浇花、切苹果顺序。真实浏览器触摸拖到成功，过渡后仍按住并移动、抬手，新题连点数为零。随后五次浇水和反馈期多点两次，恰得两分。
- [引擎脚本](../../../.qa/three-second-club/engine.cjs)用种子 387699 洗 10,000 轮，20 万道题，单项各 10,000 次，跨轮重复最小题次差为 5，各题在各位置的出现次数 434 至 577。[日志](../../../.qa/three-second-club/engine.log) · [位置矩阵](../../../.qa/three-second-club/frequency.json)。五档每题每档 100 组，包括随机参数两端，共 10,000 条操作路线成功、10,000 条无输入失败，额外输入不能改变结算。另有 3,000 组随机按拖、越界、取消序列正常终止。[端点数据](../../../.qa/three-second-club/edge.json)。这些是程序策略和分布观察，不能推断实际成功率。
- [容错](../../../.qa/three-second-club/tolerance.cjs)覆盖五档、每档 101 组参数，检查跳跃时机、长滑摇铃、分次倒水、送信中断和投篮取消。47,975 对昆虫位置均满足中心距离超过 99，模拟两种中心点击均正确。[记录](../../../.qa/three-second-club/tolerance.log) · [浏览器专项脚本](../../../.qa/three-second-club/bee.cjs) · [16 次复测](../../../.qa/three-second-club/bee.log)。
- [HTTP 子目录](../../../.qa/three-second-club/http.cjs)以本机进程内的清单副本插入测试卡，公共文件未改。实测嵌入开始、暂停、继续和退出，在入口和 paint.js 等待时分别取消，累计仍只请求一次大厅。独立页阻塞 main.js 进度 68%，故意中断 duck.webp 后点击重试，通过德语拔萝卜并返回德语大厅。日志里的三次 failed 为上述主动取消或故障测试。统计脚本引入一次，回环未请求线上统计。[日志](../../../.qa/three-second-club/http.log) · [慢加载](../../../.qa/three-second-club/slow.png) · [故障](../../../.qa/three-second-club/failure.png) · [恢复](../../../.qa/three-second-club/http-pass.png)。

## 九维观察与迭代

| 维度 | 观察及限制 |
|---|---|
| D1 核心玩法 | [接蛋](../../../.qa/three-second-club/touch-egg.png)、[起跳](../../../.qa/three-second-club/touch-jump.png)、[水位](../../../.qa/three-second-club/touch-11.png)依次考察位置、预判、松手。擦泥等题熟练后很快，操作时间差异较大。 |
| D2 手感与反馈 | 早期高速拖动后快速点选题，模拟触摸两次出现按钮收到按下与抬起却无 click。[复现](../../../.qa/three-second-club/touch3.log)。改为同按钮、18 像素以内轻触直接响应并取消延迟点击。四组练习均能回选题页。[摇铃](../../../.qa/three-second-club/touch-17.png)长划原本可能重复判定，现需换向或重落指。暂停会放掉拖动，送信中途需从信封重拖。 |
| D3 引导 | [图示](../../../.qa/three-second-club/first4.png)修复首帧蘑菇露半边，增加起跳区和时机提示。猫醒之前有动作预警。复杂题的精确容错区未全文列出，需要看提示练习。 |
| D4 公平性 | [洗牌](../../../.qa/three-second-club/frequency.json)限制跨轮连出。蜜蜂曾挡在小鸭前方，第一次改线后与蚊子的容错区仍偶有交叠，二次调整已分离。[命中](../../../.qa/three-second-club/insect-true-1.png) · [误拍](../../../.qa/three-second-club/insect-true-0.png)。随机分布不能证明各题对人同难。 |
| D5 流程 | [挑战结算](../../../.qa/three-second-club/run-result.png)可练错题，练习可重开和选题。刷新只保留纪录、速度和收集，不续当前短局。 |
| D6 持续体验 | [双层收集](../../../.qa/three-second-club/touch-book.png)，五档速度。中速起增加泥点、气球、摇铃步数与浇水次数。部分题变化主要靠时限，20 题外没有隐藏关。 |
| D7 美术 | [首页](../../../.qa/three-second-club/home390.png)与实机共享小鸭，独立封面展示接蛋。两种气球贴纸已用数字和数量区分。运动主要依赖分层原画位移、转动与姿态切换，未做逐帧全身动画。 |
| D9 稳定性 | [长局](../../../.qa/three-second-club/runT-final.log)、[加载重试](../../../.qa/three-second-club/http.log)和坏档降级通过。大于 100 毫秒的单帧按 100 毫秒推进，极端卡顿可能延长现实时间。 |
| D10 适配与语言 | [短横屏](../../../.qa/three-second-club/m568-de-book.png)分栏，长译文有换行空间。zh-CN、en 重点核读，ja、ko、fr、de、es、pt-BR 检查覆盖、动态切换及排版，未做母语审校。菜单可键盘聚焦，微游戏依赖指针。 |

未验证实体手机、Safari、Firefox、系统后台回收、低端机、放大文字和读屏通关、线上统计。大厅实测为临时内存条目，正式登记后的字体子集、搜索、排序、分页、浏览器前进后退和生产环境仍需集成验收。测试脚本及日志位于仓库外的同机目录，不随静态站点发布。

## 美术

使用内置 imagegen 绘制三张透明图集和一张独立横版封面。浏览器 Canvas 仅做格式导出和封面缩放，游戏按窗口取图并逐帧渲染。原始图保留于本机验收目录。[导出脚本](../../../.qa/three-second-club/export.cjs) 可运行 `node export.cjs duck items play cover`。封面以[接蛋实机](../../../.qa/three-second-club/touch-egg.png)定角色和动作，[猫咪推箱子](../cat-sokoban/cover-featured.webp)定笔触和留白。640 × 427 WebP，原稿下缘 3% 纸面中位数 RGB 253、242、222，条目色 #fdf2de。并排看过[桌面](../../../.qa/three-second-club/lobby1440.png)、[手机](../../../.qa/three-second-club/lobby390.png)和[小屏](../../../.qa/three-second-club/lobby320.png)，实测裁切约 308 × 187、174 × 138、139 × 104。蛋、篮口和脚都完整。

<details><summary>最终素材与完整提示</summary>

[duck.webp](duck.webp) · [原图](../../../.qa/three-second-club/duck.png)

Use case: illustration-story. Square production TRANSPARENT sprite sheet, exactly SIXTEEN separate game sprites aligned in a strict four column by four row grid of equal cells, no visible lines. Each sprite is a complete isolated spot illustration centered in its own cell surrounded by generous transparent margins on all sides, no cropping, no touching, no floor, no shadow outside objects, no sticker borders. No text, no numbers, no labels, no UI. Exquisite children's picture book watercolor and colored pencil artwork, finely drawn warm brown contours with subtly varied line weights, delicate colored pencil shading and touches of paper grain inside forms. Rich soft warm palette, delightfully rounded forms, meticulous details, strong readable silhouettes when tiny, no vector shapes. Our original mascot is a fluffy plump butter yellow baby duckling wearing a red kerchief tied on its neck, apricot bill and webbed feet, dark shiny brown bead eyes, rosy cheeks and tiny tuft on head, expressive action poses. Consistent design throughout. Each cell described from left to right.
Row 1: duckling running right holding a wide empty wicker basket out in front with both wings looking upward expectantly; single tan speckled hen egg; single cracked egg shell with spilled golden yolk; single white hen with red comb.
Row 2: same duckling facing right concentrating, wielding an upright mint green mesh fly swatter in one wing; one funny flying grey mosquito with big eyes long proboscis and blue wings; one little round fuzzy striped honeybee flying; large red and white spotted toadstool mushroom.
Row 3: same duckling looking up in alarm; open teal umbrella with curved wooden handle viewed from side; small dark slate blue storm cloud alone; plump orange carrot with green leaves pointing straight up and tapered end down.
Row 4: same duckling joyfully jumping wings up eyes closed; same duckling sitting dejected teary and wet; same duckling sprinting right both wings back; same duckling sleeping curled up.

[items.webp](items.webp) · [原图](../../../.qa/three-second-club/items.png)

Use case: illustration-story. Square production TRANSPARENT sprite sheet, exactly SIXTEEN separate game sprites aligned in a strict four column by four row grid of equal cells, no visible lines. Each sprite is a complete isolated spot illustration centered in its own cell surrounded by generous transparent margins on all sides, no cropping, no touching, no floor, no shadow outside objects, no sticker borders. No text, no numbers, no labels, no UI. Exquisite children's picture book watercolor and colored pencil artwork, finely drawn warm brown contours with subtly varied line weights, delicate colored pencil shading and touches of paper grain inside forms. Rich soft warm palette, delightfully rounded forms, meticulous details, strong readable silhouettes when tiny, no vector shapes. Draw objects in straight-on front view. Do not draw faces on inanimate objects. Each cell described left to right in exact order.
Row 1: soft yellow bath sponge with a few bubbles; round irregular brown mud splat; pinwheel made from folded red yellow teal and blue paper, blades only with brass center, no stick; shiny coral red balloon with knot and NO string.
Row 2: one cherry red knitted sock with ivory stripes; one blue knitted sock with yellow stars; one green knitted sock with ivory polka dots; one lemon yellow knitted sock with ivory stripes.
Row 3: whole juicy red apple with one leaf; HALF red apple showing seeds; single flat golden pancake seen from front edge at low angle; empty ivory ceramic plate seen from front edge at low angle.
Row 4: teal enamel teapot spout pointing right; empty clear glass tumbler seen straight from side; sealed ivory letter with red heart wax seal; classic pillar red mailbox with slot facing us.

[play.webp](play.webp) · [原图](../../../.qa/three-second-club/play.png)

Use case: illustration-story. Square production TRANSPARENT sprite sheet, exactly SIXTEEN separate game sprites aligned in a strict four column by four row grid of equal cells, no visible lines. Each sprite is a complete isolated spot illustration centered in its own cell surrounded by generous transparent margins on all sides, no cropping, no touching, no floor, no shadow outside objects, no sticker borders. No text, no numbers, no labels, no UI. Exquisite children's picture book watercolor and colored pencil artwork, finely drawn warm brown contours with subtly varied line weights, delicate colored pencil shading and touches of paper grain inside forms. Rich soft warm palette, delightfully rounded forms, meticulous details, strong readable silhouettes when tiny, no vector shapes. Each cell described from left to right. All objects front view except fish and mouse.
Row 1: lovely chubby orange goldfish jumping to left; vertical red and ivory striped fishing float bobber; orange basketball; basketball hoop with red rim, white mesh and small powder blue wooden backboard.
Row 2: upside down terra cotta cup with little ivory decorative band; sparkling golden five pointed star; tiny ivory mouse with pink ears running right; little wedge of Swiss cheese.
Row 3: sleeping ginger kitten curled up, eyes closed; same ginger kitten wide awake staring forward; yellow brass handbell with wooden handle on top; single cheerful sunflower in a terracotta flower pot.
Row 4: small sage green watering can facing right; small terracotta pot full of dirt with single tiny sprout; antique round stopwatch with golden brass casing and ivory dial; puffy strawberry red heart sewn from felt with visible stitches.

[cover.webp](cover.webp) · [原图](../../../.qa/three-second-club/cover.png)

Use case: illustration-story. Create a standalone beautiful hand drawn wide 3:2 horizontal vignette for a children's game on pale warm cream paper #fcf2df. Reference 1 is actual game screenshot for action, character and object design ONLY. Reference 2 provides delicate colored pencil style, spacing, level of detail and very light warm paper color ONLY. No cat, box, mat, user interface, text, letters, numbers or symbols.
A single fluffy buttery yellow duckling with orange webbed feet and an expressive bright red kerchief fluttering behind its neck is scrambling right with one foot lifted, holding a wide open woven honey wicker basket in front with its wings, looking up with mouth open in anticipation at ONE large pale tan brown speckled chicken egg that is falling toward the basket. The egg must be aligned over basket center, hovering about half an egg height above its rim. A few fine short motion strokes above the egg. Duckling big warm brown bead eyes with catchlight, short tuft of down, delicate pink cheek blush, orange beak and feet. Whole figure visible, centered composition with the duck just left of center, basket and egg just right of center. Strong lively running pose. Fine warm sepia hand drawn colored pencil contours, gentle soft warm watercolor washes, restrained tactile details of the basket rim and feathers, graceful delicate soft pencil grounding shadow. Empty very pale ivory around. Artwork occupies central 63% width and central 77% height. Clean calm illustration on flat warm light paper, no ground line, scenery, extra items or border.

</details>
