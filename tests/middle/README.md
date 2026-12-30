# 大厅第 200 至 400 名玩法回归

这批含首尾共 201 款。以本轮开发前的大厅排名为准，起点为《珍珠摇摇茶》，终点为《云朵救援队》。第 200 名在上批已有改动，本批继续增加手绘奶纹与配方重现。文件名中的数字表示名次，用例名使用游戏目录名。大厅里后续的排序变化不会影响运行。

## 复跑整批

在仓库根目录执行以下命令。本次使用 Node.js 24、Chrome 和 `playwright-core`。浏览器用例通过[共用启动脚本](../gameplay/suite.cjs)读取 `PLAYWRIGHT_CORE` 和 `CHROME_CHANNEL`。如果依赖不在模块搜索路径中，前者可以指向现有模块目录。可用 `SHOTS` 指定仓库外的截图输出目录。

```powershell
node --test --test-concurrency=2 --test-reporter=spec tests/middle-*.test.cjs
node --test --test-concurrency=2 --test-reporter=spec tests/middle/*.browser.cjs
```

第一条运行每款游戏的规则用例，按玩法检查解法、碰撞、回放、资源守恒或存档。第二条操作游戏中的按钮、棋盘或画布。每个用例单独启动浏览器页面，部分用例会模拟计时、准备局面或从内存中的脚本读取状态。生产代码无须开放测试接口。测试通过说明列出的场景满足断言，不能用来推算玩家评分。

要只测《弹弓快递》的急降、羽印与回执，运行以下命令。

```powershell
node --test --test-name-pattern="^slingshot-post" tests/middle-240-250.test.cjs tests/middle/240-250.browser.cjs
```

要复查《捣蛋浣熊》引开摊主的任务，可以运行下面的用例。测试先向空地投石，等投掷恢复后从同一位置击中铃铛，检查奥托的目标、玩家位置、被捕次数和重新载入后的任务进度。

```powershell
node --test --test-name-pattern="^raccoon-mischief" tests/middle/251-300.browser.cjs
```

## 连续通关

[逐关用例](./campaigns.cjs)独立运行，分别以 390 × 844 触控和 1280 × 720 鼠标操作完成下列 126 个挑战。每个尺寸从独立的空白存档开始。选择路线时使用规则求解器或独立搜索，执行时使用游戏中的按钮或实际坐标。过关后读取成绩，再刷新页面检查保留的记录。

```powershell
node --test --test-reporter=spec tests/middle/campaigns.cjs
```

| 游戏 | 关卡或委托 | 核对内容 |
| --- | ---: | --- |
| 给魔王挑装备 | 18 | 对手接过的装备、逐战体力和通关记录 |
| 流水小食堂 | 15 | 流向、余量和每位客人的份数 |
| 把世界调糊一点 | 18 | 从双镜河第 25 关开始，逐手核对变向后的地形 |
| 宝箱是诱饵 | 15 | 放置金币、触发落金、完成动画并记录结果 |
| 一笔修路 | 36 | 一笔通过每座钟表，普通路线和加送记录分开保存 |
| 姑苏寻物记 | 24 | 翻动画卷、先放飞蝴蝶、拿钥匙开锁，全程零手动换时 |

## 兼容检查

```powershell
node --test --test-concurrency=2 --test-reporter=spec tests/*.test.cjs
node tests/game-entry-browser.cjs
node tests/game-languages-browser.cjs --lobby
```

语言脚本还可接收一组游戏目录名，例如 `node tests/game-languages-browser.cjs one-road gusu-hidden-objects`。入口脚本用 `BROWSER_CHANNEL` 指定浏览器，默认为 Chrome。触摸与尺寸均为浏览器模拟。检查页面可见文字和控件布局时，画布内的文字仍需结合截图核对。
