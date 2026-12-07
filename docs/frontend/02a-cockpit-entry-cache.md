# 适配驾驶舱 HTML 入口缓存

日期：2026-12-08，Asia/Hong_Kong。适用：v1.1.0 管理 Vue 的适配驾驶舱入口；仅本地修改，未部署。

## 原因与基线

v1.1.0 没有针对可变驾驶舱 HTML 入口的缓存控制；发布新的入口后，整页刷新仍可能取到浏览器缓存的旧 HTML。本项只处理浏览器 fetch 链路，不替代服务端/CDN缓存策略或资源版本管理。

旧审核18161e9有 public/cockpit-entry-freshness.js 和 cockpit/tests/cache.cjs，但前者只读取 window.__FH_CONFIG__，无法使用仅来自 Vite 构建变量的自定义路径，且尾斜杠处理与应用配置不一致。因此没有原样拷贝静态脚本或整体 index.html，而是迁成 TypeScript 工具，在 useFH2Config 解析、规范化资源地址后安装，早于 paas.js 加载。

## 行为与文件

- src/utils/cockpitEntryFreshness.ts：只在适配文档安装一次；仅拦截同源、已选资源前缀下 uranus-cockpit-app/ 和 uranus-cockpit-app/index.html 的 GET。附加本次文档版本参数 entry_version，并设置 cache: no-store。
- src/composables/useFH2Config.ts：把实际使用的 address 传入工具。Vite 构建变量和容器运行时变量共用配置解析结果，原生模式不安装包装器。
- src/utils/cockpitEntryFreshness.test.ts：验证请求范围、方法覆盖、原有查询、Request头/credentials/signal、init选项、重复安装、同源限制、运行时与Vite配置优先级。useFH2CockpitAssets.test.ts 补充测试间 fetch 隔离。
- [source-changes.json](source-changes.json)：新工具和测试声明参考提交中的真实 source_path，并注明内容已改。校验器支持可选 source_path，从对应 Git 对象验证来源哈希；未声明则仍使用当前文件路径，不降低原版内容/模式/索引检查。

普通 API、原生驾驶舱、paas.js、带哈希的静态资源、外部源和非GET原样转发。已有查询保留，已有 entry_version 会更新；不追加设备编号、会话或部署地址。当前文档更换资源前缀时提示刷新，不叠加多个包装器。

## 验证与限制

本次缓存及配置45项定向测试通过，完整49文件433项回归、vue-tsc 与 Vite 构建通过；原有大分块提示仍存在。测试使用合成 URL 和 Mock fetch，无平台或设备请求。

适配静态包和 nginx 资源路径仍待单独迁入；本项不提供这些资源，不保证 SDK 内部额外缓存、Service Worker、CDN或后台代理缓存已清除。也不证明直播能解码、FPV按钮或TTS功能可用；真实平台刷新前后资源版本及播放验收待执行。

## 继续维护与回滚

先读 [机型入口说明](02-cockpit-entry.md) 和 [前端索引](README.md)。不要扩大包装范围到所有 fetch 或禁用静态大资源缓存；若 SDK 更换入口加载方式，应基于新版本实际请求重新验证。

可独立 revert 本缓存提交，机型入口配置仍保留。恢复原 fetch 缓存行为后需整页刷新。未修改数据库、TAS、服务端或线上资源。
