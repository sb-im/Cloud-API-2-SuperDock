import { getToken } from './auth'
import { getRuntimeConfig } from '@/utils/runtimeConfig'

export interface DeviceLocation { longitude: number; latitude: number; height: number }
interface DeviceNode { device_sn?: string; device_state?: Record<string, unknown> }
interface DeviceGroup { host?: DeviceNode; parents?: DeviceNode[] }

export function locationFromState(state?: Record<string, unknown>): DeviceLocation | null {
  const longitude = state?.longitude ?? state?.lng
  const latitude = state?.latitude ?? state?.lat
  if (typeof longitude !== 'number' || typeof latitude !== 'number'
    || !Number.isFinite(longitude) || !Number.isFinite(latitude)
    || Math.abs(longitude) > 180 || Math.abs(latitude) > 90
    || (longitude === 0 && latitude === 0)) return null
  return { longitude, latitude, height: typeof state?.height === 'number' && Number.isFinite(state.height) ? state.height : 0 }
}

/** Use the selected SN's own reported position, never its child or alternate landing point. */
export async function fetchDeviceLocation(sn: string, signal?: AbortSignal): Promise<DeviceLocation | null> {
  if (!sn.trim()) return null
  const controller = new AbortController()
  const abort = () => controller.abort()
  if (signal?.aborted) abort()
  signal?.addEventListener('abort', abort, { once: true })
  // One budget for the whole paginated lookup, not eight seconds per page.
  const timer = setTimeout(abort, 8000)
  const base = getRuntimeConfig('FH2_BASE_URL', location.origin + '/fh2-gw').replace(/\/$/, '')
  let expectedTotal: number | undefined
  let expectedSize: number | undefined
  try {
    for (let page = 1; page <= 100; page++) {
      controller.signal.throwIfAborted()
      const url = new URL(base + '/gateway/device/api/v1/manager/device/topologies/grouped', location.origin)
      url.search = new URLSearchParams({ page_num: String(page), page_size: '100' }).toString()
      const response = await fetch(url, { headers: { 'X-User-Token': getToken() ?? '' }, cache: 'no-store', redirect: 'error', signal: controller.signal })
      if (!response.ok) throw Error('Device position request failed')
      const body = await response.json()
      controller.signal.throwIfAborted()
      if (body?.code !== 0 || !Array.isArray(body.data?.list)) throw Error('Invalid device position response')
      const paging = body.data.pagination
      if (paging) {
        if (paging.page_num !== page || !Number.isSafeInteger(paging.total) || paging.total < 0
          || !Number.isSafeInteger(paging.page_size) || paging.page_size <= 0 || paging.page_size > 100
          || (page > 1 && (paging.total !== expectedTotal || paging.page_size !== expectedSize))) throw Error('Invalid device position pagination')
        if (paging.total > paging.page_size * 100) throw Error('Device position pagination limit exceeded')
        if (body.data.list.length !== Math.min(paging.page_size, paging.total - (page - 1) * paging.page_size)) throw Error('Incomplete device position response')
        expectedTotal = paging.total; expectedSize = paging.page_size
      } else if (page > 1) throw Error('Invalid device position pagination')
      for (const group of body.data.list as Array<DeviceGroup | null>) {
        for (const node of [group?.host, ...(Array.isArray(group?.parents) ? group.parents : [])]) {
          if (node?.device_sn === sn) {
            const position = locationFromState(node.device_state)
            if (position) return position
          }
        }
      }
      // The current grouped API may return the complete list without pagination.
      if (!paging || page * paging.page_size >= paging.total) return null
    }
    throw Error('Device position pagination limit exceeded')
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abort)
  }
}
