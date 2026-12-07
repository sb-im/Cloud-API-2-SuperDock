import { mount, flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DeviceSelectModal from './DeviceSelectModal.vue'
import { fetchDockDevices } from '@/api/dockDevices'
import type { DeviceState } from '@/types/api'

vi.mock('@/api/dockDevices', () => ({ fetchDockDevices: vi.fn() }))
const dock: DeviceState = { sn: 'fixture-88105', deviceType: 'DOCK', model: '3-88105-0', name: 'Fixture M400', online: false, recentHms: [] }
function mountModal(visible = true) {
  return mount(DeviceSelectModal, { props: { visible }, global: { stubs: { teleport: true } } })
}
beforeEach(() => { vi.resetAllMocks(); vi.mocked(fetchDockDevices).mockResolvedValue([dock]) })

describe('task device selection', () => {
  it('loads when initially visible, keeps offline status, searches and selects a supplemented M400 dock', async () => {
    const wrapper = mountModal()
    await flushPromises()
    expect(wrapper.text()).toContain('离线')
    await wrapper.get('input').setValue('88105')
    await wrapper.get('.device-item').trigger('click')
    await wrapper.get('.btn-confirm').trigger('click')
    expect(wrapper.emitted('select')).toEqual([[dock.sn, dock.name]])
    wrapper.unmount()
  })
  it('shows an error and permits retry without calling it an empty list', async () => {
    vi.mocked(fetchDockDevices).mockRejectedValueOnce(new Error('unavailable'))
    const wrapper = mountModal()
    await flushPromises()
    expect(wrapper.get('[role="alert"]').text()).toContain('加载失败')
    expect(wrapper.text()).not.toContain('暂无可用设备')
    await wrapper.get('.btn-confirm').trigger('click')
    expect(wrapper.emitted('select')).toBeUndefined()
    await wrapper.get('[role="alert"] button').trigger('click')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(wrapper.get('.device-item').text()).toContain(dock.name)
    wrapper.unmount()
  })
  it('ignores a late result from a previously closed selection session', async () => {
    let resolveOld!: (value: DeviceState[]) => void
    vi.mocked(fetchDockDevices).mockReturnValueOnce(new Promise(resolve => { resolveOld = resolve }))
    const wrapper = mountModal()
    await wrapper.setProps({ visible: false })
    await wrapper.setProps({ visible: true })
    await flushPromises()
    resolveOld([{ ...dock, sn: 'stale-device', name: 'Stale' }])
    await flushPromises()
    expect(wrapper.text()).toContain('Fixture M400')
    expect(wrapper.text()).not.toContain('Stale')
    wrapper.unmount()
  })
})
