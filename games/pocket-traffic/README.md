# 口袋停车场 · Pocket Traffic

第 15/30 款新增小游戏，分类「解谜」。入口为 `index.html`，所有代码、数据和验证材料都在本目录。打开入口文件即可离线游玩，也支持普通静态服务器，无需安装、构建、联网或 fetch 本地数据。

## 噗通风格插画

桌面棋盘是有岗亭、道闸和树影的街角停车场。较高的手机竖屏使用单独构图，把挥手的管理员放到棋盘上方。六款车辆各有独立的透明画稿，车顶字母始终朝向玩家。[桌面场景](./art/courtyard.webp) · [竖屏场景](./art/courtyard-portrait.webp) · [车辆画稿](./art/)

大厅封面和游戏手记使用[岗亭近景](./gatehouse.webp)，通关后展示小车驶离的[街角出口](./street-exit.webp)。

街角出口使用内置图像生成工具绘制，生成提示词如下。

> 暖白纸上的街角停车场。粉色复古小车车门标着 X，司机望向出口，在抬起的栏杆下向右驶出。草木绿岗亭与远处停放的灰蓝色小车作陪衬。横幅近景，灰褐铅笔细线、低饱和水彩色块和短阴影，留白从容，缩小后仍能认出小车。除 X 与停车标志 P 外无文字。

棋盘和车辆用内置 image_gen 对照《街角咖啡店》G 版绘制。车辆图稿使用俯视角，分别描绘双色小轿车、掀背车、旅行车、面包车、厢式货车和载着木箱的皮卡。场景提示要求用暖灰褐铅笔线画树荫、围石、岗亭和挥手的人物，留出连续的浅色铺地，供游戏叠加车位线。

<details>
<summary>岗亭近景生成提示词（内置 image_gen）</summary>

Use case: illustration-story. Landscape 3:2 full-bleed cover for a small Chinese puzzle game. Use the provided Corner Coffee reference as a STYLE reference only: warm ivory drawing paper, confidently shaped thin gray-brown pencil outlines, restrained flat colored-pencil and gouache fills, delicate directional hatching, soft daylight, unhurried illustrated comic mood. Single scene, no typography, no logo, no border. Strong foreground silhouette and simple quiet background for legibility at thumbnail size. A close, slightly elevated three-quarter view of a tiny terracotta vintage compact car with ivory roof nosing right through a raised striped parking barrier; the driver looking ahead through the side window. Foreground focus on rounded hood, warm headlights, slim bumper, hand-drawn tire treads. Two muted sage and dusty blue parked cars clearly visible behind, perpendicular to the lead car, cream painted bays, an attendant's small booth, one leafy tree drawn loosely behind. Give the red car and its clear exit most of the frame. Charming small neighborhood lot, minimal clutter.

</details>

## 规则与内容

- 在 6×6 停车场里移动挡路车辆，让粉色、标有 **X** 的目标车从第三行右侧出口完全驶出。
- 车辆只能沿车身长边前后移动，不能转向、穿过其他车或越界；只有 X 可以离开出口。
- **一次连续滑动算一步**，不论距离；驶出出口也算一步。最少步目标包括最后驶出这一步。
- **99 个独立关卡，11 个街区**，最少步数单调递增，从 3 步到 46 步。原 1–30 关的编号、布局、最少步与参考解完整保留；新增 31–99 关按难度排序。首关只有四辆车，后续逐步增加拥堵和绕行。
- 原五组每组六关，新增五组每组十二关，最后一组九关。关卡本在独立滚动区域显示全部 99 关，打开时定位当前关卡，关闭及返回大厅控件固定可达。
- 达到最少步获得 3 星；不超过最少步加 3 步获得 2 星；其他通关获得 1 星，共可收集 **297 星**。提示不限次数，不扣星。
- 全部关卡可自由选择，有明确单关及全关卡结算。没有倒计时、强制等待或步数失败条件；非法操作不计步、不改局面。所有正常移动都能撤销，出口动作也能撤销。
- 单次连续游玩仍以 **15–35 分钟**为设计目标，可随时保存退出。扩充后的 99 关是可分多次完成的内容，不要求在该时长内全部通关；尚未进行真人时长测量。

