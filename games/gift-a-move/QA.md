# 第 386 款《这招送你了》验收记录

2026-12-26，正式静态 H5。独立入口为 [index.html](index.html)，集成记录为 [catalog-entry.json](catalog-entry.json)。只交付本游戏目录，未修改公共清单、字体或大厅，未提交、推送或发布。

## 玩法与操作

- 白兔向上，狐狸向下。点亮格立即走棋。踏上对岸、跳到对手所在格，或让下一方没有合法落点，均可获胜。每轮双方各走一次。第 24 手若分出胜负，优先判胜。否则满 12 轮或同一局面第三次出现即和棋。重复比较棋子位置、牌权、浮桥状况与行动方。
- 全部牌公开且每种只有一张。每次出牌都传给对方，方向随之变化。前进、斜进、跳跃、横移、飞跃、侧翼共六招。跳跃前进两格，飞跃前二侧一，侧翼前一侧二。只检查落点，可以越水或越过对手。离开浮桥即沉。
- 点己方牌聚焦对应落点，点对方牌看虚线攻击范围，再点取消。长按亮格 300 毫秒可试走，预览传牌、断桥与全部反击，松开即还原。金色牌是上一手收到的招。提示给出落点与最优应对下的取胜步数、守和或撤回建议。
- 左上方地图按钮切换模式。36 道独立残局从 4×4 逐步进入 5×5 和 6×6，前 9 题练基本攻守，10–18 题侧重浮桥，19–27 题加入长斜跳，最后 9 题综合运用。最长强制胜线为双方合计 19 手。无提示、无撤回获胜可得星。每日题按本地日历在 180 题间轮换。
- 同屏双人使用 60 个最优对弈可守和的开局。自由人机从这 60 个与每日题中的 90 个可胜局里抽取，换局避免马上重复。新手抓眼前胜机，老手会防下一手绝杀，高手求解到终局。残局、每日题使用高手策略，同等好棋可有不同应手。
- 撤回在人机中退回白兔上次决策前，在双人中回退一手。Z 撤回，Esc 暂停或返回，复盘可用左右键。胜负后可查看原牌、刚收到的牌或较早得到的关键牌。复盘标出实际路径、失误前可保胜或保平的替代落点，并可从失误前重走。关闭结算可在原位再次打开。
- 保存当前一局、通关与星标、每日完成日、难度、音效。主动开另一局会替换当前棋谱。普通入口刷新可续玩，信息流入口用公共加载器随机进入残局，隔离保存。音效是交互后触发的短促合成音，顶部可关闭。

## 依据与验证环境

按编号在本地 Chrome 打开《Boopland-第382至396款精选试玩.html#386》推荐版，阅读说明并走完第一局与进阶局，页面没有另列挑战局。首局直走被狐狸跳吃，改走斜进得到跳跃后抵岸。进阶局试过直进、横移和斜进陷阱。正式版第 1 与第 6 题保留这两个开局，横移循环另加三次重复和棋。

浏览器为 Windows 独立无头 Chrome 159.0.8154.113，Playwright Core 1.66.0。验证了 file 直开与临时随机端口的回环静态服务。鼠标、触控和长按使用浏览器输入，尺寸巡检使用 DOM 驱动，规则与难度统计为 Node 模拟。临时脚本、截图与原始封面合成稿保留在仓库外的 D:/boopland/.qa/prod396/gift-a-move/，无需放到线上。

## 第一轮 · 博弈规则、选题与防套路

