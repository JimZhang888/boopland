# 《一网打尽》交付与验收

第 384 款。独立静态入口 [index.html](index.html)，大厅登记见 [catalog-entry.json](catalog-entry.json)。未修改公共文件、登记大厅、提交或发布。页面直接可玩，支持文件协议与静态 HTTP。依赖仓库根目录的公共加载器、统计、语言与纸张样式。

## 玩法与操作

- 按住水面自由画网，画时鱼群与蟹以正常速度的 17% 游动。实绳与虚线闭合段共同消耗长度。松手自动闭合，网内与线上的圆心都计入，鱼尾和蟹钳不参与。勾表示在网里的鱼，叉表示红蟹或交点。目标旁同步显示成功勾或警告叉，减少手指遮挡。
- 画小圈时可以从鱼群侧边收笔，让最后一条虚线补上。自交、回折重叠、越界和极短笔画会给出提示，松手即可重画。未达标、圈蟹或超绳会中断连捕。画线期间按 Esc 取消。暂停、转屏、指针取消和失焦也会撤下未交付的笔画。
- 点击关卡按钮选关或玩每日一网。问号看规则，喇叭开关短水滴音效，暂停按钮或 P 暂停。撤回按钮或 Z 可回到上一次有效出手前的局面和分数，只保留一步。重试换开局，每日局同一天重试使用相同鱼群。结算可重试、跳到下一关或选关，已完成关卡保留最高分。
- 20 关 29 波。1–5 关练单网与首次连捕，6–10 关加入金鱼与计点，11–15 关加入星鱼和变化的游速，16–20 关用多蟹、短绳、两到三网连捕组合。8 种阵形含母子跟游、双群交汇、潮流摆动、月牙绕蟹、旋游和聚散。开局镜像和运动相位随重试变化。每日一网按本地日期固定开局，单网至少 5 条，额外捕获优先，再比余绳。
- 条数关每鱼 1 条。计点关蓝、金、星鱼分别为 1、2、3 点。每条或每点计 100 分，每网每省 5 格绳加 1 分，各波分数相加。结算展示乘法与余绳加分。没有倒计时，适合等鱼群靠拢、利用蟹的巡游空隙或手绘凹口。
- 正常局本地保存当前关、种子、波次、时间、得分、撤回快照、最高分和音效设置。进度在结算、暂停、离页等时机保存。随机入口按公共规则调用 20 关的 pick，通过公共临时存储隔离，不会认定跳关已完成。八语由公共 i18n 管理。

## 选款与验证记录

### 推荐试玩

仅打开指定精选试玩文件的 #384 默认推荐，阅读说明，实际用鼠标画了首局、进阶局。页面仅提供这两局。首局预览 4/4 和 838/970，进阶先试出 1052/940 超长，再以凹口绕蟹得到 5/5 和 858/940。此页松手后仍停在预览。未选用对照原案或旧复选。正式版独立编写运动、几何、计分、关卡、界面和存档。

### 第一轮 · 几何与难度

1. 用 Node 验证顺逆时针凹多边形、凹口内外、水平边、竖边、顶点、鱼蟹同规则、蝴蝶结自交、闭合边相交、共线折返、重复起点、短笔画、周长恰好够与少一格。均通过。水面为 620 × 480 单位，包满矩形需要 2200，最长绳 912。20 关整屏矩形都判超长。中心同一圆网在多关 120 个时刻均无法过关。
2. 初测第 4、17 关月牙阵的中心蟹长期堵住缺口，预留误差的凸形网 24 秒内未找到路径。让守中蟹间歇游出，加长部分绳，改第 17 关计点分布，给第 13 关更多余量。复测每个波次都能等待机会或用凹口主动绕蟹。
3. 最终离线求解抽样为 29 波 × 73 个种子，共 2,117 组。候选顶点从鱼群凸包向外扩 16 单位，再预留 10 单位绳和蟹侧 12 单位。每 0.25 秒采样，全部找到路径，最大等待 9.75 秒。另对从 2026-12-26 起连续 365 个日期的每日局求解，均有解。这是算法可解性抽查，不代表人手通关率。

### 第二轮 · 浏览器实玩与视觉

1. 独立无头 Chrome + Playwright。桌面实时鼠标一网 4 条，882/910，松手 405 分。另一次 780/910 的四鱼局面用于封面参考。初稿遇到桌面网格把操作挤出一屏、320 和 360 宽重试按钮出右边。固定横屏游戏区高度，给操作区保留两个独立热区并把小屏画布与状态栏分开算宽度。
2. 实看首局、画网、星鱼、帮助、暂停、选关、结算和旋转。短横屏的每日入口原先要滚到底，改为关卡按钮与每日入口并排。长说明仍可在弹窗内部滚动，返回与底部操作保持可达。结算增补得分拆分，手机目标旁加勾叉二次提示。
3. 最终实时 Chrome 移动模拟使用 390 × 844、设备像素比 3，CDP 触控按下、连续移动、抬指，三局不同开局的弧形网均为 4 条、823/910、417 分，预览与结算一致。验证触控取消、跳至第 20 关、横屏、暂停、刷新续玩、文件返回大厅保留中文。无页面脚本报错。

