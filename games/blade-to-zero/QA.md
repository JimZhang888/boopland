# 宝剑用到零 · 第 396 款

2026-12-26 本地正式版验收。入口为 [index.html](./index.html)，登记建议见 [catalog-entry.json](./catalog-entry.json)，封面见 [cover.webp](./cover.webp)。只交付本目录。未更改公共清单、字体或其他游戏，未提交或发布。

## 操作和内容

- 直接开局。点上下左右的绿格，剑力扣掉怪物身上的数。走过的格封闭，剑力不足不能打。正好归零自动拔下一把。清掉全部怪物且最后一把用到零才过关。
- 剑架从左向右出剑。有调换键时可交换最前两把备用剑一次，手中的剑不变。相同数值不会白白用掉机会。红链双生龙要连续击败两只，允许中间归零换剑。宝箱消耗 0，能绕道拿，也能跳过。
- 点左上关号，可自由切换「旅程」「变阵」。两册各 60 关，每册五章，分别练习精确减法、调换时机、连击、宝箱岔路、综合题。棋盘从 3×3 到 5×5，包含缺口、不同起点和多组双生龙。变阵使用独立题面，自动提示只管死角、力量不足、连击中断或断路，剑序由玩家推断。
- 撤回可还原移动、自动换剑、宝箱、双龙约束和调换机会。「回到换剑」退至最近一次拔剑处，刚刚换剑时退回再上一把。提示标出下一格与本剑扣减式，调换提示说明要先用哪把。优先找带宝箱的解。无解时可「退到活路」，回到最近仍能清场的状态。结算按真实剑序显示每把剑的算式，关闭结算可复盘路线。
- 不用提示或回退完成一局得星。过关、星和宝箱分别累计。每关保留操作序列，重开只清当局，历史成绩保留。刷新恢复当前关。音效可关，暂停可继续。键盘支持方向键、Z 撤回、X 调换、H 提示、Esc 暂停或关闭弹层。
- 纯静态相对路径。集成前使用公共加载器 v2、5 个启动脚本、首屏图像等待、公共统计及八语接口已接入。信息流 `random=1` 只从旅程的前 30 关抽取，局内使用公共临时存储。普通存储不可用时仍可在当前页玩。

## 验证过程与修复

| 轮次 | 发现与修改 | 复测结果 |
| --- | --- | --- |
| 1 · 推荐版实玩和独立求解 | 用 Chrome 打开指定精选试玩 #396，通关首局、进阶、挑战。前两局起手可以重复，挑战需等第一把归零后调换。正式版重做题面。最初的 120 盘有重复推荐路线，部分题可有 91 个路线与剑序组合，重配权值和剑序。 | 两册 120 盘均可解。按列数、起点和完整落点序列统计，120 条推荐路线各不相同。旅程每盘最多 9 个解组合。 |
| 2 · 操作和视觉 | 短横屏长译名关号换行，两把备用剑相距过远。改紧凑关号和剑列，强化断路时的回退按钮。对漏调换单独反算并提示。 | 鼠标、触控模拟均完成实玩链，覆盖错点、越格、旧格、换剑、按步和按剑回退、提前或错过调换、提示、双生龙、拿箱与跳箱、重来、结算、跨册切换、续玩。另测键盘和减少动态效果。 |
| 3 · 加载与存档 | 人为断开逻辑脚本后公共重试可用，但入口继续执行会报依赖错误。补上依赖检查。避免离页重复写入没有变化的旧存档。 | 脚本失败重试、超过 15 秒的慢加载重试、加载中返回及随机局隔离通过。坏 JSON 与禁用存储均能开局。跨标签切换语言保留局面。 |
| 4 · 全盘逐步回放 | 旅程第 32 关换出 12 点剑时，剑力条仍用旧顺序的 2 点作分母。改为记录每把实际拔出的剑力上限，纳入撤回快照。 | 浏览器逐一点击 120 盘的解，共 2,104 次行动。再开新实例逐步点提示并跟随解，另 2,104 次行动。两遍都到达终局。检查操作可用、进度条不超 100%、页面边界、清场与零剑力、星级、宝箱记录。 |
| 5 · 旋转及末轮回归 | 转屏时旧坐标过渡曾把页面短暂撑高 15px。改用棋格比例位移。扩测发现 800×800、865×820 的备用剑列超出面板，改为按剩余空间收缩。 | 旋转立即取样及 220ms 后均无越界。29 个尺寸 × 8 种语言共 232 组布局检查通过。重跑规则遍历、全关双回放、鼠标、触控、存档、HTTP 与加载失败恢复，无意外页面脚本错误。 |

## 规则验证口径

- 关卡离线编排，游玩时没有随机拼凑题面。独立校验程序枚举原剑序与每一种合法调换后的剑序，用另一套四邻接搜索验证，再和游戏的状态搜索及操作重放交叉核对。游戏在本剑归零前的最后一步考虑调换，先前同一把剑内的操作不受备用次序影响。
- 82 盘开放一次调换，48 盘含双生龙，40 盘含可选宝箱。每个宝箱关都分别找到取箱和不取箱的完整解。以宝箱关取箱、其他关清场为目标，75 盘必须调换，其中 36 盘必须等至少一次自动拔剑后再调换。
- 遍历 456,309 个按已走格、位置、余力、备用序列、调换标志去重的可达状态。检查剑力守恒、不能折返、换剑只在归零、交换不改当前剑且不可重复、第二只龙锁定和终局。验证 64,800 次自动拔剑与 76,160 次调换转移。对完整解的每一前缀重算提示，按撤回后的操作历史重建同一状态。
- 防套路抽测用固定方向优先、总选最低消耗、总选最高消耗三种策略，各测不调换和开局立即调换。分别解出 6、5、8、9、5、8 盘，统计清场即可，不要求宝箱。

