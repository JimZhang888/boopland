# 雨滴旅行 · 开发与验收

2026-12-15，Codex 第 07 款独立自测。基于 1365947adb2efb960b67569267bc275d72a10132，游戏为未提交新增文件。[文件 SHA-256](../../../.qa/raindrop-trip/build.txt) · [入口](index.html) · [清单对象](catalog-entry.json) · [封面](cover-play.webp)。按 v2.2 留存九维观察，主会话负责正式登记、评分和海报。全程无音乐和音效。

## 玩法与存档

在窗上任意位置单指滑动或用鼠标拖动，四个方向决定这一步的重力。拖住能看方向和停靠点，拉回起点取消。方向键也能玩，Backspace 撤回，Esc 暂停。没有时限，18 关都可以直接选。第一关向右滑到叶片，再向下浇花。

- 蓝雨滴一起滑行。透明小露珠留在原处，碰上就加 1。两颗蓝雨滴落到同一格会合并并停止。木块和开花的盆挡路，叶片只黏到这次滑动结束，红海绵吸走整滴。
- 水量至少为 2 时经过双箭头，平分到箭头两端并停住。余下的 1 归左侧或上侧。水量为 1 可穿过。一盆可以分次浇，但会喝下整滴，超过所需的水也会消耗。蓝色数字是携带量，花盆数字是还缺的量。每关总水量恰好够用。
- 所有盆浇满过关。步数不超过最短路线得三星，多一两步得两星，其他通关得一星。无效滑动不计步。撤回恢复整步，提示给出当前局面最短解的第一步，两者都不罚分。自动识别走不通、过量、缺水、被吸收，给出原因和恢复入口。
- 本地键 `boopland:raindrop-trip:1` 保存关卡、各关最佳步数和有效方向串。刷新时重放并暂停，不复原触点和动画帧。直接触发结算的最后一步在动画结束前保留上一步存档，结算后保留成绩并清空本局路径。恢复时最长接受 9999 步。切关会替换本局，跨标签页同时游玩不合并成绩。禁用存储时弹层提示仅本页有效。

## 复跑

Windows NT 10.0.26300，Intel i7-13700KF，Chrome 158.0.8127.108 无头，Node 24.15.0，Playwright Core 1.66.0。游戏直接打开即可。测试依赖本机 Chrome 和既有的 `../p4art/node_modules`。原始证据保存在 [D:/boopland/.qa/raindrop-trip](../../../.qa/raindrop-trip/)，服务器只监听回环地址。

```powershell
Set-Location D:/boopland/.qa/raindrop-trip
node rules.cjs --hints
node gesture.cjs
node play.cjs mouse
node play.cjs touch
node retry.cjs
node scores.cjs
node matrix.cjs
node robust.cjs
node edge.cjs
node soak.cjs
node lobby.cjs
```

### 实际浏览器输入

[通用脚本](../../../.qa/raindrop-trip/base.cjs) · [固定手势](../../../.qa/raindrop-trip/gesture.cjs) · [手势记录](../../../.qa/raindrop-trip/gesture.log)。HTTP 390×844，在 (94,295) 向右滑到 (202,294)，再从 (298,294) 滑到 (298,476)，只按可见坐标操作。见[开局](../../../.qa/raindrop-trip/first.png)、[合流](../../../.qa/raindrop-trip/glide.png)、[黏附](../../../.qa/raindrop-trip/cling.png)、[落下](../../../.qa/raindrop-trip/fall.png)、[结算](../../../.qa/raindrop-trip/first-win.png)。开发者知道规则，未做陌生玩家盲测。

