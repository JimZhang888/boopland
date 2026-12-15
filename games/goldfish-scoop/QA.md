# 夜市捞金鱼 · 独立验收

2026-12-15 · Codex 第 05 个开发会话。起点 `614136e`，只新增 `games/goldfish-scoop/`，未提交。按 v2.2 整理九维证据，由主会话接入和评分。入口 [index.html](index.html)，清单建议 [catalog-entry.json](catalog-entry.json)。纯静态，无音乐、无音效。

## 怎么玩

打开即练习。按住鱼身，让纸网顺着鱼游。外圈蓄满出现勾号时，轻轻松手抬网。一张网一次托一条鱼。红色感叹号表示现在不宜抬网，具体原因看池下提示。轻点、偏离、过早抬起会落空。鱼头旁两道黄线预告、三道红线表示挣扎，此时抬网会破。最后一张网破裂或超时即挑战失败。

- 四个练习池，每池六条，不限网数和时间。八种常规鱼、四种稀有花色。星夜、初雪、虎纹、紫蝶依次固定在四池，每鱼只计一次，重开可再捞。图鉴点任一条能跳到有它的新练习局。鱼缸每种展示一条，图鉴记累计数。点水面喂鱼，点摆件加入，拖动摆放，再点同一图标收起。
- 九个挑战可自由选。跟箭头依次收鱼，第一网入水才开始计时。暂停可查看顺序。捞错会放回并消耗纸张耐久。第 4、7 关开始增加往复水流、游速、跟鱼时间和挣扎频率。过关基础三星，每破一网少一星，至少一星。记录各关最高星。
- [引擎](engine.js) 以 480 逻辑单位为池宽，固定 120 Hz，单帧补时上限 100 ms。网心进入鱼身 40 单位内可锁定，保持 38 内，顺向且网速小于 205、相对速度低于 92（稀有 73）会蓄圈。常规鱼需 0.44 秒，稀有鱼需 0.69 秒，每档水流加 0.055 秒。挣扎会消退进度。轨迹受当前水流、转向、邻鱼间距影响，没有判定抽签或动态胜率。
- 入水每秒加湿 14 个百分点，逆向、快拖和挣扎额外加湿。锁稳抬起常规鱼加湿 10，稀有加湿 16，永久磨损分别增加 7 和 11。离水每秒减湿 9，至斜纹磨损下限为止。湿度到 100%、急甩抬网或挣扎中抬网会破。临界时可缓慢挪开空抬，等纸晾干再试。
- 本地键 `boopland:goldfish-scoop:1` 保存收藏、最佳星数、摆件及归一化位置和本局进度。选新池或新挑战替换本局。刷新保留本局已捞鱼、纸网、湿度和剩余时间，重新排布游鱼，取消进行中的手势，已开始的挑战先暂停。坏档按字段校验，局面不合法则回练习，存储受阻时弹层说明仅本页可用。不同源的本地文件和 HTTP 存档独立。

## 复现

Windows 10.0.26300，Chrome 158.0.8127.108，Node 24.15.0，Playwright Core 驱动本机无头 Chrome。测试脚本、日志、原画和截图见 [本机证据目录](../../../.qa/goldfish-scoop/)，不随站点发布。相对路径基于本次工作区。在 PowerShell 中运行，浏览器脚本使用相邻 `../p4art/node_modules/playwright-core` 和系统 Chrome。时间和帧间隔依机器负载波动，实时策略有机会失手，日志保留每次结果。

```powershell
Set-Location D:/boopland/.qa/goldfish-scoop
node rules.cjs
node fast.cjs
node play.cjs touch
node collect.cjs
node matrix.cjs
node robust.cjs
node soak.cjs
node lobby.cjs
```

[共用脚本](../../../.qa/goldfish-scoop/base.cjs) 分开鼠标和 CDP 触屏。下表“浏览器输入”代表自动化触发浏览器鼠标或模拟触屏，跟鱼脚本只读鱼位、挣扎、湿度和就绪状态选点，不改物理参数、时间或胜负。压力、坏档和布局注入另列。未做真人盲测。