## 操作与存档

- 鼠标／触摸：沿车身方向拖动后松开；也可先选车，再点空格中的距离数字。
- 屏幕箭头：逐格预览目的地，再按「滑动」确认。X 通路畅通时可按右侧出口箭头一步驶出。
- 键盘：Tab 选择车辆，方向键预览，Enter／空格确认，Escape 取消预览；U 撤销，R 重来，H 请求／执行提示。
- 「提示」先显示下一步及目的地，再按一次执行。提示从**当前局面**运行分批 BFS，不自动播放整关。
- 「路线」展示当前局面到出口的最少剩余步数、最优完赛总步数与可得星级，并指出出口前的挡路车辆；分析不移车、不改成绩。可记下当前分岔点，试走后恢复该局面与完整撤销历史；最佳成绩保留，记号随自动存档恢复，换关清除。禁用存储时记号仅在本次打开期间可用，界面会说明。
- 关卡手记可筛选全部、尚未通关、已通关但未满星，方便有针对性地改善路线。点击当前关卡继续原尝试，不再清空进度。
- 「重来」重置本次尝试，保留最佳成绩；切换关卡开始新的尝试，保留每关成绩。关卡本中也说明了该行为。
- 自动保存当前关卡、完整移动序列（可重建撤销历史）和各关最佳成绩，存储键为 `boopland-pocket-traffic-v1`。只有当前尝试会续玩；已完成成绩跨关保留。
- 读取存档时逐步重放并验证，不信任序列中的非法动作；损坏的尝试安全重置。存储不可用、满额或损坏时仍可游玩，并显示相应提示。
- 沿用 v1 存储键和原关卡 ID。原 30 关未完成的局面、撤销记录及成绩可直接恢复；原全通存档显示 30/99，并可继续进入第 31 关，无需清除存档。
- 2026-12-09 加入可选 `checkpoint` 字段，读取时逐步验证动作、关卡归属及未通关状态；损坏记号单独丢弃，不损坏当前尝试。旧存档缺少该字段时正常续玩。

## 实现与语言

- `engine.js`：无 DOM、无存储副作用的 UMD 纯规则引擎，浏览器与 Node.js 共用；包含路径检查、不可变移动/撤销、胜利、同步及分批 BFS。
- `levels.js`：静态内嵌 99 关、最少步及参考解，不在运行时随机生成关卡。
- `tools/generate-levels.cjs` / `tools/extend-levels.cjs`：当前 99 关的离线生成入口。保留 `tools/legacy-levels.json` 中的原 30 关，扩展种子为 `0x99c7e715`。从可逆状态连通分量的所有可出场局面进行多源 BFS，选择需 23 步以上的候选，再用游戏引擎 BFS 校验。814 次候选尝试得到 69 关，所有 99 关的车辆方向／所在车道／长度组合都不同，排除了单纯改名或同一布局换起点充数。
- `tools/generate-legacy.cjs`：保留原 30 关生成器（种子 `0x50c7e715`）作为历史来源；不要用它覆盖当前关卡。日常测试不需要运行任何生成器。
- `persistence.js`：存档序列化、验证、恢复与存储异常降级。
- `game.js`、`style.css`：原生 DOM 棋盘、指针/键盘输入、弹层、进度和纸张铅笔风格。
- `translations.js`：完整提供 `zh-CN`、`en`、`ja`、`ko`、`fr`、`de`、`es`、`pt-BR` 的静态、动态、标题、无障碍及规则翻译。
- 已引入 `../../i18n.js` 和 `../../analytics.js`。没有独立语言选择器；语言切换事件刷新文字而不重置局面；返回链接携带 `lang`。
- `catalog-entry.json`：交给集成人的大厅建议记录，包含中文基础字段和其余七种语言；未修改公共清单或其他游戏。

## 自动测试

2026-12-09 优化复验：原 117 项规则测试及新增 2 项检查点测试通过，原 12 项浏览器测试通过。新增路线分析、绕路 2 星到最短 3 星、记号恢复与刷新、未满星筛选、快速关闭分析、存储禁用及损坏记号检查通过。复评 **92.0 → 93.3**，详见[优化与复评报告](../../docs/game-rating-reports/puzzle-upgrade-2026-12-09.md)。下列 2026-12-01 记录为扩关历史。

