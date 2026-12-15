# 画线救小狗 · 交付与验收

2026-12-15（上海时间） · Codex 开发自测 · Windows NT 10.0.26300 · Chrome 158.0.8127.108（无头） · Playwright Core 1.66.0 · Node 24.15.0。基于仓库 1f078f6，游戏目录为未提交新增内容。按 v2.2 提供九维观察，综合分和大厅位置留给主会话统一评估。无音乐，D8 不计。

## 操作与判断

从 [index.html](index.html) 进入，鼠标或单指拖动一笔，抬起即开始。小狗坚持 4 秒即获救。第一关可沿虚线走，后续点灯泡看思路，再点看一种画法。已有纪录时还能看本人最佳线条。右侧切换 1× / 2×。重画按钮可打断模拟，结算后也可直接在纸上起新的一笔。关卡编号打开进度表，问号打开说明，两者都会暂停模拟。弹窗可关闭或直接回大厅。

- 线受重力影响，长端更重。横跨木柱、拱脚落地或画出支腿。通过一枚图钉能绕钉转，两枚会锁住。木梁上的赭色小点标出接触处。
- 碰木梁、危险源、小狗或耗尽墨水时截断。线压到小狗也算失败。红圈标出最后一次碰撞的物体或线上的接触点。蜂群找开口，石头在斜面上滚动并冲击护罩，水滴沿倾斜的线流走。
- 墨条下方为已用量和总量，星标数字为得星上限。超星标仍可过关。选关页记录最省墨的成绩。存储键为 `boopland:puppy-shelter:1`，保存解锁进度、最佳用墨及线条。过关后刷新续至下一关，最后一关停在 24。禁用存储仍能在本页游玩。
- 键盘 Tab 聚焦画布，方向键移动，Shift 微调，空格或 Enter 起落笔，R / Esc 重画。方向键每步 12 单位，微调 3 单位。弹窗内 Esc 关闭。触摸、键盘和鼠标都使用同一模拟。

## 逐关复现

下表的坐标原点是 **canvas 左上角**，向右、向下为正，宽 540、高 500。每点乘以实际画布宽 / 540 和高 / 500，再加画布左上角即可定位。依次直线连点，只在最后松手。也可以直接在游戏内看虚线。表中数值来自两次独立的浏览器连续流程，每关选“下一关”，没有改档、跳关、改时钟或调用游戏内部过关函数。先在第一关故意失败再重画，使用界面提供的 2×。鼠标每段插值 5 步，触摸每段 4 步。浏览器会量化输入坐标，个别测量差 1。

本机证据和脚本均在 [D:/boopland/.qa/puppy-shelter/](../../../.qa/puppy-shelter/)，不随静态游戏加载。可在该目录运行 `node play.cjs`、`node fulltouch.cjs`、`node solve.cjs`。浏览器脚本以本机 D 盘项目为目标，依赖本机已有 Chrome 和临时 QA 目录的 Playwright Core。游戏本身无安装步骤。

- [鼠标日志](../../../.qa/puppy-shelter/finalplay.log) · 1280 × 720，60.927 秒，24/24 通过、24 星，刷新恢复 24。[开始](../../../.qa/puppy-shelter/start.png) · [进行中](../../../.qa/puppy-shelter/during1.png) · [失败](../../../.qa/puppy-shelter/lose.png) · [胜利](../../../.qa/puppy-shelter/win1.png)
- [触摸日志](../../../.qa/puppy-shelter/touch.log) · 320 × 568，64.724 秒，24/24 通过、24 星，刷新恢复 24。开场故意失败用鼠标，全部 24 条通关轨迹用 CDP 触摸事件。[单钉承重](../../../.qa/puppy-shelter/tduring11.png) · [末关](../../../.qa/puppy-shelter/tduring24.png) · [通关](../../../.qa/puppy-shelter/twin24.png) · [选关](../../../.qa/puppy-shelter/tmap.png)
- [独立物理校验](../../../.qa/puppy-shelter/solve.log) · 120 Hz 固定时间步。每关沿参考线采样检查无穿越禁画区，模拟至结算。另做每关 16 组确定性顶点扰动（横向最多 5，纵向最多 4 单位），384 次模拟均获救。扰动用例直接进物理层，不代表真实手绘的成功率或得星率。把线改成 (20,22) 到 (52,22)，24 关都失败。