| 验证项 | 观察与原始记录 |
| --- | --- |
| 首次操作 | [开局](../../../.qa/goldfish-scoop/openingTouch.png) 的单句提示直接说明按、跟、松。HTTP 390×844、DPR 2，根据截图固定在 (110,217) 按下，320 ms 后移到 (119,220)，再等 280 ms 松手，首次捞到红扇。该步不读引擎坐标。[实拍](../../../.qa/goldfish-scoop/fixed.png) · [脚本](../../../.qa/goldfish-scoop/soak.cjs) |
| 浏览器鼠标 | file，1280×720，48.577 秒。练习捞鱼、暂停冻结、急拖破网、挑战三次破网失败、重试、首条后刷新、继续完成第 1 关。另过第 2、4、5、7、8 关。第 7 关湿纸承重破一次网，余一网得两星，其他所测关三星。[快跟脚本](../../../.qa/goldfish-scoop/fast.cjs) · [日志](../../../.qa/goldfish-scoop/mouse.log) · [就绪](../../../.qa/goldfish-scoop/mouse-ready.png) · [失败](../../../.qa/goldfish-scoop/fail.png) · [第 7 关](../../../.qa/goldfish-scoop/won7.png) |
| 浏览器触屏模拟 | 390×844 同样完成暂停、破网、用尽、重试、刷新恢复和首关，再转 568×320 过第 3、6、9 关，47.744 秒。[触摸脚本](../../../.qa/goldfish-scoop/play.cjs) · [日志](../../../.qa/goldfish-scoop/touch.log) · [抬网](../../../.qa/goldfish-scoop/liftTouch.png) · [破网](../../../.qa/goldfish-scoop/tearTouch.png) · [恢复](../../../.qa/goldfish-scoop/resumeTouch.png) · [第 6 关](../../../.qa/goldfish-scoop/won6.png) · [第 9 关](../../../.qa/goldfish-scoop/won9.png) |
| 末关策略对照 | 运行 `node fast.cjs touch`，湿度降到 58% 就继续追，曾在紫蝶处两次泡破、3/6 失败，保留[失败轨迹](../../../.qa/goldfish-scoop/touch-fast.log)。用 `node play.cjs touch`，追稀有鱼前等湿度降到 38%，跟随时按鱼速提前 38 ms，过湿先空抬再试。复测 6/6，余 24.03 秒、两张网，三星。两次都是实时输入，时序不同，不能当作单变量对照或玩家成功率。 |
| 练习及鱼缸 | [触摸脚本](../../../.qa/goldfish-scoop/collect.cjs) · [日志](../../../.qa/goldfish-scoop/collect.log)。四池各清六条，包括由图鉴进入第二池。核对图鉴计数总和 24、[12/12](../../../.qa/goldfish-scoop/complete.png)，每种稀有各一次。放六件、拖水草、收起红桥、[喂食](../../../.qa/goldfish-scoop/feed.png)、刷新后十二条鱼及五件摆设仍在。水草位置约 (0.35,0.30)。回池重开后计数和摆件深比较相等。[鱼缸](../../../.qa/goldfish-scoop/restored.png) |
| 边界和容错 | [脚本](../../../.qa/goldfish-scoop/robust.cjs) · [日志](../../../.qa/goldfish-scoop/robust.log)。空网、双指和取消、按住转屏后再捞，模拟 hidden 事件冻结后继续，按住空白 7.25 秒湿透，连续重开 24 次。第 4 关启动等待 39 秒自然[超时](../../../.qa/goldfish-scoop/timeout.png)，重试时间复位。另在初始化时注入四组坏档，含损坏 JSON、非法数组项、越界关卡和重复摆件。存储抛错时仍可捞鱼，有[降级提示](../../../.qa/goldfish-scoop/blocked.png)。 |
| 布局和语言 | [矩阵脚本](../../../.qa/goldfish-scoop/matrix.cjs) · [明细](../../../.qa/goldfish-scoop/matrix.json) · [汇总](../../../.qa/goldfish-scoop/matrix.log)。320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080，均检查 zh-CN、en、ja、ko、fr、de、es、pt-BR。52 行词表核对非空和占位符。9×8×19 共 1368 组尺寸与路径断言无异常。含挑战、暂停、帮助、图鉴及详情、鱼缸、练习选池、八种反馈和三种结算。矩阵通过 DOM 点击与注入状态对齐画面，单独核验实捞后八语言切换和计数不变。HTTP 同源另页切换法语，原页语言和链接更新并保留 1/12。[小屏](../../../.qa/goldfish-scoop/game320de.png) · [短横屏帮助](../../../.qa/goldfish-scoop/help568fr.png) · [结算](../../../.qa/goldfish-scoop/won320de.png) |
| 引擎模拟 | [脚本](../../../.qa/goldfish-scoop/rules.cjs) · [轨迹](../../../.qa/goldfish-scoop/rules.log)。逻辑高度 334、490、740 各跑四池和九关，共 39 次，跟随鱼心、间歇晾网均可不破网完成。末关分别约 21.925、16.517、16.783 秒。另测十个分支，包括注入 87% 湿度后抬起承重失败。种子 20261215 的 300 局扰动跑两遍，每遍 4121 次尝试，结果计数一致，断言坐标、纸网、鱼数守恒。整脚本共 2957885 个固定步。 |
| 连续运行 | [脚本](../../../.qa/goldfish-scoop/soak.cjs) · [日志](../../../.qa/goldfish-scoop/soak.log) · [实机](../../../.qa/goldfish-scoop/long.png)。注入满图鉴与六摆件，HTTP 768×1024、DPR 2，连续点击水面 100 次，92.052 秒记录 13252 个 requestAnimationFrame 间隔，中位 6.9 ms、P95 7 ms，最长 13.9 ms。另一次含截图的[记录](../../../.qa/goldfish-scoop/soak-including-capture.log)有一次 701.4 ms 长间隔。鼠标和触屏脚本刷新后采样分别有 0、1 次超过 100 ms。不能据此推断真机性能。 |
| 加载与大厅 | [脚本](../../../.qa/goldfish-scoop/lobby.cjs) · [日志](../../../.qa/goldfish-scoop/lobby.log)。HTTP 子目录在内存中的清单副本临时插入卡片。打开后及拦住入口、拦住 art.js 两种加载期都能退回，大厅请求保持一次。阻塞主脚本时[进度 68%](../../../.qa/goldfish-scoop/slow.png)，故意让鱼图请求失败后[重试](../../../.qa/goldfish-scoop/failure.png)成功并带 de 返回。加载器计五个脚本，图集解码走 waitFor，公共统计引入一次。 |


