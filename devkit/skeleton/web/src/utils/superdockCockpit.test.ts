import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
vi.mock('@/api/auth', () => ({ getToken: () => null }))
let api: typeof import('./superdockCockpit')
const target = new URL('/cockpit?gateway_sn=new-dock&drone_sn=new-aircraft', location.origin)
const record = (g = '3-88106-0', d = '0-103-0') => ({ device_sn: 'new-dock', device_model_key: g, associate_drone_device_info: { device_sn: 'new-aircraft', device_model_key: d } })
function respond(list: unknown[], code = 0) {
  const f = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ code, data: { list } }) }); vi.stubGlobal('fetch', f); return f
}
beforeEach(async () => { vi.resetModules(); localStorage.clear(); localStorage.setItem('x-user-token', 'test'); api = await import('./superdockCockpit') })
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers() })
describe('model-based cockpit routing', () => {
  it.each([['3-88104-0', '0-99-0'], ['3-88105-0', '0-103-0'], ['3-88106-0', '0-103-0']])('accepts new SNs for %s / %s', async (g, d) => {
    const f = respond([record(g, d)]); expect(await api.resolveSuperDockCockpit(target)).toBe(true)
    expect(f).toHaveBeenCalledWith(expect.any(URL), expect.objectContaining({ cache: 'no-store', redirect: 'error', headers: { 'X-User-Token': 'test' } }))
    expect(f.mock.calls[0][0].searchParams.get('query')).toBe('new-dock')
  })
  it('accepts nested model keys', async () => {
    respond([{ device_sn: 'new-dock', device_model: { key: '3-88106-0' }, associate_drone_device_info: { device_sn: 'new-aircraft', device_model: { key: '0-103-0' } } }]); expect(await api.resolveSuperDockCockpit(target)).toBe(true)
  })
  it.each([['3-3-0', '0-103-0']])('preserves native routing for %s / %s', async (g, d) => {
    respond([record(g, d)]); expect(await api.resolveSuperDockCockpit(target)).toBe(false)
  })
  it('checks the real aircraft binding', async () => {
    const row = record(); row.associate_drone_device_info.device_sn = 'another-aircraft'; respond([row]); await expect(api.resolveSuperDockCockpit(target)).rejects.toThrow('配对已变化')
  })
  it('rejects unrelated search results', async () => {
    respond([{ ...record(), device_sn: 'another-dock' }]); await expect(api.resolveSuperDockCockpit(target)).rejects.toThrow('型号读取失败')
  })
  it('does not silently downgrade on business errors', async () => {
    respond([record()], 500); await expect(api.resolveSuperDockCockpit(target)).rejects.toThrow('型号读取失败')
  })
  it('retries HTTP failures without a cached decision', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false })); await expect(api.resolveSuperDockCockpit(target)).rejects.toThrow('型号读取失败')
    respond([record()]); expect(await api.resolveSuperDockCockpit(target)).toBe(true)
  })
  it('rechecks a replaced model on subsequent navigation', async () => {
    respond([record()]); expect(await api.resolveSuperDockCockpit(target)).toBe(true)
    respond([record('3-88106-0', '0-99-0')]); await expect(api.resolveSuperDockCockpit(target)).rejects.toThrow('尚未适配')
  })
  it('does not query selector or ordinary routes', async () => {
    const f = respond([]); for (const path of ['/cockpit', '/devices', '/login']) expect(await api.resolveSuperDockCockpit(new URL(path, target))).toBe(false); expect(f).not.toHaveBeenCalled()
  })
  it('requires authentication', async () => {
    localStorage.clear(); const f = respond([]); await expect(api.resolveSuperDockCockpit(target)).rejects.toThrow('重新登录'); expect(f).not.toHaveBeenCalled()
  })
  it('bounds stalled requests', async () => {
    vi.useFakeTimers(); vi.stubGlobal('fetch', vi.fn((_url, init: RequestInit) => new Promise((_resolve, reject) => init.signal?.addEventListener('abort', () => reject(Error('aborted'))))))
    const result = expect(api.resolveSuperDockCockpit(target)).rejects.toThrow('超时'); await vi.advanceTimersByTimeAsync(8000); await result
  })
})
describe('lookup failure boundaries', () => {
  it.each([['3-88106-0', '0-99-0'], ['3-88104-0', '0-103-0']])('does not fall back to native assets for unsupported pair %s/%s', async (g, d) => {
    respond([record(g, d)])
    await expect(api.resolveSuperDockCockpit(target)).rejects.toThrow('尚未适配')
  })
  it('rejects cross-origin destinations before sending identity', async () => {
    const f = respond([record()])
    await expect(api.resolveSuperDockCockpit(new URL('/cockpit?gateway_sn=g&drone_sn=d', 'https://outside.example'))).rejects.toThrow('必须同源')
    expect(f).not.toHaveBeenCalled()
  })
  it('does not start a request with an already cancelled signal', async () => {
    const f = respond([record()]); const controller = new AbortController(); controller.abort()
    await expect(api.resolveSuperDockCockpit(target, controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
    expect(f).not.toHaveBeenCalled()
  })
  it('ignores null rows and requires exactly one exact match', async () => {
    respond([null, record()]); expect(await api.resolveSuperDockCockpit(target)).toBe(true)
    respond([record(), record()]); await expect(api.resolveSuperDockCockpit(target)).rejects.toThrow('型号读取失败')
  })
  it('rejects a null response with a retryable error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => null }))
    await expect(api.resolveSuperDockCockpit(target)).rejects.toThrow('型号读取失败')
  })
})
describe('document SDK ownership', () => {
  it('chooses the profile before SDK initialization', () => { expect(api.selectCockpitAssets(true)).toBe(true); expect(api.superDockDocument).toBe(true); api.lockCockpitAssets(); expect(api.selectCockpitAssets(true)).toBe(true) })
  it('requires a new document when leaving native SDK assets', () => { api.lockCockpitAssets(); expect(api.selectCockpitAssets(true)).toBe(false); expect(api.superDockDocument).toBe(false) })
  it('requires a new document when leaving adapted assets', () => { api.selectCockpitAssets(true); api.lockCockpitAssets(); expect(api.selectCockpitAssets(false)).toBe(false); expect(api.superDockDocument).toBe(true) })
})