### 第三轮 · 连捕与输入时序

1. 测试发现 Chromium 会把最后几个移动点延至抬指前才分发。改为动画帧中同时提交网与鱼的位置，松手沿用已画出的判定。越界始终取消，整笔短于一帧时读取整笔。用受控帧间隔在下一帧前专门补移动点再松手，检查捕获名单与长度。15、30、60、120 帧均通过，1 秒正常移动后再按住 1 秒，世界时间为 1.17 秒，位置误差在浮点容差内。
2. 在 Chrome 内用受控动画时钟和求解路径驱动浏览器输入，按第 1 至 20 关顺序打完再挑战每日一网。共 30 网，鼠标 15 网、模拟触控 15 网，核对每次松手前后的多边形、时刻、鱼蟹、得分、连捕进度和每关最高分。多次全程复跑通过。另测圈蟹、自交、极短、超绳、离水再进入、空网、失手重置连捕和撤回恢复、刷新、旋转中断画笔、重试清分。
3. Playwright 默认保持焦点，另用独立原生无头 Chrome 通过调试管道切换真实标签并冻结恢复。观察到 blur、visibilitychange、freeze、resume。离开前与回到标签后记录均为 0.4097 秒，仍处于暂停。手动继续后约 0.37 秒只推进约 0.37 秒。补充了 freeze 事件的暂停保存。

### 第四轮 · 末轮回归和集成预检

- 9 种 CSS 像素视口实测。320 × 568、360 × 640、390 × 844、568 × 320、844 × 390、768 × 1024、1024 × 768、1280 × 720、1920 × 1080。横竖屏旋转采用同一坐标系的转置和翻转，长度与关卡进度保留。
- 9 尺寸 × 8 语言 × 首关、末关、每日、帮助、选关、暂停，共 432 组 DOM 布局测量。检查页面滚动、控件边界和重叠、长失败消息、弹窗宽度、返回链接语言。另以构造的已通关存档检查 72 组最终结算弹窗。末轮均通过。检查损坏存档和浏览器禁用存储时仍能选关游玩。
- 使用随机端口的本地 HTTP 服务，在内存中给清单响应临时追加建议对象，仓库公共文件未写入。大厅中文搜索、入口延迟、脚本延迟、已开始时原地返回、保留搜索、宿主页未重新请求、浏览器前进后退均通过。单独访问时模拟慢脚本看到 44% 及返回按钮，故意让星鱼图加载失败，点德语重试恢复。检查同源标签改为日语后标题与返回大厅同步。普通进度存在时打开 random=1、重试、切换每日、刷新后再回普通入口，普通进度不变。
- 封面在临时大厅中与《猫咪推箱子》并排复核。实测约 308 × 187、174 × 138、139 × 104，红蟹、四鱼、浮漂和闭合虚线未裁切。WebP 为 640 × 465，下缘 14 行 RGB 中位数为 253、241、218，对应 #fdf1da。文字区与封面自然衔接。
- 临时自动化脚本、截图和检查输出均在仓库外的 D:/boopland/.qa/prod396/shoal-loop/。包含 solve.cjs、coverage.cjs、layout.cjs、campaign.cjs、edges.cjs、tabs.cjs、live.cjs、http.cjs 和 finish.cjs。游戏本身无需安装这些工具。

## 范围与限制

实测为 Windows 上的本地 Chrome 无头实例，触控为浏览器事件模拟，帧率为受控动画时钟。未测实体手机、真实手指遮挡、iOS Safari、Firefox、实际弱网与线上部署。未人工逐一打完全部日期，未测所有随机种子。未以真实设备测扬声器、系统静音、刘海安全区和低端机持续帧率。大厅真实登记和公共字体子集由集成会话负责。

## 美术来源

用内置 ImageGen 生成本作原创透明角色图集和独立封面。透明素材经本地 Sharp 分离、缩放和 WebP 编码。角色位于本目录 [blue.webp](blue.webp)、[gold.webp](gold.webp)、[star.webp](star.webp)、[crab.webp](crab.webp)、[fisher.webp](fisher.webp) 和 [rope.webp](rope.webp)。画布水面、运动、网绳和状态由 paint.js 独立绘制。封面 [cover.webp](cover.webp) 用首局实机帧提供动作和原物件，以手绘定稿提供画风。下附生成提示原文。

<details>
<summary>角色图集提示</summary>

