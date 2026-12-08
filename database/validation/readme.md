# 本地验证与来源

适用当前feature/superdock-v1.1.0，原始基线50089b1。此次新分支重新运行MySQL8.0.35/PostgreSQL15隔离验证，18项通过，临时容器已删除；没有访问生产数据库。结果UTC时间：`2026-12-07T15:46:32.970505+00:00`，以[result.json](result.json)为准。

| 文件 | 用途 |
|---|---|
| [imported-files.json](imported-files.json) | 15份SQL原始/当前哈希及修改性质；6份仅清理注释，9份原样 |
| [persistence-comparison.json](persistence-comparison.json) | v1.1.0七个持久化文件与之前审核版的来源对照 |
| [verify-package.py](verify-package.py) | 只读校验原始devkit及当前已声明的后端与前端变化、SQL哈希、索引、文档、三TAS映射和隔离结果；与内部来源的逐字节比对视来源提交是否存在而定，见下文 |
| [run-isolated.py](run-isolated.py) | 仅本机Unix Docker、无网络/无宿主端口、tmpfs临时数据库；不支持外部DSN，不自动拉镜像 |
| [result.json](result.json) | 本次18项检查、镜像ID、SQL/原DDL哈希与清理结果 |
| readme.md | 本目录入口与测试边界 |

从仓库根运行 `python3 database/validation/verify-package.py`。校验器同时核对[后端审计清单](../../docs/backend/audit-result.json)与[前端清单](../../docs/frontend/source-changes.json)，没有导入旧分支170项源码变化白名单；未声明的原始源码/模式变化、额外devkit文件或与记录哈希不符的SQL均失败。

**来源提交不在本仓库时的行为。** 各清单的source_commit是内部仓库的提交，本仓库没有。此时校验器照常核对当前文件哈希和清单自身的一致性，但以下比对无法执行，会逐类输出 `SKIP` 及数量：前端和驾驶舱文件与来源逐字节相同、SQL与来源相同或仅注释不同、TAS三份JSON与来源逐字节相同。SKIP不是通过，这些结论在本仓库中无法复核。持有内部仓库的维护者可运行 `python3 database/validation/verify-package.py --require-sources`，来源提交缺失即失败。来源提交存在但其中找不到对应文件时，始终失败。

SQL行为变动后先扩展来源与针对性检查，再运行 `python3 database/validation/run-isolated.py`。需预先具备本机mysql:8.0.35及postgres:15镜像；失败的重跑会先移除旧result，避免旧成功覆盖失败状态。

实际检查包括原始用户DDL重复执行/零账号、结构审计缺口、两引擎三型号登记/幂等、verify无写入、默认回滚不动作、逐型号启用回滚/重新登记，以及同键异值不覆盖/删除。MySQL和PostgreSQL夹具仅是脚本最低表契约，不是生产DDL。

真实平台schema、额外约束/权限、并发登记、跨服务恢复和现场链路尚待目标环境验证。回滚依赖执行前快照，测试不能证明历史同值行归属。此次未修改Java/Vue，没有重复其业务回归。

TAS三份JSON核对精确字段和值（来源提交存在时另核对与原始Git来源逐字节相同），并与两引擎登记SQL和后端支持型号集合对齐。静态通过不能证明目标服务已安装/加载物模型。

前端迁移若改变参考文件路径，清单可声明 `source_path`；参考提交存在时，校验器仍读取其中的真实对象并核对 SHA256 和 `source_content_changed`，当前路径的原始 blob、文件模式、内容及索引检查保持不变。该字段不是忽略来源检查的例外。
