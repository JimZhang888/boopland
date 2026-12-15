# 透视小镇 · 开发验收

2026-12-15 · Codex 第 07 个开发会话。基线 `614136e`，本目录未提交。SHA-256 前 12 位为关卡 `9B10645E4150`、规则 `1CF52F898BC6`、交互 `2316A6DCB0CF`、绘制 `2D82FDAA8456`。参考项目 v2.2 九维规则。清单、评分及正式大厅接入由主会话处理。

## 操作与机制

直接打开 [index.html](index.html) 即可玩。第一关点小鼠右上方绿框屋顶，向右滑动一次，再点相接的屋顶和红顶小屋。转向本身不会移动小鼠。绿框和绿色短缝表示此刻可以走的一步，细棕缝表示别处已接通。墙体可能挡住路面时优先显露屋顶。拖动时连续旋转，横移至少 28 CSS 像素且水平位移占优才吸附到下个直角，短拖可取消。弯箭头也可旋转。

- 第 3 关起出现小太阳，全部收齐才开门。第 7 关起站到蓝台再点可升降。第 10 关起站在红杆旁再点可让木桥转 90°，只可沿木桥两端走。第 13 关起裂纹屋顶离开即碎。判定已无路到家时可直接撤销或重试。不可逆的先后顺序有时在刚踏上裂纹屋顶时就已确定。
- 灯泡按当前局面给一步最短路提示，重复点可关闭。撤销包含转向、升降、转桥、太阳、碎裂状态。每次动作算一步，分母为最短目标，超出后仍可继续。无计时。点关号回玩已解锁关卡，金色表示达到最短。换关会替换未完成路线。
- 方向键左右旋转，Tab 聚焦可操作屋顶后用回车或空格，H 提示，Z 撤销，Esc 暂停或关闭说明。页面隐藏会暂停。无音乐及音频请求。
- 存储键为 `boopland:parallax-village:1`。每步保存，在重载时验证并回放连续通关路线和本关序列。非法后缀丢弃。单关超过 4096 步时，压缩一段回到同一局面的循环，极长局计步和可撤销历史会相应缩短。拒绝存储时可在当前页继续，暂停页有说明。

## 可复现方法

Windows 10.0.26300，Node 24.15.0，Chrome 158.0.8127.108 无头模式，Playwright Core。开发者了解规则，实机观感通过浏览器截图检查。测试用鼠标事件、键盘事件和模拟触摸，未做真人盲测。浏览器流程按 [独立求解器](../../../.qa/parallax-village/graph.cjs) 的计划点击，读取 DOM 屋顶中心定位，逐步核对存档。下列证据在本机 [测试目录](../../../.qa/parallax-village/) 中，不随静态站点部署。

```powershell
Set-Location D:/boopland/.qa/parallax-village
node proof.cjs
node all.cjs
node all.cjs touch
node stress.cjs
node return.cjs
node variants.cjs
node matrix.cjs
node recovery.cjs
node lobby.cjs
```

脚本使用 [common.cjs](../../../.qa/parallax-village/common.cjs) 和相邻的 `../p4art/node_modules/playwright-core`，封面取样使用同目录 sharp。HTTP 脚本由 [server.cjs](../../../.qa/parallax-village/server.cjs) 临时监听回环随机端口，仅把大厅测试条目插入内存中的清单响应，便于和《猫咪推箱子》并排观察。没有改变公共文件。

