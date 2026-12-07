import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchDeviceLocation, locationFromState } from './deviceLocation'
vi.mock('./auth', () => ({ getToken: () => 'test-token' }))
vi.mock('@/utils/runtimeConfig', () => ({ getRuntimeConfig: () => 'http://localhost/fh2-gw' }))
const mockFetch = vi.fn()
const state = { longitude: 114.2, latitude: 22.6, height: 50 }
const response = (data: unknown, code = 0) => ({ ok: true, json: async () => ({ code, data }) })
beforeEach(() => { mockFetch.mockReset(); vi.stubGlobal('fetch', mockFetch) })
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers() })
describe('device position lookup', () => {
  it('selects the exact dock parent instead of drone or alternate landing coordinates', async () => {
    mockFetch.mockResolvedValue(response({ list: [{ host: { device_sn: 'drone', device_state: { longitude: 0, latitude: 0 } }, parents: [{ device_sn: 'dock', device_state: { ...state, alternate_land_point: { longitude: 115, latitude: 23 } } }] }] }))
    expect(await fetchDeviceLocation('dock')).toEqual(state)
    expect(mockFetch.mock.calls[0][0].pathname).toBe('/fh2-gw/gateway/device/api/v1/manager/device/topologies/grouped')
    expect(mockFetch.mock.calls[0][1].cache).toBe('no-store')
  })
  it('finds offline docks in a group without a host and supports pagination', async () => {
    mockFetch.mockResolvedValueOnce(response({ list: [{ host: { device_sn: 'other' } }], pagination: { page_num: 1, page_size: 1, total: 2 } }))
    mockFetch.mockResolvedValueOnce(response({ list: [{ parents: [{ device_sn: 'dock', device_state: state }] }], pagination: { page_num: 2, page_size: 1, total: 2 } }))
    expect(await fetchDeviceLocation('dock')).toEqual(state)
    expect(mockFetch.mock.calls[1][0].searchParams.get('page_num')).toBe('2')
  })
  it('does not use another device as a fallback', async () => {
    mockFetch.mockResolvedValue(response({ list: [{ host: { device_sn: 'other', device_state: state } }] }))
    expect(await fetchDeviceLocation('dock')).toBeNull()
  })
  it.each([undefined, {}, {longitude:0,latitude:0}, {longitude:181,latitude:22}, {longitude:114,latitude:91}, {longitude:NaN,latitude:22}, {longitude:114,latitude:Infinity}, {longitude:null,latitude:22}])('rejects missing or invalid coordinates: %o', value => {
    expect(locationFromState(value)).toBeNull()
  })
  it('allows valid locations on either equator or prime meridian', () => {
    expect(locationFromState({longitude:0,latitude:22})?.longitude).toBe(0)
    expect(locationFromState({longitude:114,latitude:0})?.latitude).toBe(0)
  })
  it('reports API errors instead of pretending there is no position', async () => {
    mockFetch.mockResolvedValue(response({list:[]}, 500))
    await expect(fetchDeviceLocation('dock')).rejects.toThrow()
  })
})

it.each([-1, 1.5, Number.MAX_SAFE_INTEGER + 1])('rejects invalid total %s', async total => {
  mockFetch.mockResolvedValue(response({ list: [], pagination: { page_num: 1, page_size: 100, total } }))
  await expect(fetchDeviceLocation('dock')).rejects.toThrow('pagination')
})
it('rejects an incomplete empty page', async () => {
  mockFetch.mockResolvedValue(response({ list: [], pagination: { page_num: 1, page_size: 1, total: 2 } }))
  await expect(fetchDeviceLocation('dock')).rejects.toThrow('Incomplete')
})
it('bounds requests when the selected device never appears', async () => {
  mockFetch.mockImplementation(async url => response({ list: [{ host: { device_sn: 'other' } }], pagination: { page_num: Number(url.searchParams.get('page_num')), page_size: 1, total: 1000 } }))
  await expect(fetchDeviceLocation('dock')).rejects.toThrow('limit')
  expect(mockFetch).toHaveBeenCalledTimes(1)
})

it('ignores null groups and malformed parents without borrowing a different position', async () => {
  mockFetch.mockResolvedValue(response({ list: [null, { parents: {} }, { host: { device_sn: 'dock', device_state: state } }] }))
  expect(await fetchDeviceLocation('dock')).toEqual(state)
})
it('rejects a changing page size or missing pagination after the first page', async () => {
  for (const pagination of [undefined, { page_num: 2, page_size: 2, total: 2 }]) {
    mockFetch.mockResolvedValueOnce(response({ list: [{}], pagination: { page_num: 1, page_size: 1, total: 2 } }))
    mockFetch.mockResolvedValueOnce(response({ list: [{}], pagination }))
    await expect(fetchDeviceLocation('dock')).rejects.toThrow('pagination')
  }
})
it('cancels the entire lookup and never uses a response returned after cancellation', async () => {
  const controller = new AbortController()
  mockFetch.mockImplementation(async () => { controller.abort(); return response({ list: [{ host: { device_sn: 'dock', device_state: state } }] }) })
  await expect(fetchDeviceLocation('dock', controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
  mockFetch.mockClear()
  await expect(fetchDeviceLocation('dock', controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
  expect(mockFetch).not.toHaveBeenCalled()
})
it('shares one deadline across all pages', async () => {
  vi.useFakeTimers()
  mockFetch.mockImplementationOnce(async () => {
    await new Promise(resolve => setTimeout(resolve, 5000))
    return response({ list: [{}], pagination: { page_num: 1, page_size: 1, total: 2 } })
  }).mockImplementationOnce((_url, init) => new Promise((_resolve, reject) => init.signal.addEventListener('abort', () => reject(init.signal.reason))))
  const result = expect(fetchDeviceLocation('dock')).rejects.toMatchObject({ name: 'AbortError' })
  await vi.advanceTimersByTimeAsync(8000); await result
  expect(mockFetch).toHaveBeenCalledTimes(2)
})
