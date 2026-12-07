# 01 — 任务冲突时间窗口的异常输入防护

## 原版问题与必要性

基于本仓库原始 v1.1.0 提交 `50089b1dc18e5e22f04291b25dcf7e869ed7371e`。原版 `FlightTaskConflicts.resolveEndAt` 将航线时长直接转为 long 再与开始时间累加，未约束负数、正无穷和极大值，结果可能缩短任务占用窗口或溢出回绕。该逻辑仍存在于本次起点，修复没有被 v1.1.0 覆盖。

例如开始时间为 1000 秒、无显式结束时间、时长为 -300 秒，原版算出 800 秒；修复后按未知时长处理，加原有 100 秒准备时间得到 1100 秒。正常时长与有效显式结束时间的优先级保持不变。

## 首笔增量与来源

只修改 dashboard 下 `spi/FlightTaskConflicts.java` 及对应测试。NaN、负值（含负无穷）按 0 秒处理；正无穷、超长时长限制到 86400 秒；普通正数仍截断小数秒。相加溢出时饱和到 Long.MAX_VALUE。24 小时是异常输入上界，不是实际飞行续航承诺。

两文件直接来源于此前单独审核的 `ac9484ecd652adc9128262cfbe83b46bf506066e`，本轮按字节复核一致。此前来源记录指向 DJI 后续修复 `fd679f89301295e3c2085a90dac1d5750cfa563d`；其官方核验是历史证据，本轮未重新访问上游，也没有导入该提交的其他文件。该修复是通用后端修复，不是 SuperDock 型号适配。

| 文件 | v1.1.0 原始 Git blob | 首笔提交 SHA256 |
|---|---|---|
| FlightTaskConflicts.java | `ef7d3f6d55fa831aeb5c510c1bcdf03d5237a500` | `5d90b339414efcb65e4c0c9aefc5b26568a9ea5c90eaf7f7c052850a48a6fdf5` |
| FlightTaskConflictsTest.java | `041d2a53821a9ca9f91c6e424338a9ae4fe708a3` | `41210479050a55735524a903b554a2baa1a49c4972e84ca2e43ffe841b2f79c0` |

路径前缀分别是 `devkit/skeleton/feature/feature-dashboard/src/main/java/com/dji/fh/feature/dashboard/spi/` 与 `src/test/java/com/dji/fh/feature/dashboard/spi/`。

## 本次实测

2026-12-07，Asia/Hong_Kong，Java 17 / Maven 3.9.12，本地离线依赖缓存。从仓库根目录运行（先将 JAVA_HOME 指向本机 JDK 17）：

```sh
mvn -B -o -f devkit/skeleton/pom.xml -pl feature/feature-dashboard -am -Dtest=FlightTaskConflictsTest -Dsurefire.failIfNoSpecifiedTests=false test
```

57 项测试通过，失败/错误/跳过均为 0；覆盖异常时长、显式结束时间、正常小数截断、窗口冲突和加法溢出。相关依赖模块编译成功，但命令仅选择该测试类，不能称为全模块回归。

首次执行 clean test 因离线缓存缺少 clean 插件依赖失败，未进入测试。确认相关 target 目录均不存在后，使用上述 test 命令从源文件编译并通过；未为此修改依赖或 POM。

没有数据库、TAS、前端或设备控制变化；没有运行平台启动、真实设备或生产验证。原版其他源码与 SDK 保持不变。

## 回滚与审核

本次提交直接以原始 50089b1 为父提交。可用 `git show HEAD` 查看完整首笔增量，或 `git diff 50089b1 HEAD -- devkit/skeleton` 只看源码。

撤销本提交可恢复原行为及移除本次说明；若后续说明已引用此记录，应保留必要历史并仅反向修改两处源码。本次没有数据库或部署状态需要回滚。

[返回迁移清单](../README.md)

后续后端审计发现原注释把正无穷描述为0秒，与实现和已有测试不符；现已仅修正该注释及“不取整”的措辞，运行逻辑不变。上表保留首笔来源快照，当前文件哈希见 [审计清单](audit-result.json)。
