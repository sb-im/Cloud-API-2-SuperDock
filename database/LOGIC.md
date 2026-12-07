# 数据库职责与调用逻辑

适用：本仓库 v1.1.0 / 50089b1。先读[改动理由](RATIONALE.md)；七个持久化文件的本轮对照见[证据](validation/persistence-comparison.json)。

## 管理 Demo 自有持久化

| 功能 | 调用/持久化路径 | 基线对比 |
|---|---|---|
| 用户注册、审批、角色和密码 | AuthController → UserService → UserRepository（Spring Data JPA）→ UserEntity → t_user | 本轮核对 v1.1.0 与上一审核版相同；本批不修改Java |
| 飞行区域 | FlightAreaController → FlightAreaService → FlightAreaRepository → FlightAreaEntity → t_flight_area | 本轮核对 v1.1.0 与上一审核版相同；本批不修改Java |
| 默认存储装配 | Spring DataSource优先；RepositoryAutoConfiguration在缺少DataSource时提供H2文件回退；通用JPA适配器供业务继承 | 沿用 v1.1.0 的已有装配，本批不修改Java |

源码位于 [feature-user](../devkit/skeleton/feature/feature-user/)、[feature-flight-area](../devkit/skeleton/feature/feature-flight-area/) 和 [kernel-impl/repository](../devkit/skeleton/kernel/kernel-impl/src/main/java/com/dji/fh/kernel/impl/repository/)。用户注册采用事务及唯一约束，密码经过编码存储；第一个用户赋admin/approved，后续按默认角色及pending状态登记，入口默认受注册开关限制。这些都是原始Demo已有逻辑。

应用 [application.yml](../devkit/skeleton/app/fh-skeleton-app/src/main/resources/application.yml) 使用 FH_DB_URL/FH_DB_USERNAME/FH_DB_PASSWORD 选择管理库。其应用级 FH_DDL_AUTO 默认update；内核低优先级默认none不能覆盖它。spring.sql.init.mode=never，所以classpath中的schema-user.sql不会默认自动执行。不要只看内核注释就判断当前应用不会自动改表。

原始用户SQL与实体**不是完整等价DDL**：实体已有password_version，两个原始SQL却没有该列；t_flight_area也没有对应显式初始化SQL。运行环境可能由Hibernate update补齐，但本轮未查询生产实际表结构，不能断言实际缺列。新增 [schema-audit.sql](mysql/schema-audit.sql) 只读报告这些情况，不自动ALTER/补表；这属于原始基线已有缺口，不伪装成已实施的数据库迁移。

## 原厂平台型号目录

| 服务/库 | 表 | 本批写入内容 |
|---|---|---|
| MySQL ThingAccessService | device_models | type、device_type/sub_type、category=rc、model等型号定义 |
| MySQL pf_device_service | device_model_enums | domain=3、type/sub_type、class=airport、name/develop_code |
| MySQL es310_management_service | device_model_enums | 同一机场型号的管理目录定义 |
| PostgreSQL pf_live_service | device_model_enums | 同一机场型号的直播目录定义 |

`rc`是TAS父设备分类，业务目录`airport`是机场分类，两者不应为了表面一致而随意改值。`3-8810x-0`是型号键，不是实际设备SN。这些表属于平台服务，Demo的UserRepository不会直接读写它们。

登记使用MySQL WHERE NOT EXISTS和PostgreSQL ON CONFLICT DO NOTHING：新增缺失型号，已有键保留原值。已有键字段不一致时不会自动修复，需读取verify结果核对。MySQL脚本分TAS事务与业务目录事务，PostgreSQL又在独立连接中提交，整个流程没有跨服务原子事务。

型号登记只是数据库目录步骤，还需TAS物模型/映射、设备实际上报和前后端能力识别配合；这些独立层的实现不塞入本次数据库提交。TTS/FPV/直播双选修复没有为管理Demo新增TTS或视频表。
