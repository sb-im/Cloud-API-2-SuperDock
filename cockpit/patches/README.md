# 精确静态补丁

执行顺序以manifest为准，每处替换必须唯一匹配固定基线。

- assist_phase.py：真实机型范围、低空辅助阶段和迟到能力更新。
- live_selection.py / live_selection.json：按真实容量最多双路，JSON保存精确前后片段。
- tts_text.py：原TTS入口与文字DRC字段，嵌入带许可证的摘要库。
- tts_parameters.py：保留上报参数，阻止不完整设置写入。
- tts_settings.py：原版文本页进入设置子页，参数就绪门槛和状态显示。
- tts-controller.js：显式设置与播放分离，回执/进度、取消、停止竞争控制。

更新源码需同步逐文件来源和预期输出哈希，并验证实际产物。不能用改哈希绕过缺失补丁或不同版本。[驾驶舱入口](../README.md)。
