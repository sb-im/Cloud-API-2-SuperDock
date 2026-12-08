# SuperDock 数据库增量审核包（基于 Skeleton v1.1.0）

日期：2026-12-07，Asia/Hong_Kong。位置为**仓库根目录 `database/`**，与官方 `devkit/` 并列。本包只整理待选用的数据库增量，不自动安装或连接生产。

## 放置和执行边界

- 官方原始分支：`baseline/original-skeleton-v1.1.0`，提交 `50089b1`；当前集成分支：`feature/superdock-v1.1.0`。
- `devkit/skeleton/deploy-init-sql/01-init.sql` 保持原样；增量不塞进该目录，也不复制一套有歧义的原始建表脚本。
- 仓库文件的位置不是数据库连接目标。MySQL 登记访问三个平台 schema；PostgreSQL 登记需另连 `pf_live_service`；Skeleton 管理库按 `FH_DB_URL` 选择。
- 只选现场所需型号。S25M4=`3-88104-0`，S25M400=`3-88105-0`，S25M400S=`3-88106-0`；它们是机场型号，不是 M400 飞机型号或设备 SN。

## 文件入口

| 文件或目录 | 内容 |
|---|---|
| [GUIDE.md](GUIDE.md) | 入门说明：解决什么、是否与你有关、能信到什么程度、执行前要核对什么 |
| [AI-HANDOFF.md](AI-HANDOFF.md) | AI接手顺序、当前状态、按证据选择动作及交付要求 |
| [RATIONALE.md](RATIONALE.md) | 为什么修改、何时不需要修改、哪些能力不由数据库决定 |
| [LOGIC.md](LOGIC.md) | v1.1.0 持久化代码、配置和平台库职责 |
| [CHANGES.md](CHANGES.md) | 相对原始基线的增量与来源 |
| [S25M400.md](S25M400.md) | 88105 四处登记、两个 TAS 键、实施顺序与验收边界 |
| [RUNBOOK.md](RUNBOOK.md) | 预检、选择、执行、核对和回滚顺序 |
| [EXECUTION-RECORD.template.md](EXECUTION-RECORD.template.md) | 每环境每库的执行前后记录模板，不含连接凭据 |
| [mysql/](mysql/readme.md) | 三型号登记、只读型号检查/结构审计、默认关闭回滚 |
| [postgresql/](postgresql/readme.md) | 直播库三型号登记、只读检查、默认关闭回滚 |
| [validation/](validation/readme.md) | 来源哈希、版本对照、本地验证工具与结果 |
| [AGENTS.md](AGENTS.md) / [CLAUDE.md](CLAUDE.md) | AI 阅读和修改约定 |
| readme.md | 本目录入口 |

第一次接触先读入门说明，再读理由和执行说明，然后审核单个型号对应脚本。不要将目录中所有 SQL 批量执行。本包没有整库 dump、业务账号、设备绑定或自动执行入口。