```text
Use case: illustration-story. Create a single 3-column, 2-row sprite sheet (landscape aspect ratio 3:2) for a charming hand-painted fishing game. Exactly SIX separate isolated watercolor cutouts, ONE centered per invisible square cell, on a truly transparent background. Each motif entirely inside its own cell with generous clear gutters and no clipping. Keep all 6 shapes distinct, clean and graphically readable at 48px. No lettering, no labels, no grid lines, no border, no shadows, no water or bubbles, no scenery, no stickers or white outlines. A tender vintage Japanese picture book look. Thin lively crisp warm dark umber colored pencil contours, short hatched details, rich translucent watercolor fills with subtle grain and cream glints. Clear cozy silhouettes, lively motion, endearing round ink eyes with a pinprick of white light and a smile, soft blush.
TOP LEFT: exactly one adorable chubby kingfisher blue and turquoise striped fish facing right in side view with a pale cream belly, big forked aqua tail and little saffron fins. TOP CENTER: one sunny marigold goldfish with waving apricot double tail and cream belly and little ochre spots, facing right in side view. TOP RIGHT: one cheerful, distinct red vermilion crab seen from front, two open pincers raised, eye stalks, neat symmetrical little jointed legs and a peach belly.
BOTTOM LEFT: one deep indigo and periwinkle luminous fish facing right side view, butter yellow star and dots on its flank, elegant lilac fins. BOTTOM CENTER: one little red and ivory striped fishing bobber with a golden wooden stem attached to a loose coil of golden brown braided rope. BOTTOM RIGHT: bust portrait of a smiling young adult fisherwoman with gentle dot eyes looking down left at a tiny turquoise fish in her cupped hands, short windswept chestnut bob hair with individual locks, ochre straw sunhat with teal ribbon, sailor blue striped shirt and sage green overalls. Every character fully visible within its own separate cell.
```

</details>

<details>
<summary>封面提示</summary>

```text
Use case: illustration-story. Draw a beautiful original landscape 3:2 game card illustration in colored pencil and delicate watercolor on a light warm cream unpainted paper background #fcf2df. Reference 1 is our actual game in action and supplies ONLY gameplay and character designs. Reference 2 (cat pushing a box) is ONLY the style guide for the paper tone, subtle gentle pigment texture, vivid warm colors, soft short contact shadows, and fine lively pencil drawing technique. No cats or boxes in the requested picture.
Make an elegant clean closeup of the FIRST gameplay image's single catching action. Exactly FOUR plump smiling turquoise blue fish with dark teal stripes, pale cream bellies, small golden yellow fins, forked tails, lively little dark eyes and pink cheeks, in a loose little diamond school swimming inside ONE simple roughly oval loop of golden brown twisted fishing rope with a tiny red and ivory bobber fastened as its start on the upper left side. A short gap of that loop right below the bobber is connected by 4 short brown dashes, indicating where it will close. The rope must go around the outside of all the fish, not through them. On the LEFT just OUTSIDE the rope, one smaller expressive vermilion red crab with two pincers raised, peach belly, looking at the caught fish. Leave space between the crab and the rope. No objects overlapping. Hint of very light pale mint watercolor wash inside the loop only, a couple of little ripples. Keep all the action in the middle 72 percent of the paper width and 66 percent of its height. Plenty of plain warm off-white paper around the sides. Large simple readable shapes for a thumbnail. No game UI, no checkmarks, no circles overlaying fish, no extra characters, no person, no other fish, no text of any kind, no arrow, no frame, no landscape, no background water.
```

</details>

## 集成后复测

水面改按当前布局视口重算，避免宽屏转平板竖屏时继续沿用旧画布尺寸。修正 Esc 暂停立即关闭的问题，画网中按 Esc 仍只取消当前笔画。

普通存档通过 [game-progress.js](../../assets/game-progress.js) 防止旧页面在后台或退出时写回过期快照。沿用原存档键和格式，随机开局仍使用临时存储。当前入口的启动脚本计数为 6。大厅已统一登记，见[本批评分](../../docs/game-rating-reports/collection-396.md)。

Windows 无头 Chrome 另测中、德两种语言各 23 个视口的首屏与转屏、Esc 暂停与恢复、两个普通标签页先后关闭及 4 种损坏存档的启动与帮助。触控由浏览器模拟，未使用实体手机。

## 第三轮体验复测

高刷新率屏幕上，未画网时鱼群最多每秒重绘 60 次，开启减少动态效果时为 30 次。鱼群移动和命中判定同步更新，画网和收网阶段保留逐帧反馈。20 个主线关卡及当日挑战共回放 30 波，其中 15 波使用模拟触摸。

Windows Chrome 模拟安全区。首屏检查 8 种尺寸与中、德、法、巴西葡萄牙语。用测试存档进入后段关卡，另查德、日、英、巴西葡萄牙语的 4 种尺寸与帮助窗口。长按 Esc 只暂停一次，松开再按可关闭。触控及安全边距为浏览器模拟，未在实体手机验证。
