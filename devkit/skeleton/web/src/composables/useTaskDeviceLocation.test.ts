import { effectScope, nextTick, ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { fetchDeviceLocation, type DeviceLocation } from '@/api/deviceLocation'
import { useTaskDeviceLocation } from './useTaskDeviceLocation'
vi.mock('@/api/deviceLocation', () => ({ fetchDeviceLocation: vi.fn() }))
const request = vi.mocked(fetchDeviceLocation)
const point = { longitude: 114, latitude: 22, height: 50 }
let scope: ReturnType<typeof effectScope>
beforeEach(() => { request.mockReset(); scope = effectScope() })
afterEach(() => scope.stop())
function setup(initial: string | null = null) {
  const sn = ref(initial)
  const state = scope.run(() => useTaskDeviceLocation(sn))!
  return { sn, ...state }
}
describe('task device map selection', () => {
  it('loads an edit form selection and clears its location on removal', async () => {
    request.mockResolvedValue(point); const s = setup('dock'); await flushPromises()
    expect(s.position.value).toEqual(point)
    s.sn.value = null; await nextTick(); expect(s.position.value).toBeNull(); expect(s.loading.value).toBe(false)
  })
  it('discards a slow response for a previously selected device', async () => {
    let first!: (p: DeviceLocation) => void
    request.mockReturnValueOnce(new Promise(resolve => { first = resolve })).mockResolvedValueOnce({ ...point, longitude: 115 })
    const s = setup('first'); const oldSignal = request.mock.calls[0]![1]!; s.sn.value = 'second'; await flushPromises(); expect(oldSignal.aborted).toBe(true)
    first(point); await flushPromises(); expect(s.position.value?.longitude).toBe(115)
  })
  it('discards responses after unmount', async () => {
    let done!: (p: DeviceLocation) => void
    request.mockReturnValue(new Promise(resolve => { done = resolve }))
    const s = setup('dock'); const signal = request.mock.calls[0]![1]!; scope.stop(); expect(signal.aborted).toBe(true); done(point); await flushPromises(); expect(s.position.value).toBeNull()
  })
  it('shows missing-position and request-failure messages and supports retry', async () => {
    request.mockResolvedValueOnce(null).mockRejectedValueOnce(Error('network')).mockResolvedValueOnce(point)
    const s = setup('dock'); await flushPromises(); expect(s.message.value).toContain('暂无有效位置')
    await s.locate(); expect(s.message.value).toContain('读取失败')
    await s.locate(); expect(s.position.value).toEqual(point); expect(s.message.value).toBe('')
  })
})
