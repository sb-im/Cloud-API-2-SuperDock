import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { shallowMount, flushPromises } from '@vue/test-utils'
import FlightTaskCreateView from './FlightTaskCreateView.vue'
import TaskBasicSection from '@/components/flight-task/TaskBasicSection.vue'
import WaylineSection from '@/components/flight-task/WaylineSection.vue'
import { fetchWaylinePreview } from '@/api/waylinePreview'
import DeviceSection from '@/components/flight-task/DeviceSection.vue'
import { fetchDeviceLocation } from '@/api/deviceLocation'
vi.mock('vue-router', () => ({ useRouter: () => ({ push: vi.fn() }), useRoute: () => ({ query: {} }) }))
vi.mock('@/api/waylinePreview', () => ({ fetchWaylinePreview: vi.fn() }))
vi.mock('@/api/deviceLocation', () => ({ fetchDeviceLocation: vi.fn() }))
vi.mock('@/utils/cesiumImagery', () => ({ applyBaseImagery: vi.fn().mockResolvedValue(undefined) }))
const add = vi.fn(), removeById = vi.fn(), flyTo = vi.fn(), destroy = vi.fn()
let wrapper: ReturnType<typeof shallowMount>
beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(fetchDeviceLocation).mockResolvedValue({ longitude: 114, latitude: 22, height: 50 })
  vi.stubGlobal('Cesium', {
    Viewer: class { entities = { add, removeById }; camera = { cancelFlight: vi.fn(), flyTo, flyToBoundingSphere: vi.fn() }; isDestroyed = () => false; destroy = destroy },
    Cartesian3: { fromDegrees: (...args: number[]) => args }, Cartesian2: class {},
    Color: { CYAN: 'cyan', WHITE: 'white', fromCssColorString: (s: string) => s },
    BoundingSphere: { fromPoints: () => ({ radius: 100 }) }, HeadingPitchRange: class {},
  })
  wrapper = shallowMount(FlightTaskCreateView)
})
afterEach(() => { wrapper.unmount(); vi.unstubAllGlobals() })
it('connects device selection to a marker, camera positioning and removal', async () => {
  wrapper.findComponent(DeviceSection).vm.$emit('update:device-sn', 'synthetic-dock')
  await flushPromises()
  expect(fetchDeviceLocation).toHaveBeenCalledWith('synthetic-dock', expect.any(AbortSignal))
  expect(add).toHaveBeenCalledWith(expect.objectContaining({ id: 'selected-task-device', position: [114, 22, 50] }))
  expect(flyTo).toHaveBeenCalledWith(expect.objectContaining({ destination: [114, 22, 1050] }))
  add.mockClear(); removeById.mockClear()
  wrapper.findComponent(DeviceSection).vm.$emit('update:device-sn', null)
  await flushPromises()
  expect(removeById).toHaveBeenCalledWith('selected-task-device')
  expect(add).not.toHaveBeenCalled()
})
it('offers retry after location failure without submitting a task', async () => {
  vi.mocked(fetchDeviceLocation).mockRejectedValueOnce(Error('offline'))
  wrapper.findComponent(DeviceSection).vm.$emit('update:device-sn', 'synthetic-dock')
  await flushPromises()
  expect(wrapper.get('[role="status"]').text()).toContain('读取失败')
  await wrapper.get('[role="status"] button').trigger('click'); await flushPromises()
  expect(add).toHaveBeenCalledTimes(1)
})

it('draws a selected wayline and removes its geometry without removing the airport', async () => {
  vi.mocked(fetchWaylinePreview).mockResolvedValue([{ id: 'route', points: [{ index: 0, longitude: 114, latitude: 22 }, { index: 1, longitude: 114.01, latitude: 22.01 }] }])
  wrapper.findComponent(DeviceSection).vm.$emit('update:device-sn', 'synthetic-dock')
  await flushPromises(); add.mockClear(); removeById.mockClear()
  wrapper.findComponent(WaylineSection).vm.$emit('update:wayline-uuid', 'synthetic-route')
  await flushPromises()
  expect(add).toHaveBeenCalledTimes(3)
  expect(add).toHaveBeenCalledWith(expect.objectContaining({ id: 'task-wayline-0-path' }))
  removeById.mockClear()
  wrapper.findComponent(WaylineSection).vm.$emit('update:wayline-uuid', null)
  await flushPromises()
  expect(removeById).toHaveBeenCalledTimes(3)
  expect(removeById).not.toHaveBeenCalledWith('selected-task-device')
})

it('clears the preview and cancels its request when switching to a manual task', async () => {
  let finish!: (value: never[]) => void
  vi.mocked(fetchWaylinePreview).mockImplementationOnce(() => new Promise(resolve => { finish = resolve }))
  wrapper.findComponent(WaylineSection).vm.$emit('update:wayline-uuid', 'synthetic-route')
  await flushPromises()
  const signal = vi.mocked(fetchWaylinePreview).mock.calls.at(-1)![1]!
  wrapper.findComponent(TaskBasicSection).vm.$emit('update:plan-type', 'manual')
  await flushPromises()
  expect(signal.aborted).toBe(true)
  finish([]); await flushPromises()
  expect(wrapper.text()).not.toContain('正在加载航线')
})