## 修复复测及九维观察

- **D1 核心玩法**。跟鱼、避开尾击与晾网都改变结局，末关急追与缓跟的两份触屏轨迹可对读。慢鱼在转向时可原地守候，前排练习难度低。
- **D2 操作反馈**。绿圈、勾号和松手提示对应就绪，离池也保有指针捕获。已修正网柄横过池心时突然翻向、相邻鱼抢目标和逆向早抬误报破网。引擎记录的 reverse 保留纸网，against 为真实逆游损坏。手机手指仍会挡住部分鱼身，圈外提示可辅助。
- **D3 引导**。第一网随画面操作，帮助再解释磨损、承重和破网。修过“继续”按钮对比度及超时重复文案，暂停页加入目标顺序。提示没有展开全部数值阈值，新手识别挣扎窗口需试几次。
- **D4 公平性**。各花色和挑战可以定向选择。三档逻辑高度均有全程不破网的解，真实输入会因采样时刻、速度与跟鱼策略而异。末关连续稀有鱼比前段难，缺少不同年龄和操作水平的样本。
- **D5 完成度**。四池、九关、收藏、失败、重试、刷新、鱼缸布置与回大厅均有证据。刷新不还原游鱼位置和速度，多个页面同时玩同一局不合并存档。
- **D6 持续体验**。拿星、定向补齐稀有花色、摆放和喂食可独立进行。图鉴集满后可追求不破网，鱼缸不含繁育或成长系统。
- **D7 美术**。原创鱼种、器物和纸底统一，网柄、湿纸裂痕、水珠、鱼尾预警与藏品小图服务判定。鱼游动用整体转向、摆动及游速变化表现，未给每片鳍单独分骨。折返或喂食时会有短暂遮挡。
- **D9 稳定性**。长局、坏档和重复重开通过。最初测试跨刷新丢失采样变量，已改成刷新后重新采样。故障注入改在初始化执行，避开页面退出写档。隐藏暂停用合成事件，真实系统回收未测。
- **D10 设备与语言**。[首测](../../../.qa/goldfish-scoop/matrix-before.log) 568×320 鱼缸底部超出约 1 px，短屏摆件改为单排并复测。另修关卡号挤成三行，压缩短屏选关布局。长列表允许弹层内部滚动。中文、英文优先校对，其余六语检查覆盖、动态替换和排版，未作母语审校。操作依赖指针，未做键盘或读屏全程通关。
- D8 按要求不评。未验实体手机、Safari、Firefox、真实刘海安全区、极端文字放大、低端机和线上统计。真实清单、字体子集、搜索、前进后退和正式部署由主会话集成复验。未见已测范围内的阻断问题。

## 美术与裁切

