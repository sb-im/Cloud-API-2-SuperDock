# 前端逐项迁移

以原始v1.1.0 / 50089b1为基础，修改devkit/skeleton/web；不使用根frontend遗留目录作为主源码。每项单独审计、测试并提交。各项说明中“内部旧审核”“旧交付”的含义见[内部来源](../README.md#内部来源外部无法核对)。

| 顺序 | 内容 | 状态 |
|---|---|---|
| 01 | 任务、驾驶舱及直播列表的设备发现与选择 | [已完成](01-device-discovery.md) |
| 02 | 驾驶舱真实机型入口与同源资源配置 | [已完成](02-cockpit-entry.md) |
| 02a | 适配驾驶舱 HTML 入口缓存 | [已完成](02a-cockpit-entry-cache.md) |
| 03 | 任务地图机场定位 | [已完成](03-task-device-location.md) |
| 03a | 任务航线平面预览 | [已完成](03a-task-wayline-preview.md) |
| 04 | 底图、高程认证与地图初始化修复 | 待分别迁入 |
| 05 | 机场上报镜位 | [前端已迁入](05-dock-camera-positions.md)，代理/设备验收待完成 |
| 05a | 双语基础与页面文案 | 本轮未选，待迁入 |
| 06 | 驾驶舱固定依赖与覆盖构建 | [已整理](06-cockpit-build.md)，运行依赖与兼容验收另列 |
| 06a | M400 FPV能力适配 | [已迁入](06a-cockpit-fpv.md)，设备播放待验 |
| 06b | M4E辅助画面阶段与动态能力 | [已迁入](06b-assist-phase.md)，高度口径/现场待验 |
| 06c | 按上报容量双路选择 | [已迁入](06c-live-selection.md)，设备并播待验 |
| 06d | 原版TTS文本入口及协议 | [已迁入](06d-tts-text.md)，资源API/听音待验 |
| 06e | TTS上报参数保持 | [已迁入](06e-tts-parameters.md) |
| 06f | 原版设置子页及播放确认 | [已迁入](06f-tts-settings.md)，实际听音/资源API待验 |

[逐文件清单](source-changes.json)保留原始blob、参考提交、当前哈希及理由；不扩大后端旧审计的时间点结论。当前没有部署或浏览器/设备联调。

[返回总清单](../README.md)

本次用户选定的3/4/5/6范围已逐项提交，实际检查汇总见[selected-steps-result.json](selected-steps-result.json)。地图剩余修复、双语和PSDK新增兼容任务没有混入本轮。