| 验证范围 | 结果与证据 |
| --- | --- |
| 独立模型与引擎比对 | [proof.cjs](../../../.qa/parallax-village/proof.cjs) 把每次直角转向后的两个平面坐标分别减去高度，再检查曼哈顿距离和木桥轴向。对照 [rules.js](rules.js) 的屏幕半对角线算法，逐状态比对合法动作、后继、最短长度、提示第一步和无解检测。18 关共 2045 个模型状态、6426 条转移，含 268 个无解状态，模型继续展开了游戏已会提示失败的局面。[全部路线和死路样本](../../../.qa/parallax-village/proof.log) |
| 正常通关 · 鼠标 | [all.cjs](../../../.qa/parallax-village/all.cjs) 在 HTTP 子目录 1280×720 中文默认动画，从空档顺序解锁并完成 18 关，211 步。首关先点终点无效，再用横拖接通。连续 92.551 秒，浏览器 13194 个 rAF 间隔，中位 6.9 ms、P95 7.1 ms、超过 100 ms 共 3 次。含截图、等待和弹窗，仅反映此次桌面回调调度。[日志](../../../.qa/parallax-village/mouse.log) · [首屏](../../../.qa/parallax-village/mouse-level1.png) · [转动中](../../../.qa/parallax-village/drag.png) · [第 10 关](../../../.qa/parallax-village/mouse-level10.png) · [第 18 关](../../../.qa/parallax-village/mouse-level18.png) · [结局](../../../.qa/parallax-village/mouse-win18.png) |
| 正常通关 · 触摸模拟 | 同一脚本以 file 直开，英文、减少动态效果，空档逐关完成全部 211 步。分别循环 320×568、568×320、390×844、768×1024、1024×768、844×390。第 1 关用 CDP 触摸滑动，其余通过触摸点按。15.286 秒。上述两条完整流程均未注入存档或调用游戏函数移动。[日志](../../../.qa/parallax-village/touch.log) · [小屏](../../../.qa/parallax-village/touch-level1.png) · [升降](../../../.qa/parallax-village/touch-l7a2.png) · [转桥](../../../.qa/parallax-village/touch-l10a3.png) · [裂纹](../../../.qa/parallax-village/touch-level13.png) · [全关记录](../../../.qa/parallax-village/touch-map.png) |
| 失败、重试、恢复、长局 | [stress.cjs](../../../.qa/parallax-village/stress.cjs) 空档起步。多指取消、短拖和 32 次转向后直点终点均未通关。第 13 关左转两次后先走裂纹屋顶，触发无解两次，分别撤销和重试。取太阳后暂停、刷新、撤销、转屏、继续通关。第 14 关再验证错误顺序。通关后末关连续重开 25 次，4 轮失败、撤销与通关。额外用键盘、转动中暂停、CDP 冻结及激活、开关后刷新和平板尺寸完成末关。21.182 秒。[日志](../../../.qa/parallax-village/stress.log) · [失败](../../../.qa/parallax-village/blocked13.png) · [恢复](../../../.qa/parallax-village/restore13.png) · [末关机关](../../../.qa/parallax-village/resume18.png) |
| 分支与提示 | [variants.cjs](../../../.qa/parallax-village/variants.cjs) 独立分析得出，先任选角度后全程保持该角度，仅 1、7、13 关有解。任何角度都没有起点直通终点的边。第 8、9 关注入已解锁记录后，用模拟触摸分别以 10、14 步完成不动升降台的路线，原最佳 9、14 步保留。第 7、15、17、18 关无法省略升降。第 10、11、12、16、17、18 关均需操纵红杆。[日志](../../../.qa/parallax-village/variants.log) · [升降提示](../../../.qa/parallax-village/lift-hint.png) · [转桥提示](../../../.qa/parallax-village/lever-hint.png) · [另一条最短路](../../../.qa/parallax-village/alt9.png) |
| 语言与布局 | [matrix.cjs](../../../.qa/parallax-village/matrix.cjs) 注入后段存档，八语言各 39 键。九种视口包括前述六种及 360×640、1280×720、1920×1080。逐页切换语言，核对标题、动态内容、按钮名称、进度和返回参数。提示中、帮助、选关、暂停、失败、最终结算共 432 组，未观察到裁切和内部滚动。[日志](../../../.qa/parallax-village/matrix.log) · [逐项数据](../../../.qa/parallax-village/layouts.json) · [短横屏帮助](../../../.qa/parallax-village/matrix-help568de.png) · [小屏法语](../../../.qa/parallax-village/matrix-help320fr.png) · [结局](../../../.qa/parallax-village/matrix-end568de.png) |
| 容错注入 | [recovery.cjs](../../../.qa/parallax-village/recovery.cjs) 验证 9 组坏档或边界记录，包括截断 JSON、越界关号、伪通关记录、非法动作、终点后多余动作和 5000 次转向。禁用 localStorage 后仍可通关。注入 hidden 及 visibilitychange 验证暂停与继续，单独的 CDP 冻结测试未看到暂停弹层，二者分开记录。[日志](../../../.qa/parallax-village/recovery.log) · [存储拒绝](../../../.qa/parallax-village/denied.png) |
| 大厅与加载器 | [lobby.cjs](../../../.qa/parallax-village/lobby.cjs) 先后阻塞入口和游戏主脚本，均能取消；进入后返回原大厅，列表只请求 1 次。独立页慢加载到 70%，人为中断图集请求后点重试恢复，返回保留德语。日语短横屏触摸通关，第二标签同步到葡语保留关号。6 个外部启动脚本，图集解码由 waitFor 等待，统计脚本一次。[日志](../../../.qa/parallax-village/lobby.log) · [慢加载](../../../.qa/parallax-village/slow.png) · [失败重试](../../../.qa/parallax-village/loadfail.png) · [日语结算](../../../.qa/parallax-village/http-ja-win.png) |
| 画面与封面 | 对照 G 版、桌面与手机定稿、《猫咪推箱子》和《小猫抓娃娃》实机。[首关屋顶](../../../.qa/parallax-village/roof.png) 单独绘制为 [640×427 WebP](cover.webp)，底部 13 行 RGB 中位数 253、238、218，对应 [清单](catalog-entry.json) 的 #fdeeda。实测相邻卡片 [308×187](../../../.qa/parallax-village/lobby1440.png)、[174×138](../../../.qa/parallax-village/lobby390.png)、[139×104](../../../.qa/parallax-village/lobby320.png)，小鼠、落脚点、接缝和门均在画内。 |