内置 imagegen 生成 [鱼图集](fish.webp)、[摆件图集](decor.webp) 和 [封面](cover-play.webp)。原 PNG 存在本机证据目录，图集按 [导出脚本](../../../.qa/goldfish-scoop/export.cjs) 处理透明分格，封面用 sharp 等比缩至 640×427，质量 92。下缘 13 行中位色 #fdeed8。纸网、水池、泡泡、灯笼、提示图标和特效由 [art.js](art.js) 单独绘制。对照《猫咪推箱子》和第一屏定稿，实机中抬起的红扇和朱红纸网在三种裁切里都保留完整。[桌面 308×187](../../../.qa/goldfish-scoop/lobby1440.png) · [手机 174×138](../../../.qa/goldfish-scoop/lobby390.png) · [手机 139×104](../../../.qa/goldfish-scoop/lobby320.png)。

<details><summary>生成提示原文，封面输入依次为实机 dip.png、猫咪推箱子定稿</summary>

Use case: illustration-story. Original mobile game sprite sheet. Transparent alpha background. Exactly TWELVE individual adorable fancy goldfish in a perfectly aligned four columns by three rows array. Landscape sheet. Each separate fish isolated with empty transparent padding in its cell. No borders or grids. All swimming horizontally LEFT, pure left side profile, each eye to left and gorgeous long fluttery tail to right. Iconic distinct silhouettes. Endearing chubby rounded bodies, tiny smiling mouth, blush cheeks, dark shiny bead eye with glint. Charming polished Japanese children's picture-book drawings. Warm fine sepia colored-pencil outlines with line weight, subtle grainy watercolor washes on the fish, little flecks of pearl white on a few scales, delicate fin rays, translucent silky flowing fan tails. Rich warm lively colors, delicate yet clear at small size. No background, water, bubbles, shadows, text, or white sticker edges. Keep each fish completely visible, separated, similar size.
Top row four fish: bright vermilion orange classic fantail with ivory belly, ivory red cap oranda with red raspberry crown, midnight charcoal black moor with big eye, yellow butter gold pearlscale.
Middle row four fish: tricolor calico shubunkin white orange and ink patches, sky blue long veil-tail, coral red and white striped ryukin, blush sakura pink round ranchu.
Bottom row four fish: midnight blue with tiny golden starlike flecks and yellow fins, pure snowy white pearl with silvery lavender tail, honey gold with chocolate tiger stripes, lavender violet butterfly tail with pink fins.

Use case: illustration-story. Transparent production game sprite sheet, exactly 6 individual small aquarium decorations, 3 columns 2 rows of separate items on transparent alpha, landscape format. No text, no symbols, no shadows or bases outside the object, no fish, no water, no white sticker borders. Each item self-contained fully in its own cell with transparent margins. Similar size. Straight-on side view. Children's storybook vintage Japanese aquarium themed toys, warm fine brown colored pencil contour drawing, gentle watercolor washes, subtle grain, beautiful delicate craftsmanship, soft highlights, rich pastel colors, clear at icon size.
Top row left to right: clump of flowing green aquatic plants growing between three pebbles, scalloped open pink clamshell holding one gleaming pearl, cute small sunken yellow ceramic teapot with tiny daisy motif and one sprout.
Bottom row left to right: red arched miniature Japanese footbridge on mossy rock supports, branch of round peach coral with small starfish, tiny underwater ceramic cottage with round door and turquoise roof and a little chimney.

Use case: illustration-story. Create a new beautiful horizontal 3:2 illustrated game cover, no text. First image reference is the game screenshot only for its vermilion goldfish and festival paper scoop design. Second reference only for the soft pencil and watercolor gesture and very pale warm paper color. Do not include any cats, boxes, UI or other game objects. Show one crisp close-up action: one plump cute bright vermilion and orange fantail goldfish facing left, glistening shiny dark bead eye, cream belly and blush, translucent gorgeously detailed fluttering forked fan tail flipping upward to the right, being gently lifted ON a wet Japanese festival kingyo sukui paper scoop. The entire fish rests on the ROUND taut cream-white rice paper disk, with slender coral RED round rim. Scoop in three-quarter view, angled almost horizontal, visible as a broad oval. A single short red wood handle with thin tan thread wrapping extends diagonally down-right ending with a little hole, fully in frame. A few lively little pale turquoise water splash drops fling from the flipping tail, 2 drips below the scoop, a tiny localized watercolor patch of pale aqua water ripples immediately below it. Compact lively silhouette. Precise, tender children's book colored-pencil and watercolor painting with warmly tinted fine sepia pencil contours, a few delicate white gleams on fine scales, gentle hatching, elegant subtle paper texture. Strong legible action at thumbnail size. Keep entire action including short handle centered within middle 72% width and middle 76% height, leave clean unpainted very pale warm vanilla paper #fcf2df all around. No hand, no people, no scooping mesh, no scenery or other props, no typography, no border.

</details>
