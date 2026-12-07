# 驾驶舱隔离回归

- adapter-before.js / adapter.cjs：历史能力对照、原生和真实机型FPV、禁用开关、错误版本拒绝；外部vendor指纹必须匹配。
- assist-phase.cjs：从实际构建脚本提取辅助阶段和迟到能力逻辑，包含低空边界及机型范围。
- test-policy.cjs / test-shared-draft.cjs：真实容量最多双路、3/4候选、共享选择及失效选择处理。
- tts-text.cjs / tts-parameters.cjs：原面板/协议/摘要与上报参数保持。
- tts-controller.cjs：设置和播放分离、回执/进度、错误、取消、停止竞争及并发控制。
- tts-settings-readiness.cjs：未上报参数不能进入猜测默认值的设置页。

从仓库根执行python3 tools/test-cockpit.py；完整适配器测试需要PAAS_VENDOR_DIR和--require-vendor。输出仅在忽略的dist目录；测试均为VM/本地数据，不下发设备指令。管理Vue入口缓存另由web测试验证，不重引入旧public缓存脚本。

[驾驶舱说明](../README.md)