- 在可达局面图上做逆向求解。终局按吃子、抵岸、封锁判胜，强制胜取最短、强制负尽量延迟，无法强制结束的环判和。已出现两次的再访视为和棋出口。剩余手数不足以强制取胜时降为和棋。
- 独立的 prove.cjs 重写位移、边界、手牌、浮桥与逐层限深极小极大搜索，核对 276 个不同开局的最优主线及沿线 6,253 个候选着法，记录 897,497 个限深状态。修复和棋值的负零表示。另测三次重复、24 手上限及末手吃子优先。遇到横移可循环的盘面，用实际历史另测重复终止。
- 初筛时一种长斜跳从未成为唯一制胜首手，替换题目并复验。36 道残局和 180 道每日题均有唯一能保胜的首手。36 道残局沿白兔取一个最优着法、狐狸穷举所有合法应手，共展开 3,042 手、953 条终局分支，全部白兔胜。
- 固定种子下，总选列表第一格、总往最前走、优先回赠上一张牌三个脚本各跑完 36 题，只解出 4、4、3 题。以相同老手策略执白兔，在 150 个开局上各测 3 次，得到下表。数字用于比较策略差异，不代表真人胜率。

| 狐狸 | 白兔胜 | 和棋 | 狐狸胜 |
| --- | ---: | ---: | ---: |
| 新手 | 321 | 12 | 117 |
| 老手 | 219 | 27 | 204 |
| 高手 | 61 | 67 | 322 |

## 第二轮 · 实玩、反馈和视觉调整

- 分别从首局输棋与赢棋进入复盘，实际走过逐手回看、退回失误点、撤回、重开、下一题、选关和提示。原先复盘提到坐标却无格标，现以坐标和金色路径指出替代落点。处理了旗子盖到棋子、纸纹过重、结算关闭后缺少入口、偶数手结束时轮数多算一轮等问题。
- 以触控模拟逐题点提示再点标出的落点，正常等待 AI 响应，开启减少动态效果。36 题共落白兔 168 次，首轮 23 次抵岸、8 次吃子、5 次封锁，完成标记 36/36。不同等值应对可能改变终局类型。
- 在 568×320 发现结算的下一关按钮只露出一部分。把短横屏结算与选关改成左右分栏。768×1024 德语大厅返回文字折成三行，改用带本地化读屏名称的图标。紧凑屏收起岸边装饰，最小 6×6 亮格实测宽约 44 CSS 像素。
- 同屏双人用测试开局实际点出 12 手三次重复、24 手未重复两种平局，并检查复盘、重试。新增长按试走，鼠标按住与模拟触摸按住分别检查反击落点和松开还原。试走前后棋谱一致，松开后正常点格只走一次。

## 第三轮 · 存档、八语与末轮回归

- 视口均为 CSS 像素。320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 全部覆盖。横竖切换保留棋谱。
- 简中、英、日、韩、法、德、西、巴葡共 82 组本地化键。9 尺寸 × 8 语言 × 10 状态共 720 次界面检查，包括开局、帮助、暂停、选关、难度选择、人机、双人、末关、看牌和提示。另检查 144 次输赢弹窗。末轮未发现界面越界或主要按钮被裁掉。长帮助在弹层内滚动。
- 刷新续玩、机器人出招前暂停与撤回、模拟切后台事件、重试确认、星标、音效开关、三档人机、双人、每日、切语言不重置、跨标签语言同步、返回携带语言均通过。普通档建立后进入 random=1，实际走棋、刷新、返回普通入口，原档一致，随机局无跳关标记。存储被禁用及非法棋谱均能正常开局。
- 人为延迟规则脚本，核对公共加载进度与德语加载中返回。拦截狐狸图片使加载失败，放行后点重新加载能走棋。使用预览浏览器的临时清单响应，将本作与三张参考封面并排放入真实大厅模板，测试点进框架及返回，不写回公共文件。
- 修后重跑规则、难度与布局脚本。再次在 Chrome 用虚拟时钟和 DOM 按钮走通 36/36，共 168 次白兔落子。重跑鼠标操作链、长按、两类平局、随机隔离和加载故障恢复。正常运行未发现脚本异常或资源缺失。

## 美术与封面

