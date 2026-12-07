# mysql 脚本

[返回数据库入口](../readme.md)。执行前阅读[RUNBOOK](../RUNBOOK.md)。

| 文件 | 用途 |
|---|---|
| [register-s25m4.sql](register-s25m4.sql) | 按需登记S25M4，已有键不覆盖 |
| [register-s25m400.sql](register-s25m400.sql) | 按需登记S25M400，已有键不覆盖 |
| [register-s25m400s.sql](register-s25m400s.sql) | 按需登记S25M400S，已有键不覆盖 |
| [verify.sql](verify.sql) | 只读输出简要型号字段，不是完整行快照 |
| [schema-audit.sql](schema-audit.sql) | 对客户端已选择的Skeleton库只读审计，不ALTER |
| [rollback/](rollback/readme.md) | 默认关闭回滚，仅用于有归属证据的新增行 |
| readme.md | 本目录入口 |
