# 存档边界回归样本

`stack-village-4.json` 和 `stack-village-5.json` 是独立规则审查提供的原始反例，逐字节复制自项目只读参考目录 `.artifacts/trending-20-2026-12/save-boundary-repros/`。

两个样本仅把首张卡的 `type` 分别改成 `["meadow"]` 和 `[["meadow"]]`，此前会因 JavaScript 属性键的隐式转换被误接收。规则测试和真实浏览器恢复测试直接读取这些固定样本；测试不依赖共享 `.artifacts` 目录，原始参考文件没有改动。
