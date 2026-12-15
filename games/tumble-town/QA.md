# 拆楼大师 · 交付与验收

2026-12-15，Codex 开发自测。工作目录 `D:/boopland/boopland/games/tumble-town/`，基线 `1f078f6` 加本目录未提交文件。入口 [index.html](index.html)，大厅条目 [catalog-entry.json](catalog-entry.json)。没有修改公共文件、提交或发布。正式登记、统一评分与上线验证留给集成人。本记录依照 v2.2 收集证据，不给出综合分。

## 游玩

打开即第 1 关，之后恢复最后一局。点彩色积木的任意位置将它拿走，每次花一步。按住约 280 毫秒可看最初约半秒的倾倒方向，松开执行，滑开取消。星标小鸡接近桌面且中心进入任一星星篮的横向范围即收纳，已收好的小鸡会探头。木板会倒，圆形会滚，纽扣较重，带螺丝的灰轨固定。所有物件都要避开小屋，最后一只入篮后也会等到其余物件停稳再结算。

- 左上回大厅，右上任选 30 关或看图解。状态栏依次显示剩余步数、收纳进度和金牌步数。选关页的勾表示通过，星表示最少步。
- 无倒计时。弹窗和页面隐藏时暂停演示，操作之间无需暂停。可以在倾倒过程中撤销或重来，失败后也可以回到上一步。提示会按当前顺序找一条最短的剩余路线，走不通会建议撤销。复盘可中止，重来后可看已保存的最佳路线。
- 鼠标、单指均可。键盘可用 Tab 与 Enter，或按 A–G 选择对应积木、Z 撤销、R 重来、H 提示。字母按关卡创建顺序分配，点提示会显示对应字母，读屏按钮含字母与位置。没有音乐或音效。
- 存储键 `boopland:tumble-town:v1`，只存当前关、已结算步序和各关最短已过路线。倾倒中离开回到该步之前，读取时逐步重演。拒绝存储时可玩，关闭页面后不保留。公共 i18n、loader 和 analytics 均使用相对路径，入口计 7 个外部启动脚本。游戏不需要构建、网络或服务端。使用本地 [Planck.js 1.4.2](planck.min.js) 和 [MIT 许可](planck-LICENSE.txt)。

## 关卡验证

每次从静止姿态开始，固定 1/120 秒步长、12 次速度迭代和 6 次位置迭代。每回合结束的世界坐标及角度取 6 位小数，绘制使用独立比例。物理结果决定输赢，[levels.js](levels.js) 中枚举的路径只用于金牌、提示和最佳记录校验。

下表是 Chrome 从第 1 关连续到第 30 关的实际输入。每个字母等上一块停稳后再输入。测试脚本通过可访问按钮的位置换算屏幕坐标，操作画布本身。每行右侧为限步内所有成功操作顺序数，先后次序不同分别计数，不能把顺序数当作独立策略数。

| 关 | 最短路径 | 解数 | 关 | 最短路径 | 解数 | 关 | 最短路径 | 解数 |
|---:|:---|---:|---:|:---|---:|---:|:---|---:|
|1|B|1|11|BA|1|21|D|1|
|2|B|2|12|A|1|22|ABCD|20|
|3|C|1|13|AD|4|23|BC|6|
|4|DB|1|14|BC|2|24|CA|2|
|5|C|1|15|A|2|25|ABCE|24|
|6|FCD|13|16|ABC|24|26|CFAE|5|
|7|B|1|17|DB|1|27|ACDB|12|
|8|AC|4|18|CD|4|28|CAEF|12|
|9|BC|4|19|BDC|11|29|CA|8|
|10|A|2|20|ACD|14|30|FBCE|4|

Node 和 Edge 各用交付版物理逐关深搜，碰屋、胜利、步数耗尽即终止该支。对照提示表的路径集合，30 关全部匹配。共 1,739 次候选操作，188 条成功顺序，21 关多解，15 关有多条最短解。例子包括第 6 关 FCD / FCE、第 20 关 ACD / BAC、第 29 关 CA / CG。无操作检查未发现开局中心位移大于 0.05 单位。最长模拟 8.425 秒，未触发 12 秒上限。Edge 遍历记录的全部帧均未超出设计上边界。画布会加速较长回合，模拟时间与实际播放时间不同。

