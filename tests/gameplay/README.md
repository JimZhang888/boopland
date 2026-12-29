# 新玩法回归

在项目根目录运行。测试按游戏目录名定位，用例不依赖当前大厅名次或分数。

## 规则与求解器

以下四个文件使用 Node.js 内置测试框架，覆盖新规则、边界状态、可解性及原存档兼容。也可运行完整的 `tests/*.test.cjs`。

```sh
node --test tests/gameplay-variants.test.cjs tests/expedition-decisions.test.cjs tests/arcade-decisions.test.cjs tests/puzzle-supplements.test.cjs
```

## 浏览器与输入

本组测试使用 Node.js 24、Chrome 和 `playwright-core`。如果模块装在项目以外，可把 `PLAYWRIGHT_CORE` 设为该模块目录的绝对路径。游戏运行无需这些测试依赖。

```sh
node --test --test-concurrency=2 --test-reporter=spec tests/gameplay/*.browser.cjs
node --test --test-name-pattern="tiny-factory" tests/gameplay/expeditions.browser.cjs
```

| 文件 | 覆盖示例 |
| --- | --- |
| `planning.browser.cjs` | 长按试拆、换牌、回放接管、移动目标、连锁改向 |
| `challenges.browser.cjs` | 变奏夜、预排航程、每日残局、失招复练、单向阀 |
| `variants.browser.cjs` | 新关卡、转向钻头、单向环线、投掷穿门、电脑八球 |
| `expeditions.browser.cjs` | 双线合单、换位互护、同屏双人、独立题册、动物船键盘选座 |

- `CHROME_CHANNEL` 默认是 `chrome`，可切换到已安装的 Chromium 通道。
- `planning` 和 `variants` 支持 `GAME_LANG=en`。`variants` 默认跑触屏和桌面，`UI_MODE=mobile` 只跑手机，`UI_MODE=tiny` 检查短横屏与小竖屏。
- 需要截图时将 `SHOTS` 设为输出目录。`planning`、`variants` 和 `expeditions` 会在指定的操作点截图。

浏览器用例使用独立上下文。有的用例直接从标题页开始，有的预置存档或在隔离标签页内注入局面，以便稳定复现残局、暂停和恢复。求解器与模拟输入覆盖规则及状态变化，无法代替真人操作手感、长线平衡与实体设备测试。
