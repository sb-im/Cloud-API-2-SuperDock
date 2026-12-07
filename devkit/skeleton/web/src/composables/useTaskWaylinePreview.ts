import { ref, watch, onScopeDispose, type Ref } from 'vue'
import { fetchWaylinePreview } from '@/api/waylinePreview'
import type { WaylineLeg } from '@/utils/waylinePreview'

export function useTaskWaylinePreview(uuid: Ref<string | null>) {
  const legs = ref<WaylineLeg[]>([])
  const loading = ref(false)
  const message = ref('')
  let generation = 0
  let pending: AbortController | undefined
  async function reload(): Promise<void> {
    const current = ++generation
    pending?.abort()
    const controller = new AbortController()
    pending = controller
    const id = uuid.value
    legs.value = []; message.value = ''; loading.value = Boolean(id)
    if (!id) return
    try {
      const result = await fetchWaylinePreview(id, controller.signal)
      if (current === generation) legs.value = result
    } catch {
      if (current === generation) message.value = '航线预览加载失败，请重试'
    } finally {
      if (current === generation) loading.value = false
    }
  }
  watch(uuid, reload, { immediate: true })
  onScopeDispose(() => { generation++; pending?.abort() })
  return { legs, loading, message, reload }
}