[通关脚本](../../../.qa/raindrop-trip/play.cjs) 用引擎离线求出每关的输入顺序，浏览器中从第一关开始连续点下一关。读取步数和存档同步，未改游戏状态、时钟或结算。两次各走 146 步，均取得 54/54，刷新校验各关纪录。鼠标使用 file 直开、1280×720，模拟单指使用 HTTP 子目录、390×844、DPR 2、CDP 触摸事件。原始记录含[鼠标日志](../../../.qa/raindrop-trip/mouse.log)、[鼠标逐步数据](../../../.qa/raindrop-trip/mouse.json)、[触摸日志](../../../.qa/raindrop-trip/touch.log)、[触摸逐步数据](../../../.qa/raindrop-trip/touch.json)、[末关](../../../.qa/raindrop-trip/touch18.png)、[末关结算](../../../.qa/raindrop-trip/touch18win.png)与[星级总览](../../../.qa/raindrop-trip/touch-stars.png)。

下表 U/R/D/L 表示上、右、下、左。每关三星上限为路线长度。末列在两种指针下分别触发失败、撤回再犯同一个错、点重试并核对本关复位。

| 关 | 水量 | 盆 | 三星上限 | 实测三星路线 | 失败路线 |
| --- | ---: | ---: | ---: | --- | --- |
| 1 | 4 | 1 | 2 | RD | DR |
| 2 | 2 | 1 | 3 | URU | RUU |
| 3 | 3 | 1 | 5 | URDDL | DL |
| 4 | 4 | 1 | 5 | RDRUD | U |
| 5 | 5 | 1 | 7 | RDLURLU | U |
| 6 | 4 | 1 | 6 | ULDRUU | URU |
| 7 | 4 | 2 | 2 | DD | R |
| 8 | 3 | 2 | 4 | URUL | UU |
| 9 | 2 | 2 | 5 | RURDL | U |
| 10 | 4 | 2 | 9 | LURDDULUR | U |
| 11 | 5 | 2 | 11 | DURDRULRULD | UU |
| 12 | 4 | 2 | 11 | URDDRRLDRUU | R |
| 13 | 4 | 2 | 8 | UDRURDUL | LU |
| 14 | 4 | 3 | 4 | UULD | R |
| 15 | 4 | 3 | 11 | RUUDURDULLU | U |
| 16 | 6 | 3 | 19 | URLULDRDLURRURULRDD | R |
| 17 | 6 | 3 | 17 | URDLDRURDRDLDUULU | R |
| 18 | 6 | 4 | 17 | UUDRRUULDRDLLUURR | R |

- [失败与重试脚本](../../../.qa/raindrop-trip/retry.cjs) · [36 组记录](../../../.qa/raindrop-trip/retry.log)。320×568 模拟单指与 1024×768 鼠标，开启减少动态效果。[缺水](../../../.qa/raindrop-trip/tap-fail1.png)、[无解](../../../.qa/raindrop-trip/tap-fail4.png)、[吸水](../../../.qa/raindrop-trip/tap-fail5.png)、[过量](../../../.qa/raindrop-trip/tap-fail8.png)均有覆盖。首关从 5 步到 3 步到 2 步再到 5 步，星数 1、2、3、1，最佳仍为 2 步。
- [分档脚本](../../../.qa/raindrop-trip/scores.cjs) · [法语横屏键盘记录](../../../.qa/raindrop-trip/scores.log)。568×320 开启减少动态效果，逐关一星后重试、两星后下一关，断言本次星标数和最佳步数，最后[36/54](../../../.qa/raindrop-trip/scores.png)。结合鼠标与模拟单指的三星，18 关均覆盖三档。
- [恢复脚本](../../../.qa/raindrop-trip/robust.cjs) · [日志](../../../.qa/raindrop-trip/robust.log)。鼠标及模拟单指验证预览、原路拉回、[暂停](../../../.qa/raindrop-trip/mobile-pause.png)、刷新继续、取消重开、确认重开。手机模拟取消第二触点、按住时 320×568 转 568×320，均未多走一步。第 7 关分开后旋屏、刷新，[恢复两滴各 2](../../../.qa/raindrop-trip/mobile-after.png)，再滑一次通关。第 8 关在同源另页依次切换八语言，标题、提示同步且保留路径。两种协议均实测退出大厅、后退恢复。日志中其他游戏封面 ERR_ABORTED 来自返回后立即后退。
- [边界脚本](../../../.qa/raindrop-trip/edge.cjs) · [记录](../../../.qa/raindrop-trip/edge.log)。小幅移动不计步，窗边按下拖出窗外仍有效，撞边提示无效且不扣步。连续方向键排队成功，Esc 打开暂停并可关闭，Backspace 撤回，32 次连续重开复位。
- [末关长局脚本](../../../.qa/raindrop-trip/soak.cjs) · [记录](../../../.qa/raindrop-trip/soak.log)。HTTP 768×1024、DPR 2，在三颗雨滴同场时插入 115 对左右方向键折返，247 步、165.035 秒，[正常一星结算](../../../.qa/raindrop-trip/soak-win.png)。23752 个 requestAnimationFrame 间隔，中位 6.9 ms，P95 7.1 ms，最大 62.4 ms。以上为浏览器回调间隔，不能当作手机帧率或玩家速度。
- 两次全通流程含截图。鼠标 87.929 秒，12534 个回调间隔，中位 6.9 ms，P95 7 ms，最大 319.3 ms。单指模拟 88.947 秒，12662 个间隔，中位 6.9 ms，P95 7 ms，最大 368.1 ms。各有两次超过 100 ms，未单独定位原因。

