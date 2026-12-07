import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
let original: ReturnType<typeof vi.fn>
let install: typeof import('./cockpitEntryFreshness')['installCockpitEntryFreshness']
const address = () => location.origin + '/superdock'
beforeEach(async () => {
  vi.resetModules()
  original = vi.fn().mockResolvedValue({ ok: true })
  vi.stubGlobal('fetch', original)
  install = (await import('./cockpitEntryFreshness')).installCockpitEntryFreshness
})
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs() })

describe('adapted cockpit HTML freshness', () => {
  it('refreshes both HTML entry forms, preserving queries and one document version', async () => {
    install(address())
    await fetch('/superdock/uranus-cockpit-app/')
    await fetch(new URL('/superdock/uranus-cockpit-app/index.html?existing=1', location.origin))
    const first = new URL(original.mock.calls[0]![0])
    const second = new URL(original.mock.calls[1]![0])
    expect(first.searchParams.get('entry_version')).toBeTruthy()
    expect(second.searchParams.get('entry_version')).toBe(first.searchParams.get('entry_version'))
    expect(second.searchParams.get('existing')).toBe('1')
    expect(original.mock.calls.map(call => call[1].cache)).toEqual(['no-store', 'no-store'])
  })
  it('preserves Request credentials, headers, cancellation and explicit init options', async () => {
    install(address())
    const controller = new AbortController()
    const request = new Request(address() + '/uranus-cockpit-app/index.html', {
      headers: { 'X-Fixture': 'keep' }, credentials: 'include', signal: controller.signal,
    })
    await fetch(request, { redirect: 'error', cache: 'force-cache' })
    const [forwarded, options] = original.mock.calls[0]!
    expect(forwarded).toBeInstanceOf(Request)
    expect(forwarded.headers.get('X-Fixture')).toBe('keep')
    expect(forwarded.credentials).toBe('include')
    expect(options).toEqual({ redirect: 'error', cache: 'no-store' })
    controller.abort()
    expect(forwarded.signal.aborted).toBe(true)
    expect(request.url).not.toContain('entry_version')
  })
  it.each([
    '/fh2-gw/gateway/device/api/v1/manager/devices',
    '/superdock/uranus-cockpit-app/static/js/index.fixture.js',
    '/superdock/paas.js', '/fh2-assets/uranus-cockpit-app/index.html',
    '/superdock-other/uranus-cockpit-app/index.html',
    'https://external.example/superdock/uranus-cockpit-app/index.html',
  ])('leaves other requests unchanged: %s', async input => {
    install(address())
    const init = { cache: 'default' as const }
    await fetch(input, init)
    expect(original.mock.calls[0]![0]).toBe(input)
    expect(original.mock.calls[0]![1]).toBe(init)
  })
  it('honors the effective method, including overrides of Request.method', async () => {
    install(address())
    const input = address() + '/uranus-cockpit-app/index.html'
    const post = new Request(input, { method: 'POST' })
    await fetch(post)
    expect(original.mock.calls[0]![0]).toBe(post)
    const init = { method: 'POST', body: 'fixture' }
    await fetch(new Request(input), init)
    expect(original.mock.calls[1]![1]).toBe(init)
    await fetch(post, { method: 'GET' })
    expect(original.mock.calls[2]![1].cache).toBe('no-store')
  })
  it('installs once and rejects a different profile within the same document', async () => {
    install(address()); const wrapped = window.fetch
    install(address()); expect(window.fetch).toBe(wrapped)
    expect(() => install(location.origin + '/changed')).toThrow('刷新页面')
    expect(window.fetch).toBe(wrapped)
    await fetch(address() + '/uranus-cockpit-app/')
    expect(original).toHaveBeenCalledOnce()
  })
  it.each(['https://external.example/sdk', '/sdk?query=1', '/sdk#part', '/'])('rejects invalid asset scopes: %s', path => {
    expect(() => install(new URL(path, location.origin).href)).toThrow('同源资源路径')
    expect(window.fetch).toBe(original)
  })
})

describe('installation through actual runtime configuration', () => {
  it.each(['runtime', 'vite'])('uses the normalized %s path selected by useFH2Config', async source => {
    vi.stubEnv('VITE_FH2_ADDRESS', 'https://platform.example')
    vi.stubEnv('VITE_FH2_BASE_URL', 'https://gateway.example/api')
    vi.stubEnv('VITE_FH2_COCKPIT_ASSET_PATH', '/build/cockpit/')
    vi.stubGlobal('__FH_CONFIG__', source === 'runtime' ? { FH2_COCKPIT_ASSET_PATH: '/runtime/cockpit/' } : undefined)
    const { selectCockpitAssets } = await import('./superdockCockpit')
    const { useFH2Config } = await import('@/composables/useFH2Config')
    selectCockpitAssets(true)
    const config = useFH2Config()
    expect(config.address).toBe(location.origin + (source === 'runtime' ? '/runtime/cockpit' : '/build/cockpit'))
    await fetch(config.address + '/uranus-cockpit-app/index.html')
    expect(original.mock.calls[0]![1].cache).toBe('no-store')
    await fetch('/superdock/uranus-cockpit-app/index.html')
    expect(original.mock.calls[1]![0]).toBe('/superdock/uranus-cockpit-app/index.html')
    expect(original.mock.calls[1]![1]).toBeUndefined()
  })
  it('does not install a fetch wrapper for native SDK configuration', async () => {
    vi.stubEnv('VITE_FH2_ADDRESS', 'https://platform.example')
    vi.stubEnv('VITE_FH2_BASE_URL', 'https://gateway.example/api')
    vi.stubGlobal('__FH_CONFIG__', undefined)
    const { useFH2Config } = await import('@/composables/useFH2Config')
    useFH2Config()
    expect(window.fetch).toBe(original)
  })
})
