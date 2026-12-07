import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
const state = vi.hoisted(() => ({
  adapted: false,
  guard: null as null | ((to: { path: string }) => unknown),
}))
vi.mock('@/utils/superdockCockpit', () => ({ get superDockDocument() { return state.adapted } }))
vi.mock('vue-router', async original => ({
  ...await original<typeof import('vue-router')>(),
  createRouter: () => ({
    beforeEach: vi.fn(),
    beforeResolve: (guard: typeof state.guard) => { state.guard = guard },
    resolve: (to: { path: string }) => ({ href: to.path }),
  }),
}))
beforeEach(async () => {
  vi.resetModules()
  state.adapted = false
  await import('./index')
  vi.stubGlobal('location', { origin: 'https://ui.example', href: 'https://ui.example/cockpit', assign: vi.fn(), reload: vi.fn() })
})
afterEach(() => vi.unstubAllGlobals())
describe('navigation out of an adapted SDK document', () => {
  it('loads a new document when leaving for native SDK pages', () => {
    state.adapted = true
    expect(state.guard!({ path: '/devices' })).toBe(false)
    expect(window.location.assign).toHaveBeenCalledWith('https://ui.example/devices')
  })
  it('does not reload between cockpit selections or from a native document', () => {
    state.adapted = true
    expect(state.guard!({ path: '/cockpit?gateway_sn=fixture' })).toBeUndefined()
    state.adapted = false
    expect(state.guard!({ path: '/devices' })).toBeUndefined()
    expect(window.location.assign).not.toHaveBeenCalled()
  })
  it('reloads if history navigation already changed the browser URL to the destination', () => {
    state.adapted = true
    window.location.href = 'https://ui.example/devices'
    expect(state.guard!({ path: '/devices' })).toBe(false)
    expect(window.location.reload).toHaveBeenCalledOnce()
  })
})
