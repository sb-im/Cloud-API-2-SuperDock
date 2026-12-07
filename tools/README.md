# 本地驾驶舱工具

- build-cockpit.py：固定基线与补丁顺序，核对最终哈希，生成同源覆盖文件；拒绝非法路径和输出目录软链。
- test-cockpit.py：构建并执行辅助阶段、双路及TTS回归；完整验证需设置PAAS_VENDOR_DIR并传--require-vendor，缺档案明确报未执行。
- verify-cockpit.py：检查逐文件来源、当前和暂存哈希以及补丁登记；由数据库交付校验器一并调用。

不联网、不发布、不操作设备。输出只包含覆盖文件；原厂配套资源仍由授权的同版本环境提供。[驾驶舱说明](../cockpit/README.md)。