### 引擎与故障测试

- [引擎测试](../../../.qa/raindrop-trip/rules.cjs) · [逐关统计](../../../.qa/raindrop-trip/rules.json) · [日志](../../../.qa/raindrop-trip/rules.log)。对每个初始局面遍历四向转移，合并同位置、同水量、同剩余露珠和需求的重复状态。包括陷入死局后仍按物理规则延伸的局面，共 10851 个非终局状态、35317 条有效转移。反向遍历求出到成功的距离，与游戏实时正向搜索逐一比对。958 个无解状态返回空路线，其余提示路线长度一致且能抵达成功。并未声称解唯一。
- 对每步和动画子步、三档路线共做 134589 次状态校验，核对水量、整数、边界、障碍、露珠位置与同格合并，动画开关结果相同。守恒式为 **蓝雨滴水量 + 剩余露珠数 + 有效浇水量 + 海绵吸水量 + 超额水量 = 初始总水量**。另查每个分水器两端都是空格，八语各 49 个键非空、占位符一致，清单译名与界面匹配。
- [布局脚本](../../../.qa/raindrop-trip/matrix.cjs) · [逐项文案与尺寸](../../../.qa/raindrop-trip/matrix.json) · [汇总](../../../.qa/raindrop-trip/matrix.log)。320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080，分别覆盖 zh-CN、en、ja、ko、fr、de、es、pt-BR。DOM 点击、浏览器键盘输入与公共语言 API 切换，开启减少动态效果。开局、帮助、选关、游玩、提示、暂停、重开、胜利、末关与四类失败共 936 组，检查页面溢出、控件重叠、触区、返回链接与标签，异常 0 组。两种短横屏全部语言及 320 宽法德语的帮助需内部滚动，共 18 组。实测法语单指滚至 182/182，[上段](../../../.qa/raindrop-trip/ui-568-fr-help.png) · [底部](../../../.qa/raindrop-trip/help-end.png) · [小屏末关](../../../.qa/raindrop-trip/ui-320-de-last.png)。
- **注入范围**。恢复脚本合成 hidden 事件，注入 9 份坏档含 JSON 破损、越界值、非法方向串、已结算或无解路径，均回到可玩状态。另注入存储访问抛错，显示[提示](../../../.qa/raindrop-trip/blocked.png)且仍可三星通关。未注入成功局面或调快游戏时钟。
- [加载与大厅脚本](../../../.qa/raindrop-trip/lobby.cjs) · [记录](../../../.qa/raindrop-trip/lobby.log)。只修改测试 HTTP 响应中的清单副本，将本作放到《猫咪推箱子》旁。进入后、入口等待中、art.js 等待中都可返回，三次往返大厅仅请求一次。延迟 game.js 时[进度 70%](../../../.qa/raindrop-trip/slow.png)，模拟图集加载中断后[重试](../../../.qa/raindrop-trip/failure.png)成功并带 de 返回。两次取消和一次资源失败为故意制造。公共加载器统计 6 个外部脚本和图集等待，analytics.js 只引入一次。

