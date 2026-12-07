# v1.1.0 增量适配约定

- 先读根 README.md、docs/README.md，以及目标源码目录的 AGENTS.md。
- 唯一源码基线为 baseline/original-skeleton-v1.1.0（50089b1dc18e5e22f04291b25dcf7e869ed7371e）。工作分支为 feature/superdock-v1.1.0；不修改原始基线分支。
- 后端在 devkit/skeleton，Vue 在 devkit/skeleton/web。旧交付仅供功能参考，不导入旧 backend/frontend 目录，不整体合并旧审核分支。
- 每项先核对 v1.1.0 原实现：已有能力不重复添加；缺失或缺陷按当前接口做最小修改。按独立行为提交代码、必要测试、原因/来源/验证/限制/回滚说明，并更新 docs/README.md 清单。
- 原始源码、历史验证、本次实测及待验证项必须区分。构建通过、分支祖先和哈希一致都不能替代行为或真实环境验收。驾驶舱静态包需要独立声明版本与依赖。
- 使用合成测试数据和通用配置。不提交现场地址、设备编号、连接信息、个人路径、凭据、许可证内容或原始运行日志；不恢复已排除的独立鉴权桥。
- 只选择性暂存本批文件；提交前检查相对基线的完整差异、git diff --cached --check，运行与行为相关的测试。保留用户未跟踪内容。
- 用户已授权前后端、数据库及TAS配套逐项本地提交；不推送或部署。数据库任务先读 database/AGENTS.md、AI-HANDOFF.md、RATIONALE.md、LOGIC.md和RUNBOOK.md；提交前执行 python3 database/validation/verify-package.py，SQL行为改动另做隔离回归。

- TAS任务先读 deploy/tas-mapping/README.md 与 deploy/INTEGRATION.md。JSON只按键合并到实际TAS配置，不能替换整份配置；真实物模型文件与部署验收另核对。

- 前端任务先读 docs/frontend/README.md；保留官方web目录及锁文件，逐项更新独立来源清单并做行为测试/类型与构建检查。管理Vue与驾驶舱静态包分别验证，不把选择器修复当作视频链路验收。