最短步数按关号依次为 4、8、9、10、11、12、7、9、14、10、12、14、11、13、16、13、17、21。复现时日志里的数字以 0 开始对应 [levels.js](levels.js) 内的屋顶索引，连续点相同机关表示操作它。所有时间均为自动化用时。

## 修复与九维复核

- **D1 核心玩法**　相隔的两段路需要改变观察方向才接通。第 18 关先调转桥能两次经过它，先踏脆砖又返回会[断路](../../../.qa/parallax-village/fall18.png)。第一关刻意只需一次转向，熟手能很快看出答案。
- **D2 操作与反馈**　支持[跟手预览](../../../.qa/parallax-village/touch-turning.png)、松手吸附与撤销。多指取消后 Chrome 一次发送了按下和抬起却没有 click，原本 32 次转向只记 31 次。改用触摸抬起确认并去重，压力复测记录 32 次。另一次从绿框拖出再回到原点误走一步，[复现](../../../.qa/parallax-village/return-before.log) 后添加中途位移判断。[脚本](../../../.qa/parallax-village/return.cjs) 和 [复测](../../../.qa/parallax-village/return.log) 覆盖鼠标、触摸与两种动画设置，均为零步。过渡动画中不缓存下一步，连续快点需等落脚。
- **D3 引导**　[首关提示](../../../.qa/parallax-village/mouse-firstHint.png) 和机关提示只给下一步。已把死路文案从“已经塌落”改成每个裂纹屋顶只能走一次，以覆盖刚踏上即无解的情况。提示没有解释为何另一路会失败。
- **D4 难度与公平**　以[穷举核对](../../../.qa/parallax-village/proof.log)保证可解和最短目标，教学关引入新机关时降低步数。第 14 关很早就可能走入死路，所幸一次撤销即可复原。未用玩家样本评估主观难度。
- **D5 流程**　[结算](../../../.qa/parallax-village/mouse-win18.png)、重开、回玩、续局和坏档恢复形成闭环。跨来源和多设备之间不共享进度。
- **D6 深度**　[两条替代路线](../../../.qa/parallax-village/variants.log)说明升降与改变观察方向有时可以互换。第 9 关两解同为最短。最后两关要求把转桥、采集和升降结合起来。固定布局解完后主要挑战是压缩步数。
- **D7 美术**　[绘制脚本](paint.js) 逐面画墙、拱窗、窗篷、纸边、拼缝与机关，结合四姿态小鼠。已修复局部纸纹相对地址和提示框压脸，最后一次只改提示前沿，单独重跑了机关提示、矩阵和拖回测试。局部剖视优先保证屋顶可见，墙体交叠时不按完整实体做深度遮挡。站立小鼠和终点小屋始终朝屏幕展示。
- **D9 运行**　静态画面不持续请求绘制。HTTP 初测浏览器自动请求根目录 favicon.ico 返回 404，已显式指定项目纸飞机图标。[恢复复测](../../../.qa/parallax-village/recovery.log) 以及 [完整鼠标流程](../../../.qa/parallax-village/mouse.log) 未记录正常运行资源错误。未测低端机的持续负载。
- **D10 设备与语言**　[矩阵](../../../.qa/parallax-village/matrix.log) 复测修正了主按钮白字淡底、短横屏帮助底部溢出、窄屏长译文多出的 6 像素滚动。小屏斜菱形屋顶边角可点范围小于中心，触摸按屋顶中心验证。中文、英语重点核对语义。日、韩、法、德、西、巴葡检查了替换、布局和状态，未做母语审校。
- **边界**　声音按任务排除。未验实体手机、Safari、Firefox、读屏全程通关、极端系统字号、真实系统后台回收和线上统计。尚待主会话正式清单、字体子集、搜索与排名翻页复核。未提交、未发布。