## 浏览器、尺寸与范围

实测环境为 Windows、Chrome 159.0.8154.113，使用指定 playwright-core 和独立无头实例。直接双击路径与回环地址随机端口均测。鼠标与触控链用浏览器输入，逐关批量回放用页面 DOM 点击。规则遍历在 Node 运行。后台暂停用模拟 visibilitychange 事件验证，无头实例切换冻结状态时没有自行产生隐藏事件。

- 必测 CSS 像素尺寸为 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。
- 加测 375×667、412×915、414×736、800×600、760×640、740×360、810×680、820×1180、960×900、920×630、1280×640、1024×1024、800×800、865×820、900×700、932×430、915×412、360×600、375×812、320×560。
- 语言覆盖简中、英、日、韩、法、德、西、巴葡。上列组合检查旅程第 60 关的初始、提示、调换、玩法、暂停与选关。另在短横屏和小竖屏按关轮换语言检查全关结算和提示，棋格最窄约 50.36px。长说明和选关可以在弹层内滚动。
- 仅在临时测试服务器的清单响应中附加本目录登记项，真实仓库清单保持原样。实测大厅检索、入口请求阶段和资源阶段取消、进入游戏后返回、前进后退及筛选保持，往返清单仅请求一次。实际登记与公共字体仍由集成人处理。
- 未测实体手机、真实系统切后台与系统中断、刘海安全区实机、Safari、Firefox、线上部署或公共字体更新后的正式大厅。没有实测不同物理刷新率。本作为离散回合制，动画时长不决定合法性、计分或胜负。

## 视觉与素材

先看《街角咖啡店》G 版和首页两套桌面、手机参考，再与《猫咪推箱子》单卡对照。实机定稿后，以旅程第一关剑士向右击打 2 点蘑菇怪、右侧还有 1 点芽怪的局部构图。封面复用实机角色和道具风格，单独排版导出 640×490 WebP。与猫咪推箱子、一个消消乐并排核对，再回填临时大厅测 308×187、174×138、139×104 三种裁切。人物、剑尖、两个目标与数字均完整。底缘 14 行 RGB 中位数为 #fdf2df，与登记项一致。

内置 imagegen 生成透明图集。切分后以 WebP 保存在本目录的 hero、sword、chest、sprout、cap、bat、cub、beetle、dragon 九个同名文件。原图、封面画布原稿、验证脚本及截屏保存在仓库外的 `D:/boopland/.qa/prod396/blade-to-zero/`，运行页面不读取该目录。

<details><summary>图集生成提示词</summary>

```text
Use case: illustration-story. Single square 3 by 3 game sprite atlas on true transparent background. EXACTLY nine separate cutouts, evenly spaced at centers of equal invisible square cells. Each centered in its own cell with 12% empty margin on each side. No overlapping. No text, numbers, labels, borders, gridlines, glow, terrain, or cast shadows. Consistent artisan children's picture book style: warm fine umber color pencil linework with gently varied weight, watercolor pigment on paper, simple rounded silhouettes, gentle pastel shading, rich tactile details on fabric, fur and edges. Lovable miniature storybook fantasy characters easily read at small size with large expressive faces. No thick outlines, no 3D rendering. 
Top left: original brave little human swordswoman, brown bob with flyaway locks beneath a deep moss green floppy beret with a gold feather, flowing red scarf, matching forest green short cape, tan leather boots. She is lunging to the right, determined eyes focused to her right, holding a broad silver shortsword with a gold hilt pointed to the right in front of her, full body side view.
Top center: a single matching sword with red leather wrapped handle, brass guard, small round emerald inset, silver blade diagonal pointing up-right. 
Top right: treasure chest slightly open full of gold, oak and gold trim, with little brass lock.
Middle left: plump mint green baby slime monster with a green sprout on its head.
Middle center: mischievous vermilion red spotted mushroom imp, stout cream body and tiny feet.
Middle right: fat fuzzy lavender bat monster with two tiny fangs and little spread wings.
Bottom left: round grumpy amber orange monster with tiny ox horns and a striped fluffy tail.
Bottom center: stout dusty blue armored beetle monster with a single bronze horn and a scowl.
Bottom right: chubby little crimson winged dragon with small golden horns. 
All six creatures face slightly LEFT in three-quarter view with both eyes visible. Full figures, keep tips of wings and sword INSIDE their individual cells.
```
</details>

## 集成后复测

收紧短竖屏上下留白。两页各完成一关，退出旧页后重新打开，前两盘均保留奖章和 8 步操作。

普通存档通过 [game-progress.js](../../assets/game-progress.js) 防止旧页面在后台或退出时写回过期快照。沿用原存档键和格式，随机开局仍使用临时存储。当前入口的启动脚本计数为 6。大厅已统一登记，见[本批评分](../../docs/game-rating-reports/collection-396.md)。

Windows 无头 Chrome 另测中、德两种语言各 23 个视口的首屏与转屏、Esc 暂停与恢复、两个普通标签页先后关闭及 4 种损坏存档的启动与帮助。触控由浏览器模拟，未使用实体手机。

## 第三轮体验复测

调整对话框的可用高度，避免小横屏的继续键伸进底部手势区。120 盘共回放 2,104 次操作，逐步检查攻击、换剑、存档和提示，未发现途中误报死路。

Windows Chrome 模拟安全区。首屏检查 8 种尺寸与中、德、法、巴西葡萄牙语。用测试存档进入后段关卡，另查德、日、英、巴西葡萄牙语的 4 种尺寸与帮助窗口。长按 Esc 只暂停一次，松开再按可关闭。触控及安全边距为浏览器模拟，未在实体手机验证。
