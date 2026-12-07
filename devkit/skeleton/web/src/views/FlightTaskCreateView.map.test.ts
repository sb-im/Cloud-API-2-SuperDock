import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { shallowMount, flushPromises } from '@vue/test-utils'
import FlightTaskCreateView from './FlightTaskCreateView.vue'
import DeviceSection from '@/components/flight-task/DeviceSection.vue'
import { fetchDeviceLocation } from '@/api/deviceLocation'
vi.mock('vue-router', () => ({ useRouter: () => ({ push: vi.fn() }), useRoute: () => ({ query: {} }) }))
vi.mock('@/api/deviceLocation', () => ({ fetchDeviceLocation: vi.fn() }))
vi.mock('@/utils/cesiumImagery', () => ({ applyBaseImagery: vi.fn().mockResolvedValue(undefined) }))
const add = vi.fn(), removeById = vi.fn(), flyTo = vi.fn(), destroy = vi.fn()
let wrapper: ReturnType<typeof shallowMount>
beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(fetchDeviceLocation).mockResolvedValue({ longitude: 114, latitude: 22, height: 50 })
  vi.stubGlobal('Cesium', {
    Viewer: class { entities = { add, removeById }; camera = { cancelFlight: vi.fn(), flyTo }; isDestroyed = () => false; destroy = destroy },
    Cartesian3: { fromDegrees: (...args: number[]) => args }, Cartesian2: class {},
    Color: { CYAN: 'cyan', WHITE: 'white' },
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
