# Cloud API 2 v1.1.0 — SuperDock 逐项适配

本分支 `feature/superdock-v1.1.0` 直接从原始 `baseline/original-skeleton-v1.1.0`（`50089b1`）建立，在官方目录内按功能增量修改。原始分支保持不变。

已完成任务冲突计算修复，已完成可选的后端任务机场补查与相关验证；详见[后端进度](docs/backend/README.md)。数据库配套见[database入口](database/readme.md)，第一次接触先读[数据库入门说明](database/GUIDE.md)，TAS与后端的衔接见[实施顺序](deploy/INTEGRATION.md)，前端已完成设备发现、驾驶舱入口/缓存与任务地图定位/预览，详细状态见[前端索引](docs/frontend/README.md)，机场镜位前端及独立驾驶舱FPV/双路/辅助阶段/TTS已按所选范围迁入；部署依赖和真实设备验收仍待完成。其余功能待逐项迁入。参见 [迁移清单与当前状态](docs/README.md) 和 [第一笔修改说明](docs/backend/01-task-conflicts.md)。

下面的来源、文件数和 tree 哈希描述原始基线，不代表修改后的 HEAD。

## 来源

- 官方仓库：https://github.com/dji-sdk/Cloud-API-2
- 版本：tag `v1.1.0`，提交 `705c73f48a77bb5120b28d73436d73594d289359`（2026-11-06）
- 导出方式：对该提交执行 `git archive`，路径保持官方原样
- 原始基线导出时记录的官方后续提交为 `fd679f8`（2026-11-12）；本分支仅回补其中任务冲突类及测试，其他内容未导入

## 内容

| 路径 | 说明 | 文件数 |
|---|---|---|
| `devkit/skeleton/` | 管理 Demo 本体：Spring Boot 后端（14 个 Maven 模块）、Vue 3 前端（`web/`）、部署示例、文档 | 764 |
| `devkit/config/` | 配套的 Maven `settings.xml` 与 `checkstyle.xml` | 2 |
| `devkit/libs/` | 私有 SDK `flight-hub-sdk-3.3.7.jar`，分 `amd64/`（约 37 MB）和 `arm64/`（约 41 MB）两个包，以及说明 | 3 |
| `devkit/LICENSE`、`devkit/THIRD_PARTY_LICENSES.md` | 许可证与 SDK jar 内三方组件的再分发声明 | 2 |
| `README.md` | 原始导出包的来源说明，后在本分支补充增量入口 | 1 |

官方仓库中的其他内容（`devkit/fov-demo`、`devkit/mcp`、`devkit/skills`、`devkit/knowledge`、`sdk/`、`docs/` 等）不属于管理 Demo，未包含。

## 校验

以下三个目录的 Git tree 哈希与官方提交中的完全相同，可用 `git rev-parse 50089b1:<路径>` 复核：

| 路径 | tree 哈希 |
|---|---|
| `devkit/skeleton` | `6914d3d282ec2d747563116cdf69a46fe69a3157` |
| `devkit/config` | `74e91b1fa3d339790650299978248c6ce9d4b44d` |
| `devkit/libs` | `5036a50b3cabbe40f63e404df39894b9002c25e0` |

SDK jar 的 SHA256 与 `devkit/libs/README.md` 中官方给出的值一致：

| 文件 | SHA256 |
|---|---|
| `devkit/libs/amd64/flight-hub-sdk-3.3.7.jar` | `44900f6a7fca585d87954d718915c80758d723edf6fed17ef9314631d05dea95` |
| `devkit/libs/arm64/flight-hub-sdk-3.3.7.jar` | `a2aedf159f9312029f2f82fcf4b18c27afd3a8eb52c2da7762a3cbefcd11066a` |

## 使用入口

- 总说明：`devkit/skeleton/README.md`
- 部署指南：`devkit/skeleton/docs/部署指南.md`
- 使用说明：`devkit/skeleton/docs/使用说明.md`，平台使用手册：`devkit/skeleton/docs/user-guide/使用说明文档.md`
- SDK 模式接入指南：`devkit/skeleton/docs/sdk-profile-integrator-guide.md`
- SDK jar 的架构选择与安装命令：`devkit/libs/README.md`

## 原始基线的历史验证（本分支验证见各项说明）

2026-12-07 用同一批文件在临时目录（Linux x86_64、JDK 17、Maven 3.9.9、Node 20）验证：

- 前端 `npm ci && npm run build` 通过。
- 后端安装 `amd64` 的 SDK jar 后，`mvn clean package -Psdk-real -DskipTests` 14 个模块全部成功。
- 后端不安装 SDK jar 时，默认的 `mvn clean package -DskipTests` 在 `feature-media` 失败（找不到 `flight-hub-sdk`）。也就是说，即使只做默认构建，也要先按 `devkit/libs/README.md` 把 jar 装进本地 Maven 仓库。
- 未验证：后端启动运行、单元测试、SQL 执行、arm64 构建、Docker 镜像构建、真机联调。

## 相关分支

官方 v1.0.0（官方提交 `79c6cc3`）没有保存在本仓库的远端；需要时可按同样方式从官方仓库导出。

各项说明中提到的“旧交付”“旧审核分支”是内部早期版本，不在本仓库，见[内部来源](docs/README.md#内部来源外部无法核对)。