| 关 | 玩法 | 鼠标 / 触摸 | 星标 | 路线（x,y） |
|---:|---|---:|---:|---|
| 1 | 弧顶 | 397 / 397 | 415 | 169,387 → 174,324 → 190,281 → 226,255 → 275,247 → 323,260 → 355,289 → 369,332 → 372,387 |
| 2 | 挡门 | 207 / 207 | 232 | 248,375 → 289,375 → 277,310 → 262,234 → 260,212 |
| 3 | 双蜂巢 | 340 / 340 | 360 | 190,369 → 192,286 → 221,253 → 272,242 → 317,260 → 333,304 → 336,369 |
| 4 | 横梁 | 239 / 239 | 245 | 151,215 → 260,211 → 389,215 |
| 5 | 窄台 | 330 / 330 | 370 | 198,291 → 173,255 → 178,199 → 225,170 → 279,181 → 304,222 → 295,293 |
| 6 | 双犬 | 521 / 521 | 565 | 110,380 → 116,292 → 158,253 → 271,246 → 385,251 → 422,283 → 432,381 |
| 7 | 跨柱 | 223 / 224 | 229 | 158,223 → 381,223 |
| 8 | 滚坡 | 222 / 222 | 232 | 231,253 → 452,243 |
| 9 | 尖顶 | 380 / 380 | 400 | 173,396 → 179,299 → 266,258 → 347,302 → 352,396 |
| 10 | 双钉 | 169 / 169 | 172 | 218,237 → 386,237 |
| 11 | 单钉支撑 | 208 / 208 | 220 | 148,225 → 355,237 |
| 12 | 侧墙 | 361 / 361 | 375 | 151,224 → 353,231 → 347,389 |
| 13 | 顶棚 | 198 / 198 | 208 | 202,216 → 400,216 |
| 14 | 竖挡板 | 160 / 160 | 164 | 250,200 → 255,359 |
| 15 | 双水口 | 371 / 371 | 390 | 189,398 → 187,303 → 267,259 → 346,303 → 350,397 |
| 16 | 侧檐 | 328 / 328 | 342 | 86,209 → 276,250 → 251,381 |
| 17 | 中央排水 | 266 / 266 | 268 | 143,232 → 266,269 → 396,225 |
| 18 | 斜顶 | 286 / 286 | 300 | 152,210 → 362,239 → 331,306 |
| 19 | 封底 | 429 / 429 | 455 | 225,315 → 172,210 → 367,211 → 317,315 |
| 20 | 立脚 | 295 / 295 | 344 | 244,244 → 408,260 → 405,390 |
| 21 | 双犬长檐 | 609 / 609 | 630 | 109,376 → 104,237 → 246,206 → 302,212 → 427,235 → 426,376 |
| 22 | 转角 | 358 / 358 | 366 | 213,386 → 225,206 → 401,229 |
| 23 | 双落石 | 347 / 347 | 362 | 92,218 → 257,209 → 438,217 |
| 24 | 双犬回折 | 859 / 859 | 916 | 104,375 → 98,246 → 208,225 → 223,371 → 309,371 → 331,224 → 438,249 → 435,375 |

## 实测范围与修正

