# 踢走小炸弹 · 第 387 款验收记录

本地交付目录为 `games/fuse-kick/`。双击 [index.html](index.html) 游玩，配套的 [catalog-entry.json](catalog-entry.json) 是一个 UTF-8 JSON 对象。大厅、字体、评分和发布留给合集集成。记录中的浏览器为 Windows 本机的独立无头 Chrome，由 Playwright Core 操作。

## 取材与成品

只打开指定精选册的 `#387` 默认推荐。读过规则，在浏览器点格打通首局和进阶局。进阶局在最后一手试过原地等待、被炸、撤回、再向上脱险。该条只有两局，没有单列挑战局。两张原布局放在主线第 2 和第 10 关。首关改成两步演示，点绿框里的炸弹后就要躲十字。

| 关段 | 练习内容 |
| --- | --- |
| 1–6 | 先学一脚加闪身，再找站位、绕行、二次踢同一颗 |
| 7–12 | 同时引爆，必须兼顾两颗弹的位置和最后一格退路 |
| 13–18 | 长短引线、等待、提前连爆和避开两次不同的爆心 |
| 19–24 | 砖墙挡住当波，破墙后借道、换边或改变射线 |
| 25–30 | 冰面缩短走路时间，转向带改变滚动路线 |
| 31–36 | 多种机关混合、三弹错时、连爆拆墙，终局最少 4 脚 |
| 番外 1–12 | 另做的高难棋局，可选关或抽取。优先未过局，抽取避开刚玩的局 |

## 操作与判定

- 点相邻可走格、朝目标方向滑动或按方向键。走向炸弹时，它滑到场边、石头、砖墙、小怪或另一颗弹前，玩家占据它的原位。没有滑动空间就不能踢。按住可走格约 280 毫秒预览这一步的落点、路径和火线，滑出棋盘取消。
- 等一步或空格让所有倒数一起减一。无效动作不扣时间。一步踏上冰面会滑到冰外或障碍前，不会自动踢下一颗。金色转向带只影响滚动的炸弹，回路在重复经过同一格前停下。
- 石头一直挡火。砖墙挡住同一波全部火线，波次结束才碎。火穿过小怪，命中其他炸弹会立即连爆。橙色实线先炸，浅色斜纹后炸。靶心按未继续踢弹的预测显示，闪电标出连爆。点击多波倒计时单看某一波，再点恢复。勾与叹号表示最近这一步的安全性。
- 必须消灭全部小怪并活过所有爆炸。金叶按最少移动次数计算，踢或踏冰算一次，原地等不计移动。步数显示当前值和金叶目标。 Z 撤回，R 重来，Esc 暂停或关闭弹窗。失败和胜利后都能撤回。提示从当前局面求解，走进死路会算出退回可解局面需要的次数。
- 关卡按钮可选任意关，暂停内可更改音效。逐手保存当前关、动作串、各关最少移动纪录及音效，刷新重放动作恢复整条撤回历史。更换关卡时保留过关成绩，仅续玩最近一局。独立链接加 `?random=1` 使用公共随机入口，临时存储与普通进度隔离。

## 验证与修改

### 第一轮 · 关卡、判定与最短解

初版有重复最优走法、少数局最后空等过长，调整了布局方向、关卡和引线。独立测试使用另一套坐标运算与逐回合爆炸模拟，逐个枚举可达的进行中状态。终版共 7,340 个去重局面、36,700 次方向或等待尝试，包含越界、撞石、卡弹、不可踩怪、两弹紧挨、冰面阻挡、转向回路、同波破墙、穿怪和同归于尽。走法合法性、人物位置、剩余引线、墙、怪物、结局和后续每一波预览均与独立判定一致。

48 关均有解且必须踢弹。复演每个可解局面的提示路线均能获胜。将表内每条路线原样用于其他 47 关，遇到非法步即停止，未通关其他关。另将方向与等待组成长度 1–4 的全部 780 种循环，允许撞墙时跳过无效键，最多通过 3 关。把第 25–27 关的冰去掉或把第 28–30 关的转向带去掉，分别都变成无解。第 36 关用石头代替砖墙或去掉转向带也会无解。这些测试覆盖所列模式，不能推断任意其他自动策略的胜率。

### 第二轮 · 浏览器实玩与画面

- 本地文件打开。实点首关、闪避、结算、下一关、进阶和终局。修正连爆闪电压住踢弹箭头、冰面在预警色下难辨、长屏间距和标题图标旋转占位。按住预览时用脚印表示原位，避免出现两个角色。
- 经本机随机端口 HTTP 服务器从第一关打到第 36 关，再选完 12 局番外。最初番外 12 最后一次空格误触选关，已让方向键接管时移开旧按钮焦点。复测 110 次模拟触控点按、121 次鼠标点击、131 次键盘操作，合计 362 回合，含 39 次等待。每手均读回动作串和状态，最终 48 片金叶。
- Chrome 触摸滑动后紧接着点暂停曾收不到 click。只对棋盘 touchstart 取消默认手势后，快速滑动接暂停正确。旋转后能继续，被炸和漏怪两类失败均可重来，撤回后能改招过关。补做了无解时精确提示退回步数、按住取消、等待、危险标记、选择波次、切换声音、直达选关、抽取不同的番外局和返回。
- 首关右踢时截取同一套原画的出脚、炸弹和紫色小怪构图。对照《街角咖啡店》G 版、桌面与手机封面定稿、《猫咪推箱子》和《滑行邮差》。[cover.webp](cover.webp) 为 640 × 480，底部 14 行的 RGB 中位数为 253、242、223，对应清单 `#fdf2df`。大厅实际卡片的封面区取整约为 308 × 187、174 × 138、139 × 104，动作两端完整，纸色衔接自然。

