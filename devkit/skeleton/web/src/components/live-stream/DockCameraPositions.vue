<script setup lang="ts">

import { onMounted, onUnmounted, ref, watch } from 'vue'
import { changeDockPosition, readDockCamera, type DockCamera } from '@/api/dockCameraPositions'

const props = defineProps<{sn: string; playing: boolean}>()
const source = ref<DockCamera | null>(null)
const pending = ref(false)
const readFailed = ref(false)
const message = ref('')
let reading = false
let readRequest: AbortController | undefined
let command: AbortController | undefined
let generation = 0
let timer: ReturnType<typeof setInterval> | undefined

function label(position: number) {
  return ["舱内", "舱外", "辅助 2"][position] ?? `镜位 ${position}`
}

async function refresh() {
  if (reading) return
  reading = true
  readRequest = new AbortController()
  const current = generation
  const sn = props.sn
  try {
    const result = await readDockCamera(sn, readRequest.signal)
    if (current !== generation) return
    source.value = result
    readFailed.value = false
  } catch {
    if (current === generation) readFailed.value = true
  } finally {
    if (current === generation) reading = false
  }
}

async function choose(position: number) {
  if (!props.playing || pending.value || readFailed.value || !source.value) return
  pending.value = true
  const current = generation
  message.value = ''
  command = new AbortController()
  try {
    await changeDockPosition(props.sn, source.value, position, command.signal)
    if (current !== generation) return
    message.value = `已提交切换至${label(position)}`
    await refresh()
  } catch (err) {
    if (current !== generation) return
    message.value = err instanceof Error ? err.message : "镜位切换请求失败"
  } finally {
    if (current === generation) pending.value = false
  }
}

watch(() => props.sn, () => {
  readRequest?.abort(); command?.abort()
  generation++; source.value = null; reading = false; pending.value = false; readFailed.value = false; message.value = ''
  void refresh()
}, { immediate: true })
onMounted(() => { timer = setInterval(refresh, 10000) })
onUnmounted(() => { generation++; readRequest?.abort(); command?.abort(); clearInterval(timer) })
</script>

<template>
  <div v-if="readFailed || source" class="dock-positions">
    <span>{{ "机场镜位" }}</span>
    <span v-if="readFailed" role="status">{{ "镜位读取失败" }}</span>
    <template v-else-if="source">
      <span v-if="source.current !== null">{{ "上报：" }}{{ label(source.current) }}</span>
      <div class="dock-positions__options">
        <button v-for="p in source.positions" :key="p" type="button"
          :disabled="!playing || pending" :title="playing ? label(p) : &quot;播放机场画面后可切换&quot;"
          @click="choose(p)">{{ label(p) }}</button>
      </div>
    </template>
    <span v-if="message" role="status">{{ message }}</span>
  </div>
</template>

<style scoped>
.dock-positions { display: flex; flex-wrap: wrap; gap: 4px 9px; margin-top: 6px; color: var(--app-text-secondary); font-size: 12px; }
.dock-positions__options { display: flex; flex-wrap: wrap; gap: 4px; width: 100%; }
button { font: inherit; color: var(--app-text); background: var(--app-bg-card); border: 1px solid var(--app-border); border-radius: 4px; padding: 3px 6px; cursor: pointer; }
button:disabled { color: var(--app-text-muted); cursor: default; }
</style>
