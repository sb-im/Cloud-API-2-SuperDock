# 执行、检查与回滚

本轮交付为本地审核包，**未执行生产修改**。先阅读[理由](RATIONALE.md)，用[执行记录模板](EXECUTION-RECORD.template.md)列明目标环境、所需型号、各库现状和逐事务结果。

88105 的字段对照、TAS 配套与分层验收见 [S25M400 专项](S25M400.md)，本页仍为通用执行和回滚规则。

## 1. 确认目标

| 目的 | 产品/目标 | 文件 |
|---|---|---|
| Demo结构审计 | MySQL，FH_DB_URL所指schema | mysql/schema-audit.sql |
| 机场型号登记 | MySQL：ThingAccessService、pf_device_service、es310_management_service | mysql/register-型号.sql |
| 直播型号登记 | PostgreSQL：pf_live_service数据库及实际表schema/search_path | postgresql/register-型号.sql |

先核对实际产品版本、表字段、唯一约束、触发器/外键、权限和备份恢复方式。Skeleton v1.1.0版本号不能代替这些检查。脚本中的库名不代表当前连接已经正确；同名MySQL pf_live_service不是本批PostgreSQL目标。

## 2. 执行前检查

- 只选择实际接入的型号。运行两个引擎的verify.sql查看简要字段，另外保存**完整目标行及不存在状态**的执行前快照；快照含业务环境信息，放受控运维存储，不提交本仓库。verify输出不是完整备份。
- 已有且一致则保留；已有同键异值先停止该型号的登记，评审差异修复。三种型号不要求一次全部登记。
- 对Demo库先通过客户端选中schema，确认SELECT DATABASE()不是NULL、确为FH_DB_URL目标，再运行schema-audit.sql。审计不修复；全字段清单应与实体核对。
- 官方初始化位于[01-init.sql](../devkit/skeleton/deploy-init-sql/01-init.sql)，仅按原安装方案使用。现有库不要盲目重复初始化；本批不把它与平台登记混合执行。

## 3. 按型号执行与核对

例如现场需要S25M400（3-88105-0）：核对后选择[MySQL登记](mysql/register-s25m400.sql)，再另连正确直播库选择[PostgreSQL登记](postgresql/register-s25m400.sql)。S25M400S使用s25m400s文件，不能仅凭“搭载M400”认定机场型号。

- 使用数据库客户端的遇错停止模式，PostgreSQL启用ON_ERROR_STOP；MySQL不要使用--force继续错误。连接凭据使用受控配置，不写入命令示例或Git。
- MySQL脚本内有TAS和业务目录两个提交段；PostgreSQL为独立事务。逐段记录成功/失败，不能宣称跨库自动回滚。只执行经审核的登记文件，不批量执行文件夹。
- 分别重跑verify.sql，并对比完整目标行，确认新增行与脚本预期一致、旧行保持原值。脚本退出成功不代表所有字段正确。
- 数据库核对后另行检查服务读取、缓存、真实设备拓扑/能力及SDK列表；缓存是否需刷新按目标服务版本确认，不把重启所有服务当作固定步骤。前端/FPV/TTS联调不属于SQL通过的证明。
- 本分支的后端拓扑补查默认关闭；需要该能力时按[后端说明](../docs/backend/03-task-query-integration.md)显式启用，并验证与任务SDK相同的授权范围，SQL登记不会自动启用。

## 4. 回滚

只撤销有执行前快照证明为**本次新增且无业务依赖**的行。同值匹配不能证明新增归属。若一个型号在部分库原已存在、部分库本次新增，必须按库逐行制定回退，**不可直接对整份回滚文件启用**。

- MySQL文件内SET @superdock_rollback_confirmed=0默认关闭。只有目标范围全部满足回滚条件时，在本次受控执行副本改为1；事先SET变量会被文件内0覆盖。
- PostgreSQL默认关闭；仅对符合条件的目标，在**同一连接**先SET superdock.rollback_confirmed='yes'再执行对应文件；完成后RESET superdock.rollback_confirmed或断开连接。
- 外键/业务依赖错误时停止，不删除业务记录绕过约束。按快照核对其他型号及既有数据不受影响。

## 5. 结构迁移的后续条件

如果实际Skeleton库缺password_version或t_flight_area，先保存实际DDL、实体字段/类型、数据规模和当前FH_DDL_AUTO值，再另写明确升级/回退方案。不能从本包的三个审计字段推导出整个schema完整；不能直接发布validation夹具建表SQL。
