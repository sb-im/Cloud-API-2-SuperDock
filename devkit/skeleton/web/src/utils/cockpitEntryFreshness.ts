/** Refresh only the mutable adapted cockpit HTML; hashed assets keep normal caching. */
let installation: { address: string; fetch: typeof window.fetch } | undefined

export function installCockpitEntryFreshness(assetAddress: string): void {
  const asset = new URL(assetAddress)
  if (asset.origin !== window.location.origin || asset.username || asset.password || asset.search || asset.hash
    || !/^\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+$/.test(asset.pathname)) {
    throw new Error('驾驶舱缓存入口必须使用已规范化的同源资源路径')
  }
  if (installation?.fetch === window.fetch) {
    if (installation.address !== asset.href) throw new Error('驾驶舱资源路径已改变，请刷新页面')
    return
  }
  if (typeof window.fetch !== 'function') throw new Error('浏览器不支持驾驶舱所需的 fetch')
  const original = window.fetch
  const entry = asset.pathname + '/uranus-cockpit-app/'
  const version = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
  const wrapped: typeof window.fetch = function (input, init) {
    let url: URL
    try {
      url = new URL(input instanceof Request ? input.url : String(input), window.location.href)
    } catch {
      return original.call(window, input, init)
    }
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    if (method.toUpperCase() !== 'GET' || url.origin !== asset.origin
      || (url.pathname !== entry && url.pathname !== entry + 'index.html')) {
      return original.call(window, input, init)
    }
    url.searchParams.set('entry_version', version)
    const request = input instanceof Request ? new Request(url.href, input) : url.href
    return original.call(window, request, { ...init, cache: 'no-store' })
  }
  window.fetch = wrapped
  installation = { address: asset.href, fetch: wrapped }
}