1. [额外流程](../../../.qa/puppy-shelter/extra.log)用宽拱 (127,398) → (145,232) → (269,176) → (395,223) → (415,390) 触及 590 墨上限仍获救，再用 (211,385) → (213,297) → (268,267) → (325,299) → (324,390) 得 308 墨新纪录和星。刷新后选回首关能看到[最佳画法](../../../.qa/puppy-shelter/ghost.png)。键盘从第一关初始光标按空格、上 10 次、右 16 次、下 10 次、空格，432 墨获救。打开帮助 670 毫秒倒计时不变，切到日语继续当局。
2. [边界用例](../../../.qa/puppy-shelter/edges.log)用预置进度抽查 568 × 320 触摸。第 7、14、24 关画无关短线分别触发[滚石](../../../.qa/puppy-shelter/miss7.png)、[水滴](../../../.qa/puppy-shelter/miss14.png)、[蜜蜂](../../../.qa/puppy-shelter/miss24.png)，重试沿示范线均成功。首关悬空横线 (164,220) → (357,220) 会压到小狗。短点按有提示，减少动态效果开启后仍能通关。模拟 document.hidden 并派发 visibilitychange，等待 1100 毫秒，倒计时保持 3.4s，恢复后获救。无头 Chrome 的切页及冻结测试没有观察到真实 visibilitychange，未证实真机后台切换，见 [switch.log](../../../.qa/puppy-shelter/switch.log)。
3. 存储损坏时分别注入非法 JSON 和越界关号、断裂成绩、非数字路径，前者回到首关，后者仅保留有效的首关成绩，恢复第 2 关。禁用存储后可从第 1 关推进至第 2 关。另以预置存档进入末关连续重画 32 次后再通关。390 × 844 无头 Chrome、DPR 1 下该次末关从落笔到结算采集 390 个 requestAnimationFrame 间隔，中位 6.9 ms、P95 为 7 ms，只描述本次调度间隔。未测实体手机帧率或长时内存增长。
4. [八语言矩阵](../../../.qa/puppy-shelter/finalmatrix.log)覆盖 zh-CN、en、ja、ko、fr、de、es、pt-BR，逐语言在 320 × 568、360 × 640、390 × 844、568 × 320、844 × 390、768 × 1024、1024 × 768、1280 × 720、1920 × 1080 检查一屏、按钮、画布和标题，72 个开局组合无布局告警。各语言另开小屏帮助和选关，短横屏压线失败、重画、竖屏起笔后切横屏成功，核对标题、动态文字和返回 URL。中英文人工检查含义，其他语言以开发自校、字段覆盖和布局为主，未做母语审校。未用读屏器做完整无障碍测试。
5. 本机以 file 直接打开游戏并返回大厅。另在本机回环 HTTP 子路径用[临时服务器脚本](../../../.qa/puppy-shelter/lobby.cjs)只在响应中将候选卡片临时放到第 2 格，同排对照，不写公共文件。[联调结果](../../../.qa/puppy-shelter/lobby.log)覆盖搜索、入口请求取消、素材加载时取消、进入后回大厅并保留搜索、后退重入与前进返回、独立入口法语返回、故意中断素材后点[重新加载](../../../.qa/puppy-shelter/loaderr.png)成功。日志 3 条 FAIL 对应上述两次主动取消和一次故障注入。另延迟素材响应 2 秒可正常进入。未验证线上统计、远程发布或主会话实际登记排序。
6. 独立 [640 × 442 WebP 封面](cover-play.webp)按第 1 关拱形挡蜂局面精绘，底部 13 行通道均值取色 #fdf0d7。对照[桌面 308 × 187](../../../.qa/puppy-shelter/lobby1440.png)、[手机 174 × 138](../../../.qa/puppy-shelter/lobby390.png)、[小手机 139 × 104](../../../.qa/puppy-shelter/lobby320.png)，两只蜂、狗、笔尖和拱脚可辨，图文衔接自然。
7. 已修正第二关示范线穿梁、末关平台下方漏蜂、纸纹资源路径、窄屏数字换行导致同一手势多耗墨、法语重画按钮横向溢出。修正后复跑逐关、触摸和语言矩阵。每步修正由观察结果决定，没有通过关号、线形比对或特殊判定使示范线获胜。

## 九维观察和改进顺序

| 维度 | 可复查的表现 | 局限或下一步 |
|---|---|---|
| D1 玩法 | 首关宽拱、窄拱和方顶都能存活。第 11 关单钉绕轴，24 关双犬要考虑底部绕行 | 同种威胁可复用某些封顶思路。可再观察玩家是否会探索短支腿和偏心支撑 |
| D2 手感 | 重画可中断模拟，终局直接起笔；第 7 关双输入仅差 1 墨 | 手指遮挡下的精细落笔尚无真机反馈 |
| D3 引导 | 示范、灯泡思路、接触点和四种失败原因都能在实机看到 | 第 2 关底座长度需自己试，初见理解度没有独立试玩数据 |
| D4 平衡 | 每关正反样本、扰动和得星实测见表，固定时间步可复查 | 首关之外的最优用墨未知，星标并非理论下限。优先复测末关手指容错 |
| D5 流程 | 连续 24 关、结算、选关、重入、记录恢复通过 | 刷新只保留关卡和成绩，丢弃未完成的一笔 |
| D6 持续性 | 防绕行、桥梁、偏心、分流到双犬组合，可回看最省墨线条 | 固定 24 关，通关后的目标集中在优化用墨，没有留存数据 |
| D7 美术 | 开场、受惊、获救三种表情和独立封面沿用同一角色；纸底无风景填充 | 密集碰撞时蜂与水滴可能在画面上重叠 |
| D9 稳定性 | 连续整轮、快速重画、损坏和禁用存档、慢加载与重试见上 | 水流按离散粒子处理，蜂群寻路用粗网格。不同危险物之间不模拟完整耦合，滚石间有碰撞。首次真机复测应关注后台恢复与低端机末关 |
| D10 适配 | 72 种布局、触摸、键盘、动态语言及返回路径通过上述范围 | 未验真实刘海安全区、Safari、Firefox、系统大字体和读屏导航 |

