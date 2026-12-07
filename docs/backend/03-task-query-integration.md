# 03 — 可选接入任务查询并保留 v1.1.0 默认行为

## 原版与迁移决策

原版 SdkFlightTaskQueryService 从 DeviceQueryService 过滤网关，缓存30秒，再调用原 FlightTaskModule 查询任务。旧审核分支70e8989无条件注入拓扑补查：这会使普通 SDK 部署也要求额外 HTTP 认证和接口可用，与 v1.1.0 中认证头可选的约定不一致。

本次保留补查能力，新增显式开关；默认不启用，维持原版设备发现。只在 sdk 模式且明确启用时创建 SuperDockTaskAirports。没有引入独立鉴权服务，也没有修改 SDK/JNI、账号体系或任务下发协议。

## 启用与调用链

需要该兼容功能的部署在 Spring 配置中设置：

```properties
fh.skeleton.feature.dashboard.superdock-task-discovery-enabled=true
```

并使用现有 fh.skeleton.sdk.real.address、port、http-auth-header-key、http-auth-header-value。开关只选择已实现的服务逻辑，不登记数据库型号，也不保证拓扑接口权限。未配置身份时，启用后的查询会明确失败；不要把生产值提交到仓库。关闭开关并重启应用可恢复原版发现路径。

sdk 模式装配 → 可选读取器 → SDK网关集合与补查SN按顺序去重合并 → 原 FlightTaskModule。原生机场和离线机场保留，成功的合并结果沿用30秒缓存；失败不写缓存，下次调用可重试。SDK任务模块不可用时不会发起补查。保留原公共双参数构造，已有调用仍使用空补充来源。

影响任务汇总、分页列表、任务名称检查；以明确SN查询冲突窗口的接口仍使用传入SN，不需要先做全机场补查。机场名称查不到时沿用原版回退，不声称补查同时补齐设备详情。

## 审计边界

- 缓存是原版按请求刷新，不是后台监听器，也不是直播能力动态刷新。
- 缓存刷新没有新增并发合并，多个过期请求仍可能并行补查；每次补查各有15秒预算。
- 开启时拓扑失败会影响当次聚合查询，不能静默返回部分任务掩盖缺失。关闭开关不会修复原 SDK 遗漏的问题。
- 保留原服务身份语义；目标环境需确认拓扑授权范围和任务 SDK workspace 一致。没有验证多租户隔离，也没有新增越权入口。
- 数据库型号登记、TAS物模型、平台接口认证与 Java truststore 是独立部署前提。本后端提交时数据库/TAS尚待迁入；现已补齐仓库配套，当前进度见[集成说明](../../deploy/INTEGRATION.md)，仍不等于完整生产验收。

## 本次验证

2026-12-07（Asia/Hong_Kong），Java17、本机离线 Maven：

```sh
mvn -B -o -f devkit/skeleton/pom.xml -pl feature/feature-dashboard -am test
mvn -B -o -f devkit/skeleton/pom.xml -Psdk-real -DskipTests package
```

相关完整回归527项通过：kernel-spi62、feature-device63、feature-user99、dashboard303，失败/错误/跳过均0。包含读取器43项、任务查询31项、SDK装配4项，及原版任务冲突、任务指令、控制器等回归。第一轮新增测试误用了分页DTO字段名，修正为原版totalCount后重跑通过，属于测试接入错误，不是原版缺陷。

完整sdk-real构建15个reactor项目成功（含Parent/BOM）。打包跳过测试，不冒充其他模块的测试结果；未启动平台、访问真实设备或执行生产数据库。合成HTTP、Mock SDK和嵌入式测试数据库均为本机隔离测试。

## 回滚

撤销本提交可恢复原装配和查询实现，上一笔独立读取器保留但不会被使用。运行时也可先关闭开关恢复原发现行为。不会修改数据库、TAS、前端或设备状态。

[后端索引](README.md) · [读取器边界](02-topology-discovery.md)