## 测试环境与证据

Windows 10.0.26300，i7-13700KF，Playwright 驱动本机无头 Chrome 158.0.8127.108 和 Edge 159.0.4402.55。模拟触摸与鼠标输入，含 390×844 的移动视口、DPR 2 复查。证据在本机 [D:/boopland/.qa/tumble-town/](../../../.qa/tumble-town/)，不随静态站点发布。

| 检查 | 方法与结果 | 证据 |
|---|---|---|
| 首局与反馈 | 直接打开 file 链接，左侧红柱 A 会碰屋，右侧青柱 B 可让小鸡入篮。按住预览后滑开不扣步，倾倒中重开可立即再操作。第 3 关单独复查双屋碰撞，只标出撞到的房子。 | [初局](../../../.qa/tumble-town/start.png) · [按住](../../../.qa/tumble-town/preview.png) · [途中](../../../.qa/tumble-town/moving.png) · [碰屋](../../../.qa/tumble-town/house3.png) |
| 连续通关 | Chrome 依上表鼠标点击或触摸，不跳关、不注入存档。含第 6 关中途刷新与撤销、第 14 关旋转、第 19 关看帮助、首末关完整复盘。首次四步回放超过测试等待，调整长段播放速度与等待后，复跑 96.994 秒走完全程，30 金牌，无页面异常或失败请求。时长含截图和自动化等待，不能推算玩家用时。 | [过程](../../../.qa/tumble-town/campaign.json) · [末关](../../../.qa/tumble-town/win30.png) · [选关](../../../.qa/tumble-town/done.png) |
| 引擎与重试 | Edge 全树实测单次模拟含生成动画帧的耗时 P95 约 3.1 毫秒，最大约 11.2 毫秒，使用 performance.now，不含渲染。第 4 关 BCD 步数耗尽，撤回后提示死路。测试帮助暂停、最佳复盘中止、标签切出返回、连续 22 次 R/B 重启，无页面错误。 | [引擎日志](../../../.qa/tumble-town/verified-final.log) · [解集](../../../.qa/tumble-town/verified-final.json) · [Edge](../../../.qa/tumble-town/edge.log) · [耗尽](../../../.qa/tumble-town/empty.png) |
| 布局与语言 | Chrome 的 zh-CN、en、ja、ko、fr、de、es、pt-BR 分别测 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。每种另测短横屏提示、碰屋、成功与小竖屏成功，共 104 项记录，无页面溢出、标题碰撞或返回链接丢语言。查看帮助、选关及多语言截图，修正西语重试与葡语数字换行。中英语义人工阅读，其余检查覆盖、布局、动态文本和标签，未做母语校对。 | [矩阵](../../../.qa/tumble-town/matrix.json) · [短横屏](../../../.qa/tumble-town/fail-es.png) · [小屏](../../../.qa/tumble-town/start-pt-BR.png) · [帮助](../../../.qa/tumble-town/guide-de.png) |
| 存档与语言 | 第 2 关按 A，切换德语再刷新仍剩两个可选块，B 通关但未达一步金牌。另验证损坏 JSON、禁止 localStorage、跨页签语言同步、键盘和最佳回放。 | [HTTP 实测](../../../.qa/tumble-town/web.log) · [补测](../../../.qa/tumble-town/extra.log) |
| 加载与大厅 | 回环 HTTP 静态测试服仅在内存响应内把本卡临时放在同类封面旁。搜索进入、分别延迟入口和物理库 2.4 秒时取消、正常开局返回均保留搜索词。浏览器后退与前进恢复。单独强制物理库请求失败，补齐依赖检查后重试成功且无多余异常。没有改实际大厅或清单。 | [脚本](../../../.qa/tumble-town/webtest.cjs) · [重试](../../../.qa/tumble-town/retryloader.png) · [桌面](../../../.qa/tumble-town/lobby1440.png) · [390](../../../.qa/tumble-town/lobby390.png) · [320](../../../.qa/tumble-town/lobby320.png) |

