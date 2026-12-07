import { afterEach, expect, it, vi } from 'vitest'
import { fetchWaylinePreview } from './waylinePreview'
import { parseWaylineKmz } from '@/utils/waylinePreview'
vi.mock('./auth', () => ({ getToken: () => 'synthetic-token' }))
vi.mock('@/utils/runtimeConfig', () => ({ getRuntimeConfig: () => '/fh2-gw' }))
vi.mock('@/utils/waylinePreview', () => ({ parseWaylineKmz: vi.fn().mockResolvedValue([]) }))
const details = (data: object) => ({ ok: true, json: async () => ({ code: 0, data }) })
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); vi.useRealTimers() })
it('does not forward platform authorization to the signed file URL', async () => {
  const reader = { read: vi.fn().mockResolvedValueOnce({ value: new Uint8Array([1,2]), done: false }).mockResolvedValueOnce({ done: true }), releaseLock: vi.fn() }
  const fetcher = vi.fn().mockResolvedValueOnce(details({ wayline_uuid: 'route', url: 'https://objects.example.test/route.kmz' })).mockResolvedValueOnce({ ok: true, headers: new Headers(), body: { getReader: () => reader } })
  vi.stubGlobal('fetch', fetcher)
  await fetchWaylinePreview('route')
  expect(fetcher.mock.calls[0]![1].headers).toEqual({ 'X-User-Token': 'synthetic-token' })
  expect(fetcher.mock.calls[1]![1]).toMatchObject({ credentials: 'omit' })
  expect(fetcher.mock.calls[1]![1].headers).toBeUndefined()
  expect(parseWaylineKmz).toHaveBeenCalledWith(new Uint8Array([1,2]), expect.any(AbortSignal))
})
it('rejects a mismatched route before downloading', async () => {
  const fetcher = vi.fn().mockResolvedValue(details({ wayline_uuid: 'other', url: 'https://objects.example.test/route.kmz' }))
  vi.stubGlobal('fetch', fetcher)
  await expect(fetchWaylinePreview('route')).rejects.toThrow('detail')
  expect(fetcher).toHaveBeenCalledTimes(1)
})
it('rejects non-http file URLs', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(details({ wayline_uuid: 'route', url: 'javascript:void(0)' })))
  await expect(fetchWaylinePreview('route')).rejects.toThrow('unavailable')
})
it('enforces the streamed size limit when Content-Length is absent', async () => {
  const reader = { read: vi.fn().mockResolvedValue({ done: false, value: new Uint8Array(32 * 1024 * 1024 + 1) }), cancel: vi.fn().mockResolvedValue(undefined), releaseLock: vi.fn() }
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(details({ wayline_uuid: 'route', url: 'https://objects.example.test/route.kmz' })).mockResolvedValueOnce({ ok: true, headers: new Headers(), body: { getReader: () => reader } }))
  await expect(fetchWaylinePreview('route')).rejects.toThrow('limit')
  expect(reader.cancel).toHaveBeenCalledOnce(); expect(reader.releaseLock).toHaveBeenCalledOnce()
  expect(parseWaylineKmz).not.toHaveBeenCalled()
})

it('uses the resource-free file when available and rejects empty URLs', async () => {
  const fetcher = vi.fn().mockResolvedValueOnce(details({ wayline_uuid: 'route', kmz_without_res_url: 'https://objects.example.test/small.kmz', url: 'https://objects.example.test/full.kmz' })).mockResolvedValueOnce({ ok: true, headers: new Headers(), body: { getReader: () => ({ read: async () => ({ done: true }), releaseLock: vi.fn() }) } })
  vi.stubGlobal('fetch', fetcher)
  await fetchWaylinePreview('route')
  expect(fetcher.mock.calls[1]![0]).toBe('https://objects.example.test/small.kmz')
  expect(fetcher.mock.calls[1]![1].referrerPolicy).toBe('no-referrer')
  fetcher.mockReset().mockResolvedValue(details({ wayline_uuid: 'route', url: '' }))
  await expect(fetchWaylinePreview('route')).rejects.toThrow('unavailable')
  expect(fetcher).toHaveBeenCalledOnce()
})
it('cancels an oversized advertised body without reading it', async () => {
  const body = { cancel: vi.fn().mockResolvedValue(undefined), getReader: vi.fn() }
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(details({ wayline_uuid: 'route', url: '/fixture.kmz' })).mockResolvedValueOnce({ ok: true, headers: new Headers({ 'Content-Length': String(32 * 1024 * 1024 + 1) }), body }))
  await expect(fetchWaylinePreview('route')).rejects.toThrow('too large')
  expect(body.cancel).toHaveBeenCalledOnce(); expect(body.getReader).not.toHaveBeenCalled()
})
it('releases the reader and skips parsing when cancelled during a download', async () => {
  const controller = new AbortController()
  const reader = { read: async () => { controller.abort(); return { done: false, value: new Uint8Array([1]) } }, cancel: vi.fn().mockResolvedValue(undefined), releaseLock: vi.fn() }
  const fetcher = vi.fn().mockResolvedValueOnce(details({ wayline_uuid: 'route', url: '/fixture.kmz' })).mockResolvedValueOnce({ ok: true, headers: new Headers(), body: { getReader: () => reader } })
  vi.stubGlobal('fetch', fetcher)
  await expect(fetchWaylinePreview('route', controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
  expect(reader.cancel).toHaveBeenCalledOnce(); expect(reader.releaseLock).toHaveBeenCalledOnce()
  expect(parseWaylineKmz).not.toHaveBeenCalled()
  fetcher.mockClear()
  await expect(fetchWaylinePreview('route', controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
  expect(fetcher).not.toHaveBeenCalled()
})
it('bounds a stalled detail request by the total preview deadline', async () => {
  vi.useFakeTimers()
  vi.stubGlobal('fetch', vi.fn((_url, init) => new Promise((_resolve, reject) => init.signal.addEventListener('abort', () => reject(init.signal.reason)))))
  const result = expect(fetchWaylinePreview('route')).rejects.toMatchObject({ name: 'AbortError' })
  await vi.advanceTimersByTimeAsync(35000); await result
})