## 美术来源

通过内置 imagegen 生成，角色透明图集等比导出为 [actors.webp](actors.webp)，封面按实机截图及角色参照单独重绘后留足纸边导出。下列为两次最终提示词。木梁、纸上铅笔、图钉、碰撞提示和界面图标由本游戏 Canvas / SVG 绘制。

**图集**

Use case: illustration-story. A single 3 columns by 2 rows sprite atlas, landscape 3:2, transparent background. EXACTLY SIX isolated full cutouts, each centered in its own equally sized square cell with generous clear gaps. No borders, no text, no ground, no drop shadows. Each sprite should fill 78% of cell. Hand painted like an exquisite Japanese children's picture book, warm sepia colored pencil contours of delicate variable weight, gentle translucent watercolor shading, peachy cheeks, fine directional pencil details, clear simple readable silhouettes, soft ochres. Top row: three states of the exact same adorable original caramel and cream baby beagle puppy, puppy sitting with chubby forepaws and a tiny tail, big round head with floppy chestnut ears, off-white central blaze and muzzle, expressive dark button eyes and nose, wearing a distinctive small jade green triangular neckerchief. Slight three-quarter view looking UP to the LEFT. First puppy sits curious and alert gazing upwards. Second same puppy sits ducking, eyes squeezed shut and ears lowered, worried. Third same puppy sits happily, eyes crescent smiles, tongue out in joy and a paw raised. Bottom row: left one large round fluffy golden honeybee flying to the RIGHT in profile with brown stripes, two small antennae, delicate translucent blue wings, cute determined eye and rosy cheek; center a plump squat dome shaped golden straw ribbed beehive with round dark entrance and a tiny green leaf at its crown, no bees; right one round heavy warm gray boulder, faceted with soft lichen spots, almost circular outline. All six with painterly shading and crisp fine pencil outlines to be legible even very small.

**封面**

Use case: illustration-story. Repaint this actual gameplay screenshot (image 1) into a dedicated wide landscape 3:2 thumbnail illustration on very pale warm ivory paper #fcf2df. Remove ALL UI, text, any frames or icons. Image 2 is the character design reference for the puppy and bee only. A close-up of the tiny seated caramel beagle puppy, floppy ears, cream blaze, button nose and olive green neckerchief, gazing up to the left with a curious open mouth, big sparkling brown eyes and rosy cheeks, sheltered under a single hand-drawn thick dark teal colored-pencil line shaped as a simple smooth upside-down U arch with BOTH ends touching the top of a short horizontal light honey wooden plank beneath his paws. The line passes clearly above the head with air between. On the right a single teal colored pencil tilted up-right diagonally, sharpened lead tip precisely touching the foot of the arch at the right endpoint, as if just finishing the line. TWO small but distinct cute fluffy yellow striped bees with pale blue wings coming from the upper left outside the shelter, looking towards puppy and bumping against the arch, tiny amber impact lines. No hive, no scenery, no background objects, no floating hearts, no dotted lines, no letters or text. Clean centered composition, breathing room around each shape. Puppy is dominant and large, 47 percent of image height. All objects and both ends of the arch visible within the middle 76 percent of image width and the middle 72 percent of height, generous paper margins left and right. Like a refined Japanese children's book illustration with delicate warm sepia colored pencil contours, gentle honey watercolor shading, tactile soft paper grain, soft short contact shadows, fine pencil fur strokes. Must be instantly readable at 140px wide. Avoid heavy dark outlines and solid vector fills.
