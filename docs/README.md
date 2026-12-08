# v1.1.0 逐项适配记录

本分支从原始 `50089b1` 新建；Java/Vue 均保留官方目录。旧审核分支的实现用于差异参考，后续每项都重新核对原版接口、必要性及测试，不能把整个旧分支直接合并进来。

2026-12-07（Asia/Hong_Kong）起逐项迁入；进度见[后端索引](backend/README.md)。以下待办是完整迁移范围，不代表已经实现；一个清单项可以继续拆成多个独立提交。

| 顺序 | 内容 | 当前状态 |
|---|---|---|
| 01 | 后端任务冲突时长与溢出防护 | [本次完成](backend/01-task-conflicts.md) |
| 02 | 数据库原始来源、增量 SQL、原因及隔离验证 | [已纳入](../database/readme.md)，18项隔离验证通过 |
| 03 | 三型号 TAS 映射及数据库关联说明 | [已纳入](../deploy/tas-mapping/README.md)，与SQL/后端型号一致 |
| 04 | 后端任务机场补查、三型号及空拓扑处理 | 读取器及可选SDK接入完成；见[后端索引](backend/README.md) |
| 05 | 前端设备发现、分页与选择重试 | [已完成](frontend/01-device-discovery.md) |
| 06 | 驾驶舱真实机型入口与通用资源配置 | [已完成](frontend/02-cockpit-entry.md)，静态包部署另列 |
| 07 | 任务地图机场定位、航线预览 | [机场定位](frontend/03-task-device-location.md)与[航线预览](frontend/03a-task-wayline-preview.md)已完成 |
| 08 | 同源底图、偏好迁移、高程认证 | 待分别迁入 |
| 09 | 地图初始化归属、地形开关、无效坐标过滤 | 待分别迁入 |
| 10 | 双语基础与业务页面翻译 | 待按页面/模块拆分迁入 |
| 11 | 机场上报镜位与迟到响应处理 | [前端已迁入](frontend/05-dock-camera-positions.md)，代理/设备验收待完成 |
| 12 | 驾驶舱固定版本、覆盖构建与依赖清单 | [静态基线已固定](frontend/06-cockpit-build.md)，v1.1.0运行兼容待验 |
| 13 | M400 FPV、双路选择、动态能力与入口缓存 | [入口缓存](frontend/02a-cockpit-entry-cache.md)和[FPV能力适配](frontend/06a-cockpit-fpv.md)已迁入；[双路选择已迁入](frontend/06c-live-selection.md)，真实播放待验 |
| 14 | 辅助画面飞行阶段与高度策略 | [M4E策略已迁入](frontend/06b-assist-phase.md)，20项离线回归通过，设备验收待完成 |
| 15 | 原版 TTS 面板、参数保持及设置交互 | [三阶段已迁入](frontend/06f-tts-settings.md)，离线回归通过，设备/资源API验收待完成 |
| 16 | 总体校验、AI 接手说明及运行差异审计 | [后端差异审计完成](backend/04-audit.md)；其他部分及运行验收待后续 |

迁移完成需要覆盖上述功能及其必要说明、测试和通用配置。生产验收另列；不导入现场信息、旧整包目录、已排除鉴权桥或未请求的电池仓面板。

每项文档包含原版行为、为何需要改、具体来源、变化范围、实际验证、限制及回滚。后端、数据库和TAS映射配套已纳入；实施顺序见[集成说明](../deploy/INTEGRATION.md)，生产验收另列。

## 内部来源（外部无法核对）

各项说明里的“旧交付”“旧审核”“旧审核分支”指内部仓库中的早期版本，它们不在本仓库。对应的提交号只保留在下列机器清单的 `source_commit` 等字段里，供内部追溯：

- [后端审计清单](backend/audit-result.json)、[前端来源清单](frontend/source-changes.json)
- [驾驶舱来源清单](../cockpit/source-changes.json)、[驾驶舱构建清单](../cockpit/manifest.json)
- [SQL来源清单](../database/validation/imported-files.json)、[持久化对照](../database/validation/persistence-comparison.json)

从本仓库可以核对的：

- 相对官方基线的全部差异：`git diff 50089b1 HEAD`。
- 每个改动文件的当前哈希与清单一致，`devkit/` 下没有未登记的改动：`python3 database/validation/verify-package.py`。
- 各项说明里的构建和测试可以重跑。

从本仓库无法核对的：清单中“与内部来源逐字节相同”或“相对内部来源仅注释不同”的结论。校验脚本遇到这些提交时输出 `SKIP`，不算通过。持有内部仓库的维护者可加 `--require-sources` 复核。
