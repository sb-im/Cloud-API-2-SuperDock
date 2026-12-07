# 变更清单与来源

本次在 feature/superdock-v1.1.0 增加根 database/，基线为原始 50089b1（官方v1.1.0 / 705c73f）。沿用官方devkit结构；本笔不改Java、Vue、原DDL或SDK库，已有后端改动见[后端审计](../docs/backend/04-audit.md)。

| 内容 | 本次处理 |
|---|---|
| 三型号 × 两引擎登记 | 6份SQL，仅将首行现场/实例注释改为通用目标说明；SQL语句不变 |
| 三型号 × 两引擎回滚 | 6份SQL原样导入，默认关闭 |
| 两引擎verify.sql | 2份只读SQL原样导入 |
| MySQL schema-audit.sql | 1份只读SQL原样导入，不执行ALTER |
| 原始初始化与持久化 | 复用devkit原路径，7文件对照保持一致 |
| 来源与校验 | 保留原始SHA及当前SHA；校验实际Git来源、注释之外SQL逐字节一致，并适配当前8处后端增量清单 |
| 隔离工具 | 限定本机Unix Docker，不自动拉镜像；失败重跑清除旧通过记录，避免误用历史结果 |
| 说明与AI规则 | 更新当前分支、依赖、执行归属和验收边界；TAS按[独立提交](../deploy/tas-mapping/README.md)交付 |

数据库材料迁入来源为70e8989。14份登记/回滚/核对SQL可追溯到bca6b4f，schema-audit来自9961d04。[来源清单](validation/imported-files.json)记录每文件source_commit/source_path/source_sha256、当前sha256及变化原因。6份注释修改标为content_changed=true和comment_only，另外9份保持false；不把去标识后的文件称为原样导入。

这些脚本不接入Flyway/Liquibase、Spring SQL初始化或容器初始化目录。只有运行环境缺少且需要某型号时才执行对应登记，不创建设备或账号。数据库登记不能替代TAS模型安装、映射、后端补查开关或前端能力上报。

[原因](RATIONALE.md) · [执行与回滚](RUNBOOK.md) · [验证](validation/readme.md)
