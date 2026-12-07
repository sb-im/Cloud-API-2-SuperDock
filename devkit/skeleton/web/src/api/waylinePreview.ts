import { getToken } from './auth'
import { getRuntimeConfig } from '@/utils/runtimeConfig'
import { parseWaylineKmz, type WaylineLeg } from '@/utils/waylinePreview'
const MAX_DOWNLOAD = 32 * 1024 * 1024

export async function fetchWaylinePreview(uuid: string, signal?: AbortSignal): Promise<WaylineLeg[]> {
  const controller = new AbortController()
  const abort = () => controller.abort()
  if (signal?.aborted) abort()
  signal?.addEventListener('abort', abort, { once: true })
  const timer = setTimeout(abort, 35000)
  try {
    controller.signal.throwIfAborted()
    const base = getRuntimeConfig('FH2_BASE_URL', location.origin + '/fh2-gw').replace(/\/$/, '')
    const url = new URL(base + '/gateway/pf-wayline/api/v1/details', location.origin)
    url.searchParams.set('wayline_uuid', uuid)
    const response = await fetch(url, { headers: { 'X-User-Token': getToken() ?? '' }, cache: 'no-store', redirect: 'error', signal: controller.signal })
    if (!response.ok) throw Error('Wayline detail request failed')
    const body = await response.json()
    controller.signal.throwIfAborted()
    if (body?.code !== 0 || body.data?.wayline_uuid !== uuid) throw Error('Invalid wayline detail')
    const fileUrl = body.data.kmz_without_res_url || body.data.url
    if (typeof fileUrl !== 'string' || !fileUrl.trim()) throw Error('Wayline file unavailable')
    const objectUrl = new URL(fileUrl, location.href)
    if (!/^https?:$/.test(objectUrl.protocol) || objectUrl.username || objectUrl.password) throw Error('Wayline file unavailable')
    // Signed object URLs supply authorization; never forward platform identity or page referrers.
    const file = await fetch(objectUrl.href, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: controller.signal })
    if (!file.ok || Number(file.headers.get('Content-Length')) > MAX_DOWNLOAD) {
      await file.body?.cancel()
      throw Error('Wayline file unavailable or too large')
    }
    if (!file.body) throw Error('Empty wayline response')
    const reader = file.body.getReader()
    const chunks: Uint8Array[] = []
    let size = 0
    try {
      while (true) {
        controller.signal.throwIfAborted()
        const { done, value } = await reader.read()
        controller.signal.throwIfAborted()
        if (done) break
        size += value.length
        if (size > MAX_DOWNLOAD) throw Error('Wayline exceeds preview limit')
        chunks.push(value)
      }
    } catch (error) {
      await reader.cancel().catch(() => {})
      throw error
    } finally { reader.releaseLock() }
    const bytes = new Uint8Array(size)
    let offset = 0
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length }
    return await parseWaylineKmz(bytes, controller.signal)
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abort)
  }
}
