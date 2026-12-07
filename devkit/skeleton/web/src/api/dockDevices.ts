import { getToken } from './auth'
import { fetchDevices } from './devices'
import type { DeviceState } from '@/types/api'

const models = ['3-88104-0', '3-88105-0', '3-88106-0']

interface Topology {
  device_sn: string
  nickname?: string
  online_status: boolean | number
  model_info: { model_key: string; name: string; class: string }
  sub_devices?: Topology[]
}

function device(row: Topology, type: 'DOCK' | 'DRONE'): DeviceState {
  return {
    sn: row.device_sn,
    deviceType: type,
    deviceClass: row.model_info.class,
    name: (typeof row.nickname === 'string' && row.nickname)
      || (typeof row.model_info.name === 'string' && row.model_info.name) || row.device_sn,
    model: typeof row.model_info.model_key === 'string' ? row.model_info.model_key : undefined,
    online: row.online_status === true || row.online_status === 1,
    recentHms: [],
  }
}

async function byModel(key: string, token: string, deadline: number): Promise<DeviceState[]> {
  const devices: DeviceState[] = []
  let expectedTotal: number | undefined
  let expectedSize: number | undefined
  for (let page = 1; page <= 100; page++) {
    const url = new URL('/fh2-gw/gateway/device/api/v1/manager/device/topologies', location.origin)
    url.search = new URLSearchParams({model_key: key, page_num: String(page), page_size: '100'}).toString()
    const remaining = deadline - performance.now()
    if (remaining <= 0) throw Error('机场拓扑查询超时')
    const r = await fetch(url, {headers: {'X-User-Token': token}, cache: 'no-store', redirect: 'error',
      signal: AbortSignal.timeout(Math.ceil(Math.min(8000, remaining)))})
    if (!r.ok) throw Error('机场拓扑查询失败')
    const body = await r.json()
    if (performance.now() >= deadline) throw Error('机场拓扑查询超时')
    if (body?.code !== 0 || !body.data?.pagination) throw Error('机场拓扑响应异常')
    const {pagination} = body.data as {pagination: {total: number; page_num: number; page_size: number}}
    if (pagination.page_num !== page || !Number.isSafeInteger(pagination.total) || pagination.total < 0
      || !Number.isSafeInteger(pagination.page_size) || pagination.page_size <= 0 || pagination.page_size > 100
      || pagination.total > pagination.page_size * 100
      || (page > 1 && (pagination.total !== expectedTotal || pagination.page_size !== expectedSize))) throw Error('机场拓扑分页异常')
    expectedTotal = pagination.total
    expectedSize = pagination.page_size
    const rows: unknown = body.data.list
    if (page === 1 && pagination.total === 0 && rows == null) return devices
    if (!Array.isArray(rows)) throw Error('机场拓扑响应异常')
    const list = rows as Topology[]
    if (list.length !== Math.min(pagination.page_size, pagination.total - (page - 1) * pagination.page_size)) throw Error('机场拓扑分页不完整')
    for (const row of list) {
      if (!row || row.model_info?.model_key !== key || row.model_info.class !== 'airport') continue
      if (typeof row.device_sn !== 'string' || !row.device_sn.trim()) throw Error('机场标识无效')
      const dock = device(row, 'DOCK')
      dock.childDevices = (Array.isArray(row.sub_devices) ? row.sub_devices : []).filter(item => item && typeof item.device_sn === 'string' && item.device_sn.trim() && item.model_info?.class === 'drone').map(item => device(item, 'DRONE'))
      devices.push(dock)
    }
    if (page * pagination.page_size >= pagination.total) return devices
  }
  throw Error('机场拓扑分页超出读取上限')
}

export async function fetchDockDevices(): Promise<DeviceState[]> {
  const original = await fetchDevices()
  const token = getToken()
  if (!token) return original
  const seen = new Set(original.map(row => row.sn))
  const deadline = performance.now() + 15000
  const results = await Promise.allSettled(models.map(key => byModel(key, token, deadline)))
  const devices = [...original]
  for (const result of results) {
    if (result.status === 'rejected') {
      console.warn('自定义机场拓扑暂不可用')
      continue
    }
    for (const row of result.value) {
      if (!seen.has(row.sn)) { devices.push(row); seen.add(row.sn) }
    }
  }
  if (!devices.length && results.some(r => r.status === 'rejected')) throw Error('暂时无法读取机场列表')
  return devices
}