## 九维观察、修复与边界

1. **D1 玩法**。第 8 关沿 UU 会过量，URUL 能把奇数水量送对。第 18 关要同时照看多盆。前三关允许试方向，熟练后很短。
2. **D2 操作**。拖动预览让大部分方向选择能在松手前判断。修复 Esc 打开后被同一次默认动作关闭，边界脚本已复验。运动中只缓存最后一个后续方向，连发多次不会全部排队。
3. **D3 引导**。首关箭头、叶片黏附和缺水提示配合图文帮助。长规则需要主动打开帮助。第 7 关开始引入分水器，奇数分配到第 8 关才重点提示。
4. **D4 难度**。把首两关改成可折返，消除尚有蓝滴却无法过关的局面。将第 12 关露珠和第 17 关叶片移出分水器出口后复验。第 14 关短路线引入三盆，之后最短解升至 11、19 步，有明显难度跳升。真人门槛未标定。
5. **D5 完成度**。18 关均实测三星、一星、两星、失败与重试。可自由切关、刷新续玩。只保留一个进行中局面，不留每关独立进度。
6. **D6 持续体验**。单滴收集、多滴同步、反复分裂和奇数分配形成不同问题。满星可追求少用提示，但没有记录提示次数，固定关卡熟悉后新鲜感会降低。
7. **D7 画面**。水珠折光、表情、窄颈和水痕随移动变化。修复结算图继承绝对定位偏左，以及分裂开始时的双脸重叠。[拉伸](../../../.qa/raindrop-trip/fork-b.png) · [分离](../../../.qa/raindrop-trip/fork-c.png) · [停稳](../../../.qa/raindrop-trip/touch-split.png)。短横屏的小数字比竖屏更吃视力。
8. **D9 运行**。长局、快速重开和故障降级均有记录。暂停测试改用 CSS 像素截图解码比较，避开 file 画布导出限制和整文件哈希差异。回调长间隔见上。末次改动仅涉及分裂绘制，已重跑固定手势、鼠标和单指全通。布局、重试、故障和长局数据沿用对应功能最近测试。
9. **D10 适配**。控件有译名，键盘可玩，窄屏下帮助可单独滚动。中文和英语重点核对含义，其他六语检查键、动态替换、占位符和布局，未做母语审校。画布提供操作与统计标签，未验证全程读屏解题。

D8 按要求排除。重力按照 7×8 格离散滑移，水量以整数计，动画模拟形变。未验证实体手机、Safari、Firefox、低端机、真实安全区、极端字号、系统回收、线上统计、长期玩家留存。清单正式合并、搜索、分页、字体子集、发布及无网址海报由主会话统一处理。

## 美术来源

内置 imagegen 生成[图集](objects.webp)和[独立插画](cover-play.webp)。水珠、动作、木框、玻璃、分水器与路线由 [art.js](art.js) 绘制。玻璃上的水珠带着露珠从叶片滑向花盆。封面为该动作的近景，合并表现落水与开花两个时刻，实机按四个正方向滑动。参照定稿铅笔轮廓、水彩和浅暖纸底，保留原稿 [objects.png](../../../.qa/raindrop-trip/objects.png) 与 [cover.png](../../../.qa/raindrop-trip/cover.png)。[导出脚本](../../../.qa/raindrop-trip/export.cjs) 将主体原图等比缩至 600 像素宽，延展空白纸边至 640×427，WebP 质量 93。下缘 12 行 RGB 中位数为 #fcf0db。核对[桌面 308×187](../../../.qa/raindrop-trip/lobby1440.png)、[手机 174×138](../../../.qa/raindrop-trip/lobby390.png)、[小屏 139×104](../../../.qa/raindrop-trip/lobby320.png)，叶片、主角和花盆均完整。

