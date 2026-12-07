import { authFetch, getToken } from './auth'

export interface DockCamera {
  camera: string
  video: string
  positions: number[]
  current: number | null
}

interface ReportedCamera {
  camera_index: string
  camera_position?: number
  available_camera_positions?: number[]
  video_list?: { video_index: string }[]
}

export async function readDockCamera(sn: string, signal?: AbortSignal): Promise<DockCamera | null> {
  const url = new URL('/fh2-gw/gateway/device/api/v1/manager/properties', location.origin)
  url.searchParams.set('device_sn', sn)
  const response = await fetch(url, {
    headers: { 'X-User-Token': getToken() ?? '' },
    cache: 'no-store', redirect: 'error', signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(8000)]) : AbortSignal.timeout(8000),
  })
  if (!response.ok) throw Error("镜位读取失败")
  const body = await response.json()
  if (body?.code !== 0 || !Array.isArray(body.data?.list)) throw Error("镜位响应异常")
  const rows = body.data.list as { sn: string; properties?: { live_capacity?: {
    value?: { device_list?: { sn: string; camera_list?: ReportedCamera[] }[] }
  } } }[]
  const devices = rows.find(row => row?.sn === sn)?.properties?.live_capacity?.value?.device_list
  const cameras = Array.isArray(devices) ? devices.find(device => device?.sn === sn)?.camera_list : undefined
  // These SuperDock models expose positions on one logical stream. An ambiguous stream cannot be switched by SN alone.
  if (!Array.isArray(cameras) || cameras.length !== 1) return null
  const cam = cameras[0]
  if (!cam || typeof cam.camera_index !== 'string' || !cam.camera_index.trim() || !Array.isArray(cam.video_list) || cam.video_list.length !== 1 || typeof cam.video_list[0]?.video_index !== 'string' || !cam.video_list[0].video_index.trim()) return null
  const positions = [...new Set((Array.isArray(cam.available_camera_positions) ? cam.available_camera_positions : []).filter(p => Number.isSafeInteger(p) && p >= 0))]
  if (positions.length < 2) return null
  return { camera: cam.camera_index, video: cam.video_list[0].video_index, positions,
    current: cam.camera_position !== undefined && positions.includes(cam.camera_position) ? cam.camera_position : null }
}

export async function changeDockPosition(sn: string, source: DockCamera, position: number, signal?: AbortSignal): Promise<void> {
  if (!source.positions.includes(position)) throw Error("机场未上报此镜位")
  const response = await authFetch('/dock-live/position', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sn, gateway_sn: sn, camera: source.camera, video: source.video, camera_position: position }),
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(10000)]) : AbortSignal.timeout(10000),
  })
  if (!response.ok) throw Error(`镜位切换请求失败（HTTP ${response.status}）`)
  const body = await response.json()
  if (body?.code !== 0) throw Error(`平台未确认切换（${body?.code ?? '响应异常'}）`)
}