## 美术来源

内置 imagegen 生成 [旅人图集](traveller.webp) 与 [独立封面](cover.webp)，[导出脚本](../../../.qa/parallax-village/art.cjs) 等比例转 WebP。原稿保留在 [mouse.png](../../../.qa/parallax-village/mouse.png) 与 [cover.png](../../../.qa/parallax-village/cover.png)。运行时无远程美术依赖。

<details><summary>图集完整提示</summary>

Use case: illustration-story. Transparent game sprite atlas, square, exact 2x2 grid of 4 separate full body poses of the SAME original tiny mouse traveller. All four centered within their own equal square cell with generous 12% transparent empty margins on all sides. Absolutely no ground or shadow or text or borders. Exquisitely crafted Japanese children's picture book watercolor with warm brown fine colored pencil contours, light washes, short hair strokes, fabric seams, simple expressive shapes clear at 64 px. Character design: adorable round cream white mouse with two big round pink ears, dark bead eyes, tiny cocoa nose, blushed cheeks, small round tail curling behind it, wearing a bright tomato red beret tilted into the space between its ears, a short deep teal blue cape with brass clasp, honey brown leather backpack, tiny chestnut boots. Chubby two-heads-tall proportions. Top left: standing still looking RIGHT three-quarter view. Top right: lively walking stride towards RIGHT side view, one boot forward one boot back, cape fluttering. Bottom left: mid-step, three-quarter rear view walking away toward upper right, backpack visible. Bottom right: joyous leaping and waving with eyes closed facing us, delighted. Keep color palette, costume and character consistent in all four drawings.

</details>

<details><summary>封面完整提示</summary>

输入依次为 [首关实机](../../../.qa/parallax-village/roof.png)、[定稿参考](../cat-sokoban/cover-featured.webp)、[旅人原稿](../../../.qa/parallax-village/mouse.png)。

Use case: illustration-story. Standalone horizontal 3:2 wide children's picture book illustration for a tiny game cover. Draw just the upper right vignette of the first reference, with the little traveller stepping towards home on two joined isometric rooftops. First image is a real gameplay reference ONLY for the character and the two right-side buildings. Second image is ONLY for the soft luminous pale warm ivory (#fcf2df) blank paper, clean negative space, delicate warm brown colored pencil contours and watercolor washes, no cat or box. Third is the character design, use the walking pose TOP RIGHT only.
Composition: ONE charming little cream white mouse with big pink ears, red beret, teal travelling cape with gold clasp, leather backpack and tiny boots, near center-left in an eager walking pose, stepping to the RIGHT, looking at a SINGLE tiny welcoming house on the right. This cottage has a red gable roof, tiny red flag above and an open golden glowing arched doorway facing the mouse. The mouse is big and expressive, as tall as the house. They stand on the pale flat tops of two squat joined papercraft pastel building blocks with one little arched window and flower box each, seen in soft isometric view like reference sheet 1. Left block salmon, right block butter yellow. A short teal seam with 3 cream stitch dots joins the two roofs from the feet to the front door, fine teal border on the right rooftop. Keep the roof blocks LOW so that emphasis is on the mouse and door, standing fully above. Tiny soft contact shadows on the paper. Group everything centered within middle 66 percent of width and 78 percent of height of the page, ample blank creamy paper on all sides, including bottom. Graceful airy clean silhouettes, soft warm colors, fine craftsmanship in pencil texture, fur tufts and fabric. No border, signs, arrows, text, labels, UI, symbols, watermark, scenery or other objects.

</details>