### 第三轮 · 修后回归与集成

最终文件重新跑完规则枚举、固定循环、全部 48 局浏览器通关、尺寸、状态、动效、存档和大厅往返。JS 语法检查通过。正常路径无脚本错误。故意断开图片时有预期的资源加载失败日志。

- 八语分别为 zh-CN、en、ja、ko、fr、de、es、pt-BR。对首局、三弹、混合终局、冰面和转向带 5 个局面做了 360 组合检查，另对被炸、漏怪、获胜、筛选波次和番外结算做 360 组合检查。帮助、选关和暂停弹窗在 9 尺寸、8 语言下另查。正文与主要操作未越出视口，长手册在弹窗内滚动。横竖屏切换保持局面。
- 真实 Chrome 中模拟 15、30、60、120 Hz 动画回调。踢出、闪身和爆炸结束后棋盘像素一致。通过 Chrome 调试协议冻结并恢复页面，回合、撤回记录和最后图像正确。另测减少动态效果。
- 普通进度保存后打开随机链接，走、重来、刷新并返回普通入口，原动作和成绩保持。还验证了跨标签页语言同步、动态提示、返回时语言参数、损坏存档与禁用存储下的降级。
- 在测试浏览器内拦截清单响应，仅向该响应追加本地条目，未写公共文件。以标题搜索并实测大厅卡片，入口尚未到达、贴图等待至 85%、加载后都能返回。注入图片加载失败并重试。前进、后退和游戏内返回后搜索保持，列表脚本仅请求一次。直接入口另测日语慢加载返回和失败重试。

| CSS 视口 | 首关棋盘 | 第 36 关棋盘 |
| --- | --- | --- |
| 320 × 568 | 306 × 248 | 306 × 257 |
| 360 × 640 | 346 × 280 | 346 × 291 |
| 390 × 844 | 366 × 296 | 366 × 308 |
| 568 × 320 | 283 × 229 | 283 × 238 |
| 844 × 390 | 406 × 329 | 392 × 329 |
| 768 × 1024 | 686 × 556 | 686 × 576 |
| 1024 × 768 | 648 × 525 | 648 × 544 |
| 1280 × 720 | 700 × 567 | 700 × 588 |
| 1920 × 1080 | 699 × 566 | 699 × 587 |

测试工具和截图临时保存在仓库外 `D:/boopland/.qa/prod396/fuse-kick/`。其中 verify.cjs 与 patterns.cjs 用于规则验证，campaign.cjs、layout.cjs、states.cjs、motion.cjs、flow.cjs、lobby.cjs 用于浏览器复测。未测实体手机、实际刘海安全区、Safari、Firefox、硬件刷新率、真实扬声器音质和线上部署。大厅正式登记与公共字库覆盖需要总会话集成后再验。

## 全关解表

方向 U、R、D、L 对应上右下左，点号表示等待。最少回合包含等待，金叶只计移动。最少踢数是另行求出的下界，未要求示例路线同时最少踢。表中路线按最少移动、再最少回合选择，供复核时使用。

| 关 | 进行中局面 | 最少回合 | 金叶步数 | 最少踢数 | 示例 |
| --- | ---: | ---: | ---: | ---: | --- |
|1|5|2|2|1| `RU` |
|2|13|3|3|1| `RDL` |
|3|25|4|3|1| `LDR.` |
|4|42|4|4|1| `DRUR` |
|5|63|6|5|2| `LDLUR.` |
|6|219|7|7|2| `DLULLDR` |
|7|33|4|3|2| `DLU.` |
|8|41|5|4|2| `LURD.` |
|9|117|6|5|2| `DDRUL.` |
|10|43|7|7|2| `RDDDLLU` |
|11|88|6|6|2| `DRDDLU` |
|12|348|8|8|2| `ULLDDRUR` |
|13|266|7|5|2| `LDDRU..` |
|14|57|5|3|1| `D..RU` |
|15|59|4|4|1| `ULUR` |
|16|96|5|5|1| `RDRUR` |
|17|128|9|7|1| `R.RURRDL.` |
|18|290|9|9|2| `DDRDDLLUR` |
|19|43|6|4|1| `R..RDL` |
|20|47|8|5|1| `U...RULD` |
|21|80|7|6|1| `U.UULDR` |
|22|78|8|7|1| `DDL.DLUR` |
|23|176|10|8|2| `DDRU.RULD.` |
|24|341|10|10|2| `DLRUDRRULU` |
|25|32|5|5|1| `URULD` |
|26|102|7|7|1| `URURDLU` |
|27|176|8|7|2| `DLURUUR.` |
|28|40|4|3|1| `ULD.` |
|29|68|6|6|1| `DDDDRU` |
|30|229|8|6|2| `RDRDRU..` |
|31|84|10|8|2| `LU..DRRDRU` |
|32|73|9|7|2| `DL..DLLDR` |
|33|135|9|7|2| `RRDLD..RU` |
|34|445|12|11|3| `ULUURDDRDLU.` |
|35|447|12|9|3| `L...LLUDDLUR` |
|36|778|12|11|4| `URUULDR.DDDL` |
|番外 1|135|8|8|2| `URRULURD` |
|番外 2|282|9|9|3| `DRUUURULD` |
|番外 3|182|9|9|2| `RDDRULURD` |
|番外 4|301|8|8|3| `LLDRURDL` |
|番外 5|100|8|7|1| `R.DLLLUL` |
|番外 6|47|8|8|3| `LDDRDRUL` |
|番外 7|173|9|8|3| `DRDLULDR.` |
|番外 8|133|9|9|2| `RRRRULURD` |
|番外 9|256|10|10|3| `URRDRUURUL` |
|番外 10|132|11|11|2| `DLDLUUULURD` |
|番外 11|111|9|8|2| `LULU.RURD` |
|番外 12|181|12|11|3| `UURRRDLLDLU.` |

