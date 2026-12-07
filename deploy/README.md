# 部署配套

[返回仓库入口](../README.md)。本目录当前只收录[TAS型号映射](tas-mapping/README.md)及[配套实施顺序](INTEGRATION.md)，不是完整生产部署包。

| 文件或目录 | 用途 |
|---|---|
| [tas-mapping/](tas-mapping/README.md) | 三种真实SuperDock型号的映射片段、合并/验证/回滚条件 |
| [INTEGRATION.md](INTEGRATION.md) | 数据库→TAS→后端开关的执行、验收与回退关系 |
| README.md | 当前目录范围与提交约定 |

后续若整理网关、鉴权或资源发布，按对应任务单独审查。个人信息、真实账号/密码/Token、许可证/私钥、业务数据及原始日志不提交；实际地址、设备SN、项目ID和个人本机路径默认使用占位或留在受控环境。不要直接复制整份生产ConfigMap、Secret或备份。
