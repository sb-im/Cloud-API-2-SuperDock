# 官方 Cloud API 2 管理 Demo（skeleton）完整原始版 v1.1.0

本分支 `baseline/original-skeleton-v1.1.0` 保存 DJI 官方管理 Demo v1.1.0 的完整原始内容，目录结构与官方一致，未做任何修改。

## 来源

- 官方仓库：https://github.com/dji-sdk/Cloud-API-2
- 版本：tag `v1.1.0`，提交 `705c73f48a77bb5120b28d73436d73594d289359`（2026-11-06）
- 导出方式：对该提交执行 `git archive`，路径保持官方原样
- 官方 `main` 在此之后还有 1 个提交（`fd679f8`，2026-11-12），未包含

## 内容

| 路径 | 说明 | 文件数 |
|---|---|---|
| `devkit/skeleton/` | 管理 Demo 本体：Spring Boot 后端（14 个 Maven 模块）、Vue 3 前端（`web/`）、部署示例、文档 | 764 |
| `devkit/config/` | 配套的 Maven `settings.xml` 与 `checkstyle.xml` | 2 |
| `devkit/libs/` | 私有 SDK `flight-hub-sdk-3.3.7.jar`，分 `amd64/`（约 37 MB）和 `arm64/`（约 41 MB）两个包，以及说明 | 3 |
| `devkit/LICENSE`、`devkit/THIRD_PARTY_LICENSES.md` | 许可证与 SDK jar 内三方组件的再分发声明 | 2 |
| `README.md` | 本说明，唯一的非官方文件 | 1 |

官方仓库中的其他内容（`devkit/fov-demo`、`devkit/mcp`、`devkit/skills`、`devkit/knowledge`、`sdk/`、`docs/` 等）不属于管理 Demo，未包含。

## 校验

以下三个目录的 Git tree 哈希与官方提交中的完全相同，可用 `git rev-parse HEAD:<路径>` 复核：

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

## 已验证与未验证

2026-12-07 用同一批文件在临时目录（Linux x86_64、JDK 17、Maven 3.9.9、Node 20）验证：

- 前端 `npm ci && npm run build` 通过。
- 后端安装 `amd64` 的 SDK jar 后，`mvn clean package -Psdk-real -DskipTests` 14 个模块全部成功。
- 后端不安装 SDK jar 时，默认的 `mvn clean package -DskipTests` 在 `feature-media` 失败（找不到 `flight-hub-sdk`）。也就是说，即使只做默认构建，也要先按 `devkit/libs/README.md` 把 jar 装进本地 Maven 仓库。
- 未验证：后端启动运行、单元测试、SQL 执行、arm64 构建、Docker 镜像构建、真机联调。

## 相关分支

v1.0.0（提交 `79c6cc3`）以同样方式保存在分支 `baseline/original-skeleton-full`。该分支在本分支推送时只存在于本地，未推送到远端。
