import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { reactive } from 'vue'
const mocks = vi.hoisted(() => ({ resolve: vi.fn(), select: vi.fn(), init: vi.fn() }))
const route = reactive({ fullPath: '/cockpit?gateway_sn=dock&drone_sn=plane', query: { gateway_sn: 'dock', drone_sn: 'plane' } })
vi.mock('vue-router', () => ({ useRoute: () => route, useRouter: () => ({ push: vi.fn() }) }))
vi.mock('@/utils/superdockCockpit', () => ({ resolveSuperDockCockpit: mocks.resolve, selectCockpitAssets: mocks.select }))
vi.mock('@/composables/useFH2', () => ({ ensureFH2Init: mocks.init }))
vi.mock('@/api/dockDevices', () => ({ fetchDockDevices: vi.fn() }))
import CockpitView from './CockpitView.vue'
import SDKLoadingMask from '@/components/SDKLoadingMask.vue'
let wrapper: ReturnType<typeof mount> | undefined
let load: ReturnType<typeof vi.fn>
beforeEach(() => {
  vi.clearAllMocks(); route.query = { gateway_sn: 'dock', drone_sn: 'plane' }; route.fullPath = '/cockpit?gateway_sn=dock&drone_sn=plane'
  mocks.select.mockReturnValue(true); mocks.init.mockResolvedValue(undefined); load = vi.fn()
  vi.stubGlobal('FH2', { loadCockpit: load, subscribe: vi.fn(), unsubscribe: vi.fn(), destroyCockpit: vi.fn() })
})
afterEach(() => { wrapper?.unmount(); vi.unstubAllGlobals() })
const render = () => mount(CockpitView, { global: { stubs: { DeviceSelector: true } } })
describe('cockpit model bootstrap', () => {
  it('waits for the real model before initializing the SDK', async () => {
    let finish!: (value: boolean) => void
    mocks.resolve.mockImplementationOnce(() => new Promise<boolean>(r => { finish = r }))
    wrapper = render(); expect(mocks.init).not.toHaveBeenCalled(); expect(load).not.toHaveBeenCalled()
    finish(true); await flushPromises(); expect(mocks.select).toHaveBeenCalledWith(true); expect(mocks.init).toHaveBeenCalledOnce(); expect(load).toHaveBeenCalledWith('cockpit-app-container', { gateway_sn: 'dock', drone_sn: 'plane' })
  })
  it('offers a retry without loading the wrong SDK after lookup failure', async () => {
    mocks.resolve.mockRejectedValueOnce(Error('设备型号读取失败，请重试')).mockResolvedValueOnce(true)
    wrapper = render(); await flushPromises(); expect(wrapper.text()).toContain('设备型号读取失败'); expect(mocks.init).not.toHaveBeenCalled()
    await wrapper.get('.cockpit-retry').trigger('click'); await flushPromises(); expect(load).toHaveBeenCalledOnce()
  })
  it('ignores a late result after changing the selected device', async () => {
    let finish!: (value: boolean) => void
    mocks.resolve.mockImplementationOnce(() => new Promise<boolean>(r => { finish = r })).mockResolvedValueOnce(true)
    wrapper = render(); route.fullPath = '/cockpit?gateway_sn=other&drone_sn=next'; route.query = { gateway_sn: 'other', drone_sn: 'next' }; await flushPromises()
    finish(false); await flushPromises(); expect(load).toHaveBeenCalledOnce(); expect(load).toHaveBeenCalledWith('cockpit-app-container', { gateway_sn: 'other', drone_sn: 'next' }); expect(mocks.select).toHaveBeenCalledOnce()
  })
})


describe('cockpit launch cleanup', () => {
  it('ignores a queued mounted event from the previous device', async () => {
    mocks.resolve.mockResolvedValue(true)
    wrapper = render(); await flushPromises()
    const mounted = vi.mocked(window.FH2.subscribe).mock.calls.find(([event]) => event === 'cockpit:mounted')![1]
    route.fullPath = '/cockpit?gateway_sn=other&drone_sn=next'
    route.query = { gateway_sn: 'other', drone_sn: 'next' }
    await flushPromises()
    mounted(); await flushPromises()
    expect(wrapper.findComponent(SDKLoadingMask).props('status')).toBe('loading')
    expect(load).toHaveBeenLastCalledWith('cockpit-app-container', { gateway_sn: 'other', drone_sn: 'next' })
  })
  it('cancels the model lookup and ignores its result after unmount', async () => {
    let finish!: (value: boolean) => void
    mocks.resolve.mockImplementationOnce(() => new Promise<boolean>(resolve => { finish = resolve }))
    wrapper = render()
    const signal = mocks.resolve.mock.calls[0][1] as AbortSignal
    wrapper.unmount(); wrapper = undefined
    expect(signal.aborted).toBe(true)
    finish(true); await flushPromises()
    expect(mocks.init).not.toHaveBeenCalled()
    expect(load).not.toHaveBeenCalled()
  })
  it('does not mount a stale cockpit when SDK initialization completes after unmount', async () => {
    let finish!: () => void
    mocks.resolve.mockResolvedValueOnce(true)
    mocks.init.mockImplementationOnce(() => new Promise<void>(resolve => { finish = resolve }))
    wrapper = render(); await flushPromises()
    wrapper.unmount(); wrapper = undefined
    finish(); await flushPromises()
    expect(load).not.toHaveBeenCalled()
  })
  it('reopens a document instead of loading a second SDK profile in the current one', async () => {
    mocks.resolve.mockResolvedValueOnce(true); mocks.select.mockReturnValueOnce(false)
    vi.stubGlobal('location', { origin: 'https://ui.example', assign: vi.fn() })
    wrapper = render(); await flushPromises()
    expect(window.location.assign).toHaveBeenCalledWith('https://ui.example/cockpit?gateway_sn=dock&drone_sn=plane')
    expect(mocks.init).not.toHaveBeenCalled()
    expect(load).not.toHaveBeenCalled()
  })
})