先查看《街角咖啡店》G 版、桌面和手机定稿、《猫咪推箱子》与《滑行邮差》，再检查实机。使用内置 image_gen 生成原创透明双角色稿，分离压缩为 [兔子](rabbit.webp) 和 [狐狸](fox.webp)。手绘风格的牌、木板、水面、格子、方向与轨迹由 draw.js 绘制。用实机角色及跳跃牌合成 [封面](cover.webp)，表现狐狸跳跃后把招式交给白兔。单独导出 640×410 WebP。手机初稿尾巴靠近裁切边，第二稿缩入两侧。实测大厅裁切 308×186.66、174×137.75、139×104.11，关键动作完整。底部 13 行 RGB 各通道中位数为 #fdf2df，已写入清单。

<details>
<summary>双角色原稿生成提示词</summary>

Generate ONE landscape game sprite sheet with transparent background. EXACTLY TWO separate original full-body storybook game pieces. A single horizontal row divided into two equal square cells, one animal per cell centered in it, clean margin (8 percent all around), wide empty gap at center, no cell lines. At LEFT a tiny chubby ivory white bunny, facing RIGHT, leaning forward in a lively running hop, raising one little front paw to reach forward (empty paw). Large soft swept-back long pink-lined ears, fluffy tail, determined little smile, rosy cheek, dark shiny dot eye. Wears a muted leaf-green scarf with a little stitched yellow star and flowing ends trailing to left. At RIGHT a tiny chubby russet orange fox facing LEFT, poised to pounce playfully, front paw raised reaching towards left (empty paw), slightly cunning smile, bright dark dot eyes, dark tipped triangle ears, cream cheeks and belly, little dark paws and a fluffy curved white tipped tail, short vermilion red scarf with two windblown ends to right. The two characters are of the same scale, compact nearly square silhouettes, oversized expressive round faces, small bodies. Entirely separate without touching. Use BOTH attached reference images ONLY for the refined colored pencil outline thickness, pale watercolor pigment, warmth and rounded proportion of the animal art, no props or costumes from the references. Lovely polished Japanese children’s picture book illustration, confident thin warm brown pencil contours, delicate fur accents, soft volume with rich warm shadows, no heavy noise, bold readable shapes for a tiny board game. No ground, no cast shadows, no text, no arrows, no objects, NO white outline, no borders, no letters, no scenery. True transparent alpha background.

</details>

## 未测范围

未在实体手机、Safari、Firefox、真实低端设备及真实弱网验收。后台为浏览器事件模拟，未在系统杀进程后测试。没有对每种语言做母语审校。每日题和自由对局由求解器逐局验证，浏览器实玩抽测，未逐题触控全部每日题。正式大厅登记、搜索排序、公共字库覆盖、线上部署及统计由集成人另验。

## 集成后复测

修正 Esc 暂停立即关闭。预览招式时，Esc 优先退出预览。两页同时打开后，在新页面走棋并等待狐狸应对，关闭旧页后棋局保留。

普通存档通过 [game-progress.js](../../assets/game-progress.js) 防止旧页面在后台或退出时写回过期快照。沿用原存档键和格式，随机开局仍使用临时存储。当前入口的启动脚本计数为 7。大厅已统一登记，见[本批评分](../../docs/game-rating-reports/collection-396.md)。

Windows 无头 Chrome 另测中、德两种语言各 23 个视口的首屏与转屏、Esc 暂停与恢复、两个普通标签页先后关闭及 4 种损坏存档的启动与帮助。触控由浏览器模拟，未使用实体手机。

## 第三轮体验复测

分开显示可滚动的招式说明和下方的继续按钮。按住 Esc 时，预览只退出一次。浏览器回放 36 道残局，核对到达对岸、吃掉对手、无路可走三种结局。

Windows Chrome 模拟安全区。首屏检查 8 种尺寸与中、德、法、巴西葡萄牙语。用测试存档进入后段关卡，另查德、日、英、巴西葡萄牙语的 4 种尺寸与帮助窗口。长按 Esc 只暂停一次，松开再按可关闭。触控及安全边距为浏览器模拟，未在实体手机验证。