<details><summary>内置生成工具最终提示。封面输入顺序为本作 moving.png、win.png、猫咪推箱子和夜市捞金鱼定稿缩略图。</summary>

```text
Use case: illustration-story. Create a transparent game sprite sheet on a TRANSPARENT canvas, landscape 3:2, 3 columns by 2 rows. Exactly SIX distinct, isolated items, each centered in its own invisible square cell with generous clear alpha margins. A tender Japanese children's book illustrated with fine warm sepia colored pencil outlines, thin softly grainy watercolor washes, subtle white ink highlights, delicately shaded, lovingly crafted natural materials, iconic clear silhouettes at tiny size. Front view with slight elevation looking down.
TOP ROW left: a very cute chubby round warm terracotta plant pot with a little smiling face, dark bead eyes, tiny blush cheeks, rich brown soil, two small green leaves and a tightly closed droopy golden yellow bud. Middle: the exact same smiling terracotta pot with the bud now a wide-open sunny yellow daisy flower with warm orange center and two green leaves. Right: the same pot, eyes closed happily and rosy cheeks, a lovely open coral pink daisy flower with golden center and two little green leaves.
BOTTOM ROW left: a single broad fresh jade GREEN rounded heart-shaped hydrophobic nasturtium leaf seen from above, fine pale radial veins, short curved stem, fills its square diagonally. Middle: a chunky square coral-red porous kitchen sponge with rounded corners, dimpled surface with deep red shaded pores, slightly visible right side and bottom. Right: a solid square beveled block of light honey-colored natural wood, with beautiful warm pencil wood grain and one little brass flat head screw on its center. 
Equal visual size. No backgrounds or cast shadows, no ground, no text, no grids, no bonus items, no water, no scenery, no sticker borders.

Use case: illustration-story. Draw an exquisite standalone horizontal 3:2 picture-book cover illustration on very pale warm buttercream paper #fcf2df. No typography or border. The first two images are actual game screenshots, reference ONLY for character and object designs. The last two images are reference ONLY for the delicate warm colored pencil texture, soft watercolor and paper tone; do NOT include any cats, fish, boxes, net or UI.
Depict one unmistakable joyful close-up action. On the center-left a single large, plump, clear sky-blue rain droplet character with a rounded body, two glossy dark little oval eyes, tiny happy curved smile and rosy cheeks, no limbs, caught sliding DOWN towards the soil of a charming small round terracotta flowerpot immediately below and to its right. The raindrop's trailing tip stretches upward and back to the upper left, with a very short pale turquoise streak on glass and a tiny vivid round clear dew pearl merging into one side of the big drop. Draw beautiful translucent watery rim refractions, white glints and aqua caustics. A single little rounded fresh green nasturtium leaf with radiating veins just behind its wet trail at upper left, with one or two tiny shiny beads. On the lower right, the cute squat terracotta plant pot has a subtle tiny smiling face and blush, dark earth, two little green leaves and ONE lively golden yellow daisy with orange center just blooming, growing up at right, flower facing towards the arriving raindrop. Keep air between the droplet and the plant so the droplet can land on the exposed soil. Raindrop about as wide as the pot, most prominent focus. Hand-painted watercolor with extremely fine warm sepia colored pencil contour lines and delicate hatching, soft short contact shadows. Meticulously detailed yet bold and readable at thumbnail size. Balanced compact composition within center 68 percent width and center 72 percent height, leave ample uninterrupted unpainted light ivory paper on all four sides. No scenery, no table, no background objects, no extra characters, no text, no UI, no numbers, no arrows, no watermark.
```

</details>