## 美术资源

内置 image_gen 生成原创透明图集，用于 [cast.webp](cast.webp)。[cover.webp](cover.webp) 复用同一图集，另绘三块地砖、动作线、倒计时和纸底。可复查的封面绘制脚本和高分辨率稿分别为测试目录内的 `cover.cjs` 和 `cover-source.png`。图集生成提示词如下。

```text
Use case: illustration-story. One production-ready transparent PNG game sprite atlas for an original paper storybook puzzle, wide 3:2. Strictly 3 columns x 2 rows of six individual ISOLATED cutouts, no boxes or visible grid. Equal square cells, each object fully centered inside its own square, no objects touching, generous transparent gutters, no shadow. Each sprite fills about 80% height of its cell.
Very refined warm children's book watercolor and colored pencil, clear silhouette, smooth thin warm brown hand-drawn outlines, fine curved pencil hatching following the form, soft honey light, rosy cheek, simple expressive faces, restrained detail, tactile paper and watercolor texture in fills, readable when small.
Top left: original cute very tiny chibi woodland adventurer, huge soft forest-green pointy hood with one little leaf sprouting at the crown, round face peeking through, chestnut curly bangs, dark brown oval eyes, blushing cheeks, red-orange scarf trailing behind, green tunic with brass clasp, small leather backpack and brown boots, running toward the right. Full body three-quarter right profile. 
Top middle: exactly the same adventurer same green hood with leaf and orange scarf, facing right, action pose leaning back, one boot planted the other foot extended far forward kicking to the RIGHT in the air, little determined expression. Only this character, no ball or object.
Top right: a small round plump mischievous lilac baby dragon monster, two small ivory horns, tiny bat wings, dark plum back, pale pink belly, two tiny fangs, looking left with cheeky grin. Full body.
Bottom left: single squat chunky grey-taupe angular boulder, facets with soft light, a tiny bit of olive lichen.
Bottom middle: a short square piece of terracotta brick wall made of 5 staggered pale red bricks with a dark jagged crack through its center. A solid block.
Bottom right: one stylized round classic cartoon bomb. Simple dark charcoal navy blue sphere with a soft muted blue highlight near the upper left edge, a tiny brass cap and short curved rope fuse lit by a golden-orange star spark at top right. Leave center dark plain. No lettering, no symbols, no numbers, no text anywhere. No background, no scenery, no border.
```

## 集成后复测

检查新页面踢出第一颗炸弹后退出旧页面，保留踢弹和引信进度。两页的已完成关卡按更少步数合并。

普通存档通过 [game-progress.js](../../assets/game-progress.js) 防止旧页面在后台或退出时写回过期快照。沿用原存档键和格式，随机开局仍使用临时存储。当前入口的启动脚本计数为 7。大厅已统一登记，见[本批评分](../../docs/game-rating-reports/collection-396.md)。

Windows 无头 Chrome 另测中、德两种语言各 23 个视口的首屏与转屏、Esc 暂停与恢复、两个普通标签页先后关闭及 4 种损坏存档的启动与帮助。触控由浏览器模拟，未使用实体手机。

## 第三轮体验复测

失败后需要退两步以上才有解时，新增带步数的撤回键，一次退回最近仍能通关的位置。原有单步撤回和重来保留。主线与番外共 48 关全部拿到金叶。番外第 9 关复测八语横竖屏，中文两种方向均从败局撤回 9 步，刷新后续玩通关。

Windows Chrome 模拟安全区。首屏检查 8 种尺寸与中、德、法、巴西葡萄牙语。用测试存档进入后段关卡，另查德、日、英、巴西葡萄牙语的 4 种尺寸与帮助窗口。长按 Esc 只暂停一次，松开再按可关闭。触控及安全边距为浏览器模拟，未在实体手机验证。
