import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { fetchDockDevices } from './dockDevices'
import { fetchDevices } from './devices'
import { getToken } from './auth'
import type { DeviceState } from '@/types/api'

vi.mock('./devices', () => ({ fetchDevices: vi.fn() }))
vi.mock('./auth', () => ({ getToken: vi.fn() }))
const fetchMock = vi.fn()
const modelKeys = ['3-88104-0', '3-88105-0', '3-88106-0']
function row(model = modelKeys[1], sn = 'fixture-dock', online: boolean | number = true) {
  return { device_sn: sn, online_status: online, model_info: { model_key: model, class: 'airport', name: 'Fixture dock' } }
}
function response(list: unknown = [], total = 0, page = 1, size = 100) {
  return { ok: true, json: async () => ({ code: 0, data: { list, pagination: { total, page_num: page, page_size: size } } }) }
}
const original: DeviceState = { sn: 'sdk-dock', deviceType: 'DOCK', online: true, recentHms: [], name: 'SDK name' }

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(fetchDevices).mockResolvedValue([])
  vi.mocked(getToken).mockReturnValue('synthetic-user-token')
  vi.stubGlobal('fetch', fetchMock)
  fetchMock.mockResolvedValue(response())
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

describe('SuperDock topology discovery', () => {
  it('queries all three models on the same origin with the user token and preserves offline docks and drones', async () => {
    fetchMock.mockImplementation(async (url: URL) => {
      const model = url.searchParams.get('model_key')!
      return response([{ ...row(model, model, 0), sub_devices: [
        { device_sn: 'fixture-drone', online_status: 1, model_info: { model_key: 'fixture-model', class: 'drone', name: 'Drone' } },
        { device_sn: 'not-drone', model_info: { class: 'airport' } },
      ] }], 1)
    })
    const result = await fetchDockDevices()
    expect(result.map(d => d.sn)).toEqual(modelKeys)
    expect(result.every(d => !d.online && d.childDevices?.[0]?.online)).toBe(true)
    expect(result.every(d => d.childDevices?.length === 1)).toBe(true)
    for (const [url, init] of fetchMock.mock.calls) {
      expect(url.origin).toBe(location.origin)
      expect(url.pathname).toBe('/fh2-gw/gateway/device/api/v1/manager/device/topologies')
      expect(init.headers).toEqual({ 'X-User-Token': 'synthetic-user-token' })
      expect(init.signal).toBeInstanceOf(AbortSignal)
      expect(init.redirect).toBe('error')
    }
  })
  it('keeps SDK records and deduplicates paged topology records while filtering unrelated types', async () => {
    vi.mocked(fetchDevices).mockResolvedValue([original])
    fetchMock.mockImplementation(async (url: URL) => {
      const model = url.searchParams.get('model_key')!
      if (model !== modelKeys[1]) return response()
      const page = Number(url.searchParams.get('page_num'))
      return response(page === 1
        ? [row(model, original.sn), row(model, 'extra')]
        : page === 2 ? [row(model, 'extra'), row(modelKeys[0], 'wrong-model')]
        : [row(model, 'extra'), { ...row(model, 'not-airport'), model_info: { model_key: model, class: 'drone' } }], 6, page, 2)
    })
    const result = await fetchDockDevices()
    expect(result.map(d => d.sn)).toEqual(['sdk-dock', 'extra'])
    expect(result[0]).toBe(original)
    expect(fetchMock).toHaveBeenCalledTimes(5)
  })
  it.each([undefined, null, []])('accepts a declared empty first page with list=%s', async list => {
    fetchMock.mockResolvedValue(response(list))
    expect(await fetchDockDevices()).toEqual([])
  })
  it('does not supplement without a login token', async () => {
    vi.mocked(getToken).mockReturnValue(null)
    vi.mocked(fetchDevices).mockResolvedValue([original])
    expect(await fetchDockDevices()).toEqual([original])
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it('propagates the original device query failure', async () => {
    vi.mocked(fetchDevices).mockRejectedValue(new Error('SDK unavailable'))
    await expect(fetchDockDevices()).rejects.toThrow('SDK unavailable')
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it('retains original records when supplementary requests fail', async () => {
    vi.mocked(fetchDevices).mockResolvedValue([original])
    fetchMock.mockRejectedValue(new Error('timeout'))
    expect(await fetchDockDevices()).toEqual([original])
  })
  it('retains a successful model when another model fails', async () => {
    fetchMock.mockImplementation(async (url: URL) => {
      if (url.searchParams.get('model_key') === modelKeys[1]) return response([row()], 1)
      throw Error('unavailable')
    })
    expect((await fetchDockDevices()).map(d => d.sn)).toEqual(['fixture-dock'])
  })
  it.each([
    ['HTTP failure', { ok: false }],
    ['business error', { ok: true, json: async () => ({ code: 9 }) }],
    ['non-array list', response({}, 1)],
    ['null nonempty list', response(null, 1)],
    ['empty nonempty page', response([], 1)],
    ['negative total', response([], -1)],
    ['wrong page', response([], 0, 2)],
    ['fractional size', response([], 0, 1, 0.5)],
    ['oversized page', response([], 0, 1, 101)],
    ['nonempty zero-total page', response([row()], 0)],
    ['short page', response([row()], 2)],
    ['null body', {ok: true, json: async () => null}],
  ])('rejects an empty overall result after %s instead of reporting no devices', async (_name, res) => {
    fetchMock.mockResolvedValue(res)
    await expect(fetchDockDevices()).rejects.toThrow('暂时无法读取机场列表')
  })
  it('discards earlier pages from a model if a later page is incomplete', async () => {
    fetchMock.mockImplementation(async (url: URL) => {
      const page = Number(url.searchParams.get('page_num'))
      return response(page === 1 ? [row(url.searchParams.get('model_key')!)] : [], 2, page, 1)
    })
    await expect(fetchDockDevices()).rejects.toThrow('暂时无法读取机场列表')
  })
  it('bounds page requests when a server keeps declaring more records', async () => {
    fetchMock.mockImplementation(async (url: URL) => response([row(url.searchParams.get('model_key')!)], 101, Number(url.searchParams.get('page_num')), 1))
    await expect(fetchDockDevices()).rejects.toThrow('暂时无法读取机场列表')
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })
  it('rejects changing totals or sizes instead of accepting an inconsistent model snapshot', async () => {
    fetchMock.mockImplementation(async (url: URL) => {
      const page = Number(url.searchParams.get('page_num'))
      return response([row(url.searchParams.get('model_key')!)], page === 1 ? 2 : 3, page, 1)
    })
    await expect(fetchDockDevices()).rejects.toThrow('暂时无法读取机场列表')
    expect(fetchMock).toHaveBeenCalledTimes(6)
  })
  it('enforces a shared budget and rejects results arriving after it', async () => {
    let now = 0
    vi.spyOn(performance, 'now').mockImplementation(() => now)
    fetchMock.mockImplementation(async (url: URL) => {
      now = 15001
      return response([row(url.searchParams.get('model_key')!)], 1)
    })
    await expect(fetchDockDevices()).rejects.toThrow('暂时无法读取机场列表')
  })
  it('uses the device identifier when untrusted name fields are not strings', async () => {
    fetchMock.mockImplementation(async (url: URL) => response([{
      ...row(url.searchParams.get('model_key')!), nickname: {},
      model_info: { model_key: url.searchParams.get('model_key'), class: 'airport', name: [] },
    }], 1))
    expect((await fetchDockDevices())[0]?.name).toBe('fixture-dock')
  })

  it.each([null, 123, ' '])('rejects a matching airport with invalid identifier %s', async sn => {
    fetchMock.mockImplementation(async (url: URL) => response([{
      ...row(url.searchParams.get('model_key')!), device_sn: sn,
    }], 1))
    await expect(fetchDockDevices()).rejects.toThrow('暂时无法读取机场列表')
  })

})
