import { ref, watch, onScopeDispose, type Ref } from 'vue'
import { fetchDeviceLocation, type DeviceLocation } from '@/api/deviceLocation'

export function useTaskDeviceLocation(deviceSn: Ref<string | null>) {
  const position = ref<DeviceLocation | null>(null)
  const loading = ref(false)
  const message = ref('')
  let generation = 0
  let pending: AbortController | undefined
  async function locate(): Promise<void> {
    const current = ++generation
    pending?.abort()
    const controller = new AbortController()
    pending = controller
    const sn = deviceSn.value
    position.value = null
    message.value = ''
    loading.value = Boolean(sn)
    if (!sn) return
    try {
      const result = await fetchDeviceLocation(sn, controller.signal)
      if (current !== generation) return
      position.value = result
      if (!result) message.value = '所选设备暂无有效位置数据，无法定位'
    } catch {
      if (current === generation) message.value = '设备位置读取失败，请重试'
    } finally {
      if (current === generation) loading.value = false
    }
  }
  watch(deviceSn, locate, { immediate: true })
  onScopeDispose(() => { generation++; pending?.abort() })
  return { position, loading, message, locate }
}