在本目录运行规则测试，只需 Node.js：

```powershell
node --test tests/engine.test.cjs
```

**2026-12-01 扩充后实测：117 项规则测试通过，0 失败**（Node.js v24.15.0）。包含：

- 中途路径阻挡、正反方向扫掠、越界、不可转向、非法及零距离输入。
- 出口条件、边缘停靠不算胜利、胜利后锁定、从出口撤销、重开及存档续玩。
- 99 关逐一使用独立 BFS 证明可解且最少步数准确，并重放参考解及引擎生成解；全部最短解合计 2239 步。
- `tests/oracle.cjs` 使用矩形相交及逐格扫掠作为独立几何实现，不调用引擎的移动或占位函数。
- 种子 `0xcafebabe` 的 7920 个随机可达状态，与独立几何规则对照所有合法操作，并检查随机非法动作、不可变状态和撤销。
- 原 30 关逐一比对历史快照，并恢复旧存档的局面、撤销历史和最佳成绩。检查 99 个关卡 ID、11 组分配、难度非递减以及忽略车名与起点后的布局唯一性。
- 无解测试夹具、求解上限与真正无解的区分、八语言键和占位符完整性、静态资源路径及登记记录。

浏览器测试使用**已存在的** Playwright 与 Chrome，不属于游戏运行依赖，不会安装或修改公共依赖：

```powershell
node --test tests/browser.test.cjs
```

若本机 Playwright 不在模块搜索路径，可先设置 `NODE_PATH`；也可以用 `PLAYWRIGHT_MODULE` 指向已有的 Playwright 模块，用 `CHROMIUM_EXECUTABLE` 指向 Chrome。此环境实测使用的完整命令（在本目录）：

```powershell
$env:NODE_PATH='C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1130-1169-0_26.1130.1169.0_x64__3k8sg7r9htsxt\dependencies\node\node_modules'
node --test tests/engine.test.cjs tests/browser.test.cjs
```

**最终联合测试：129 项通过，0 失败（117 项规则 + 12 项浏览器），用时约 12.3 秒。** 浏览器为独立无界面 Chrome，未使用用户的可见浏览器。通过真实鼠标、键盘与 Chrome 触摸输入事件验证：多格拖动只计一步、点选目的地、提示、出口、第 1／31／99 关完整通关、撤销胜利、重来、换关、刷新、满 99 关／297 星结算、禁用存储及损坏存档恢复。旧版全通存档进入第 31 关、保存新进度后刷新及撤销也通过。

测试中发现并修复了手机拖动时预览行高度变化导致手势取消的问题；固定预览行高度后，触摸拖动与旋转后的按钮操作通过。说明／关卡弹层的标题、关闭与返回区域固定，长内容在内部滚动。

## 视口与验证范围

八种语言分别通过下列 9 个 CSS 视口检查，共 **72 个组合**，核心棋盘、状态、操作和返回入口在屏内，无页面横向或纵向溢出：

| 场景 | 已验证视口 |
| --- | --- |
| 小手机竖屏 | 320×568、360×640 |
| 手机竖屏 | 390×844 |
| 短横屏 | 568×320、844×390 |
| 平板 | 768×1024、1024×768 |
| 桌面 | 1280×720、1920×1080 |

`verification/layout-results.json` 保存全部组合的实际边界数据；`generation-results.json` 保存生成种子及去重统计；`test-results.json` 保存最终测试摘要。同目录 PNG 已刷新为 99 关版本，包含桌面、小竖屏、德语短横屏、葡语竖屏、关卡本首尾、第 99 关与胜利截图，已进行截图视觉检查。

直接 `file://` 和临时回环 HTTP 服务器访问均通过，页面运行无脚本异常，未发起外部网络请求。2026-12-09 已补充大厅评分同步、全部分页排序、搜索/分类及八语言进入游戏和返回验证；未发布到线上。

限制：尚未实测实体手机、Safari、Firefox、真实屏幕阅读器或真人游玩时长。极小于 300px 高的窗口允许受控页面滚动；短横屏车辆较小，可使用 44px 的方向／滑动按钮操作。当前没有已知玩法或存档缺陷。
