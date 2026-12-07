export interface WaylinePoint { longitude: number; latitude: number; index: number }
export interface WaylineLeg { id: string; points: WaylinePoint[] }
const MAX_XML_BYTES = 8 * 1024 * 1024
const MAX_POINTS = 10000
const children = (el: Element, name: string) => Array.from(el.children).filter(child => child.localName === name)

/** Only horizontal geometry is drawn: WPML relative heights are not ellipsoid heights. */
export function parseWaylineXml(xml: string): WaylineLeg[] {
  if (/<!DOCTYPE/i.test(xml) || xml.length > MAX_XML_BYTES) throw Error('Unsupported route XML')
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  if (doc.getElementsByTagName('parsererror').length) throw Error('Invalid route XML')
  const legs: WaylineLeg[] = []
  let total = 0
  for (const folder of Array.from(doc.getElementsByTagNameNS('*', 'Folder'))) {
    const points: WaylinePoint[] = []
    const indices = new Set<number>()
    for (const placemark of children(folder, 'Placemark')) {
      const point = children(placemark, 'Point')[0]
      if (!point) throw Error('Missing waypoint geometry')
      const text = children(point, 'coordinates')[0]?.textContent?.trim()
      if (!text || text.split(/\s+/).length !== 1) throw Error('Invalid route coordinates')
      const fields = text.split(',')
      if (fields.length < 2 || fields.length > 3 || !fields[0]?.trim() || !fields[1]?.trim()) throw Error('Missing route coordinates')
      const [longitude, latitude] = fields.map(Number)
      if (!Number.isFinite(longitude) || !Number.isFinite(latitude) || Math.abs(longitude!) > 180 || Math.abs(latitude!) > 90 || (longitude === 0 && latitude === 0)) throw Error('Invalid route position')
      const indexText = children(placemark, 'index')[0]?.textContent?.trim()
      const index = indexText ? Number(indexText) : points.length
      if (!Number.isSafeInteger(index) || index < 0 || indices.has(index)) throw Error('Invalid waypoint index')
      indices.add(index)
      points.push({ longitude: longitude!, latitude: latitude!, index })
      if (++total > MAX_POINTS) throw Error('Too many preview points')
    }
    points.sort((a, b) => a.index - b.index)
    if (points.some((p, i) => i > 0 && p.index !== points[i - 1]!.index + 1)) throw Error('Missing waypoint index')
    if (points.length) legs.push({ id: children(folder, 'waylineId')[0]?.textContent?.trim() || String(legs.length), points })
  }
  if (!legs.length) throw Error('No executable waypoints available')
  return legs
}

export async function parseWaylineKmz(bytes: Uint8Array, signal?: AbortSignal): Promise<WaylineLeg[]> {
  signal?.throwIfAborted()
  if (bytes.length > 32 * 1024 * 1024) throw Error('Wayline exceeds preview limit')
  const { Unzip, UnzipInflate, strFromU8 } = await import('fflate')
  signal?.throwIfAborted()
  const files = new Map<string, { chunks: Uint8Array[]; size: number; done: boolean }>()
  const active: Array<{ terminate: () => void }> = []
  let entries = 0
  const unzip = new Unzip(file => {
    if (++entries > 512) throw Error('Too many archive entries')
    const name = /(?:^|\/)(waylines\.wpml|template\.kml)$/.exec(file.name)?.[1]
    if (!name) return
    if (files.has(name)) throw Error('Ambiguous route geometry files')
    if (file.originalSize !== undefined && file.originalSize > MAX_XML_BYTES) throw Error('Route XML exceeds preview limit')
    const result = { chunks: [] as Uint8Array[], size: 0, done: false }
    files.set(name, result)
    active.push(file)
    file.ondata = (error, data, final) => {
      if (error) throw error
      result.size += data.length
      if (result.size > MAX_XML_BYTES) throw Error('Route XML exceeds preview limit')
      result.chunks.push(data)
      result.done = final
    }
    file.start()
  })
  unzip.register(UnzipInflate)
  try {
    // Small compressed chunks bound each decompression step, even with forged size metadata.
    for (let offset = 0; offset < bytes.length; offset += 1024) {
      signal?.throwIfAborted()
      unzip.push(bytes.subarray(offset, offset + 1024), offset + 1024 >= bytes.length)
      if (offset > 0 && offset % (256 * 1024) === 0) await new Promise(resolve => setTimeout(resolve, 0))
    }
    signal?.throwIfAborted()
    if ([...files.values()].some(file => !file.done)) throw Error('Incomplete route geometry file')
    const source = files.get('waylines.wpml') ?? files.get('template.kml')
    if (!source) throw Error('Route geometry file missing')
    const data = new Uint8Array(source.size)
    let offset = 0
    for (const chunk of source.chunks) { data.set(chunk, offset); offset += chunk.length }
    return parseWaylineXml(strFromU8(data))
  } finally { active.forEach(file => file.terminate()) }
}