## 按 v2.2 复核

| 维度 | 观察与后续改进 |
|---|---|
| D1 核心 | 同一对支柱可以导向篮子或小屋。第 18 关 CD 与 DAC、第 29 关 CA 与 CG 展示不同取舍。前几关刻意简短，熟手可能解得很快。 |
| D2 操作 | 按住预判、滑开取消、撤销和回放都保留了试错空间。小视口的窄块仍小于 44 CSS 像素，已扩展邻近空隙的命中范围，下一步可用真机评估误触。 |
| D3 引导 | 减号、配对星标、碰撞虚线与失败原因一起提示。提示会直接圈出下一块，后续可增加只提示左右方向的轻提示。 |
| D4 难度 | 全树验证和固定物理可复盘。最少步能拿金牌，部分多解来自可互换顺序，关卡难度没有真人数据。 |
| D5 流程 | 开局、过关、失败、重开、恢复和全通回到选关均已覆盖。选关切换只保留当前关的进行中路线。 |
| D6 持续体验 | 由单块、斜轨、双目标扩展到配重与三目标，能回看最佳路线。仅保留一个最佳顺序，没有不同解法的收藏册。 |
| D7 美术 | 原创分层绘制的纸板、小鸡、模型和星星篮贯穿实机及封面。刻意只保留桌面，长竖屏有较多纸面留白。 |
| D9 稳定性 | 见上方全流程、模拟耗时、重试和存储容错记录。未做数小时压力测试或实体低端机帧率测试。 |
| D10 适配 | 旋转保留局面，八语言文字、动态状态、无障碍名称与返回路径已接入，长帮助可内部滚动。尚未用屏幕阅读器或放大字体全面实测。 |

D8 按规则排除。未验证实体手机、Safari / Firefox、上架后正式排名与字体子集、线上统计及真机浏览器安全区。全程为开发者自动化和截图检查，未组织独立盲测。

## 封面与原稿

[cover.webp](cover.webp) 为单独导出的 640×452 大厅图，下缘约 3% 纸面 RGB 中位数为 `#fcf0d9`。实际同排预览中，小屋、前倾木板、星标小鸡和篮子均完整。实机插画由 [paint.js](paint.js) 生成，不依赖封面。内置 ImageGen 以第一关 [实机截图](../../../.qa/tumble-town/fall.png) 为对象和动作参考，以《猫咪推箱子》为笔触、底色参考。原图保留在本机 [cover-source.png](../../../.qa/tumble-town/cover-source.png)。最终提示词如下。

> Use case: illustration-story. Make a single horizontal 3:2 text-free cover illustration of a toy puzzle in motion. Repaint the central play scene of image 1 only as a close-up picture book illustration. Image 1 is gameplay reference for exact toy objects, their placement and action. Image 2 only defines the warm paper and fine pencil-watercolor technique, don't bring any of its objects or animals into the picture. Background fully light warm cream paper #fcf2df. ALL FOUR OBJECTS centered in the middle 75 percent width, middle 68 percent height. FRONT VIEW with a hint of dimensionality. From left to right: tiny safe toy house with sage roof and heart on gable, upright coral cardboard pillar with little white minus, honey-colored slim wooden plank tipping clockwise off the pillar toward the right, and most important a sunny yellow SQUARE toy block with adorable chick face, three tiny orange head feathers, blush, tiny wings and red scarf holding a cream five-pointed star painted on the front, tumbling clockwise off the plank toward a wide low sage green fabric tray at bottom right, with ivory stitches and exactly the same cream five-pointed star centered on front. Leave a visible air gap between the falling chick cube and tray. Two tiny curved pencil motion strokes behind chick. Warm, delicate brown colored pencil outlines and subtle watercolor modeling, short soft contact shadows, fine tactile details of paper edges, the chick face and seams. Large clean silhouettes, generous blank paper margins. No cat, no pawprints, no UI, no words, no letters, no frame, no landscape, no extra objects.
