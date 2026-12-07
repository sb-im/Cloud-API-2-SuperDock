import { getToken } from '@/api/auth'

// These pairs match the existing adapter, not individual installations.
const supportedModels: ReadonlyArray<readonly [string, string]> = [
  ['3-88104-0', '0-99-0'],
  ['3-88105-0', '0-103-0'],
  ['3-88106-0', '0-103-0'],
]

interface DeviceRecord {
  device_sn?: string
  device_model_key?: string
  device_model?: { key?: string }
  associate_drone_device_info?: DeviceRecord | null
}

export function supportsSuperDockModels(gateway: string, drone: string): boolean {
  return supportedModels.some(([g, d]) => gateway === g && drone === d)
}

/** Read the authorized device record and its actual associated aircraft. */
export async function resolveSuperDockCockpit(url: URL, signal?: AbortSignal): Promise<boolean> {
  const gateway = url.searchParams.get('gateway_sn')
  const drone = url.searchParams.get('drone_sn')
  if (url.pathname !== '/cockpit' || !gateway || !drone) return false
  if (url.origin !== window.location.origin) throw Error('驾驶舱入口必须同源')
  if (signal?.aborted) throw new DOMException('设备型号读取已取消', 'AbortError')
  const token = localStorage.getItem('x-user-token') || getToken()
  if (!token) throw Error('请重新登录后加载驾驶舱')
  const query = new URL('/fh2-gw/gateway/device/api/v1/manager/devices', url.origin)
  query.searchParams.set('query', gateway)
  const controller = new AbortController()
  const abort = () => controller.abort()
  if (signal?.aborted) controller.abort()
  signal?.addEventListener('abort', abort, { once: true })
  const timer = setTimeout(abort, 8000)
  try {
    const response = await fetch(query, {
      headers: { 'X-User-Token': token }, cache: 'no-store', redirect: 'error', signal: controller.signal,
    })
    if (!response.ok) throw Error('设备型号读取失败，请重试')
    const result = await response.json()
    if (controller.signal.aborted) throw Error('设备型号读取已中断')
    if (result?.code !== 0 || !Array.isArray(result.data?.list)) {
      throw Error('设备型号读取失败，请重试')
    }
    const matches = (result.data.list as Array<DeviceRecord | null>).filter(d => d?.device_sn === gateway)
    if (matches.length !== 1) throw Error('设备型号读取失败，请重试')
    const record = matches[0]
    const gatewayModel = record?.device_model_key || record?.device_model?.key
    if (typeof gatewayModel !== 'string' || !gatewayModel.trim()) throw Error('设备型号读取失败，请重试')
    // Native DJI/other models retain their original SDK path.
    if (!supportedModels.some(([g]) => g === gatewayModel)) return false
    const aircraft = record?.associate_drone_device_info
    if (aircraft?.device_sn !== drone) throw Error('机场与飞机配对已变化，请重新选择设备')
    const droneModel = aircraft.device_model_key || aircraft.device_model?.key
    if (typeof droneModel !== 'string' || !droneModel.trim()) throw Error('设备型号读取失败，请重试')
    if (!supportsSuperDockModels(gatewayModel, droneModel)) throw Error('当前机场与飞机型号组合尚未适配')
    return true
  } catch (error) {
    if (signal?.aborted) throw new DOMException('设备型号读取已取消', 'AbortError')
    if (controller.signal.aborted) throw Error('设备型号读取超时，请重试')
    throw error
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abort)
  }
}

// A document may load only one FH2 SDK. Resolve the model before locking it.
export let superDockDocument = false
let sdkAssetsLocked = false
export function selectCockpitAssets(superDock: boolean): boolean {
  if (sdkAssetsLocked && superDock !== superDockDocument) return false
  superDockDocument = superDock
  return true
}
export function lockCockpitAssets(): void { sdkAssetsLocked = true }
