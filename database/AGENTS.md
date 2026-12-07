# 数据库任务规则

沿用[根约定](../AGENTS.md)。先读[AI接手指南](AI-HANDOFF.md)、[目录](readme.md)、[理由](RATIONALE.md)、[调用逻辑](LOGIC.md)、[执行说明](RUNBOOK.md)和[验证边界](validation/readme.md)。

- Skeleton 版本 v1.1.0 不能证明所接 PaaS 服务的数据库版本。三个 MySQL 型号库与 PostgreSQL 直播库须按目标环境核对；不对同名 MySQL 直播库执行 PostgreSQL 脚本。
- 3-88104-0 / 3-88105-0 / 3-88106-0 是真实机场型号键，不是设备 SN。TAS category=rc 与业务 class=airport 是不同层的枚举，不能凭中文名称统一。
- 只为实际需要且缺少的型号登记。已有行不覆盖；同键异值要先形成修复方案，不能改为无条件 upsert。
- 登记、只读检查、回滚各自分开。MySQL 内部有分段事务，两种引擎没有跨库原子性；失败后依据执行记录恢复。
- 回滚默认关闭。执行前保存完整目标行快照，明确每个库每个型号的新增归属；匹配字段相同不能证明该行由本次创建。禁止用整份回滚脚本删除混合的新旧行。
- schema-audit.sql 只检查。原始 SQL 漏 password_version 和飞行区域显式 DDL，不等于生产缺列；应用 FH_DDL_AUTO 默认 update，sql.init.mode=never。先查实际表结构再设计迁移。
- 不新增无依据的 TTS/FPV 表、账号或设备数据，不将 validation 中最小测试表作为生产建表脚本。
- SQL 修改后更新来源、验证和说明，不能继续声明 content_changed=false。隔离通过不是生产验收；保留并发、真实约束与权限的限制。
- 本目录不接入 docker-entrypoint-initdb.d、Spring SQL 初始化或 Flyway 自动扫描；当前只有人工按环境选择的脚本。
