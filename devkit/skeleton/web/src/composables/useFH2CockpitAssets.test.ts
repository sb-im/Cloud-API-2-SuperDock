import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { runInNewContext } from 'node:vm'
const runtime = vi.hoisted(() => ({ path: '' }))
vi.mock('@/utils/runtimeConfig', () => ({ getRuntimeConfig: (key: string, fallback = '') => key === 'FH2_COCKPIT_ASSET_PATH' ? runtime.path || fallback : ({
  FH2_ADDRESS: 'https://platform.example', FH2_ASSET_HOST: 'https://assets.example/native',
  FH2_BASE_URL: 'https://gateway.example/api', FH2_PRJ_ID: 'fixture-project',
}[key] ?? fallback) }))
beforeEach(() => { vi.resetModules(); runtime.path = ''; vi.stubGlobal('fetch', vi.fn()) })
afterEach(() => vi.unstubAllGlobals())
describe('cockpit SDK resource ownership', () => {
  it('changes only the asset host for a supported cockpit and locks that choice', async () => {
    const assets = await import('@/utils/superdockCockpit')
    const { useFH2Config } = await import('./useFH2Config')
    assets.selectCockpitAssets(true)
    const cfg = useFH2Config()
    expect(cfg.address).toBe(location.origin + '/superdock')
    expect(cfg.baseUrl).toBe('https://gateway.example/api')
    expect(cfg.wssUrl).toBe('wss://gateway.example/api/openapi/v0.9/notification/ws/v1/notifications')
    expect(cfg.prjId).toBe('fixture-project')
    expect(assets.selectCockpitAssets(false)).toBe(false)
  })
  it('preserves the configured native assets and prevents mixing in adapted SDK assets later', async () => {
    const assets = await import('@/utils/superdockCockpit')
    const { useFH2Config } = await import('./useFH2Config')
    expect(useFH2Config().address).toBe('https://assets.example/native')
    expect(assets.selectCockpitAssets(true)).toBe(false)
  })
})


describe('deployment-neutral cockpit asset path', () => {
  it('uses a configured path and normalizes its trailing slash', async () => {
    runtime.path = '/sdk/cockpit/'
    const assets = await import('@/utils/superdockCockpit')
    const { useFH2Config } = await import('./useFH2Config')
    assets.selectCockpitAssets(true)
    expect(useFH2Config().address).toBe(location.origin + '/sdk/cockpit')
  })
  it.each(['https://external.example/sdk', '//external.example/sdk', '/sdk?token=fixture', '/sdk#fragment', '/', '/sdk/../other', '/sdk/%2e%2e/other', '/sdk/file.name', '/sdk\\other'])('rejects a non-path or decorated asset location: %s', async path => {
    runtime.path = path
    const assets = await import('@/utils/superdockCockpit')
    const { useFH2Config } = await import('./useFH2Config')
    assets.selectCockpitAssets(true)
    expect(() => useFH2Config()).toThrow('FH2_COCKPIT_ASSET_PATH')
    expect(assets.selectCockpitAssets(false)).toBe(true)
  })
})

// Execute only the real entrypoint's config generation, never its nginx/deployment section.
describe('container runtime cockpit configuration', () => {
  it.each([undefined, '/sdk/cockpit/', "/sdk/quote'\\value"])(
    'injects an escaped runtime path: %s', path => {
      const directory = mkdtempSync(join(tmpdir(), 'cockpit-config-'))
      try {
        const output = join(directory, 'config.js')
        const entry = readFileSync(resolve('docker-entrypoint.sh'), 'utf8')
        expect(entry).toContain('\nNGINX_CONF=')
        const script = entry.split('\nNGINX_CONF=')[0]!.replace('/usr/share/nginx/html/config.js', '"$FH_TEST_CONFIG_FILE"')
        execFileSync('sh', ['-c', script], { env: {
          PATH: process.env.PATH, FH_TEST_CONFIG_FILE: output,
          ...(path === undefined ? {} : { VITE_FH2_COCKPIT_ASSET_PATH: path }),
        } })
        const context = { window: {} as { __FH_CONFIG__?: Record<string, string> } }
        runInNewContext(readFileSync(output, 'utf8'), context)
        expect(context.window.__FH_CONFIG__?.FH2_COCKPIT_ASSET_PATH).toBe(path ?? '/superdock')
      } finally { rmSync(directory, { recursive: true, force: true }) }
    },
  )
})
