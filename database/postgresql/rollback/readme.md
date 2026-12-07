# postgresql 回滚

[返回](../readme.md)。三个脚本均默认关闭；完整条件见[RUNBOOK](../../RUNBOOK.md)。必须证明各行本次新增且无业务依赖，不能因为字段匹配就删行。

| 文件 | 用途 |
|---|---|
| [s25m4.sql](s25m4.sql) | 有条件撤销S25M4登记 |
| [s25m400.sql](s25m400.sql) | 有条件撤销S25M400登记 |
| [s25m400s.sql](s25m400s.sql) | 有条件撤销S25M400S登记 |
| readme.md | 本目录入口 |
