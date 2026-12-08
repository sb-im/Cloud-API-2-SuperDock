# 驾驶舱静态补丁

与管理Vue源码分开构建，输出是原厂驾驶舱的增量覆盖，不是完整PaaS发行包。基线取自内部旧交付中未加辅助阶段补丁的版本（来源提交只记录在manifest.json，不在本仓库，见[内部来源](../docs/README.md#内部来源外部无法核对)），SHA由manifest固定；不从运行服务下载，也不反编译SDK。依序执行patches中明确登记的补丁，基线不匹配立即停止。

运行 `python3 tools/build-cockpit.py`，输出到忽略的cockpit/dist。默认同源资源前缀/superdock，可用--asset-path修改；必须与管理端FH2_COCKPIT_ASSET_PATH一致。构建工具无发布、设备控制和联网行为。输出checksums只描述本次覆盖文件，不证明其余SDK资源齐全。

原厂paas.js、HTML引用的公共JS/CSS、解码器/wasm及Cesium等仍需从目标已有授权、相同版本静态服务提供。不可仅发布本目录而宣称完整部署；不内置连接地址、许可证或业务配置。补丁改变后须运行对应隔离测试及目标环境浏览器验收。回滚应使用上一套完整覆盖与匹配的依赖，不能混拼版本。

| 文件/目录 | 用途 |
|---|---|
| base/ | 固定版本主脚本与通用入口模板 |
| assets/ | 运行时真实机型能力适配器 |
| patches/ | 逐功能精确替换，匹配次数不符即失败 |
| tests/ | 不连接设备的回归 |
| vendor/ | 补丁所需第三方库及许可证 |
| manifest.json | 来源、基线哈希和补丁执行顺序 |
| dist/ | 本地构建结果，不提交 |

已逐项加入真实机型/M400 FPV、M4E辅助阶段、双路选择与原版TTS。运行python3 tools/test-cockpit.py；完整验证需PAAS_VENDOR_DIR及--require-vendor。隔离回归不等于设备播放验收。详见[前端索引](../docs/frontend/README.md)和[本次构建审核](../docs/frontend/06-cockpit-build.md)。

[source-changes.json](source-changes.json)记录静态源码/测试/工具来源及当前哈希；[TTS最终审核](../docs/frontend/06f-tts-settings.md)说明本次新增的停止竞争与参数就绪修复。覆盖包还依赖同版本原厂资源、资源API和通用反代，完整部署未由这些提交执行。
