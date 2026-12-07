import { describe, it, expect } from 'vitest'
import { zipSync, strToU8 } from 'fflate'
import { parseWaylineKmz, parseWaylineXml } from './waylinePreview'
const point = (index: number, coordinates: string) => `<Placemark><wpml:index>${index}</wpml:index><Point><coordinates>${coordinates}</coordinates></Point><wpml:executeHeight>60</wpml:executeHeight></Placemark>`
const xml = (content: string) => `<kml xmlns="http://www.opengis.net/kml/2.2" xmlns:wpml="http://www.dji.com/wpmz/1.0.6"><Document>${content}</Document></kml>`
const folder = (content: string) => `<Folder><wpml:executeHeightMode>relativeToStartPoint</wpml:executeHeightMode>${content}</Folder>`
describe('wayline horizontal geometry', () => {
  it('orders by waypoint index and does not treat relative height as ellipsoid height', () => {
    const result = parseWaylineXml(xml(folder(point(1,'114.2,22.6')+point(0,'114.1,22.5'))))
    expect(result[0]?.points).toEqual([{longitude:114.1,latitude:22.5,index:0},{longitude:114.2,latitude:22.6,index:1}])
  })
  it('keeps separate legs and repeated indices in different legs separate', () => {
    expect(parseWaylineXml(xml(folder(point(0,'114,22'))+folder(point(0,'115,23'))))).toHaveLength(2)
  })
  it('uses executable WPML rather than template points or media', async () => {
    const data = zipSync({'wpmz/template.kml':strToU8(xml(folder(point(0,'115,23')))),'wpmz/waylines.wpml':strToU8(xml(folder(point(0,'114,22')))),'wpmz/res/image.bin':new Uint8Array(100)})
    expect((await parseWaylineKmz(data))[0]?.points[0]?.longitude).toBe(114)
  })
  it('supports point-only template fallback but never invents a flight path from a polygon', async () => {
    expect(await parseWaylineKmz(zipSync({'wpmz/template.kml':strToU8(xml(folder(point(0,'114,22'))))}))).toHaveLength(1)
    expect(()=>parseWaylineXml(xml(folder('<Placemark><Polygon><coordinates>114,22</coordinates></Polygon></Placemark>')))).toThrow()
  })
  it.each(['','0,0','181,22','114,91','NaN,22',',22','114,','114,22 115,23'])('rejects invalid coordinates without connecting across missing points: %s', value => {
    expect(()=>parseWaylineXml(xml(folder(point(0,'114,22')+point(1,value)+point(2,'115,23'))))).toThrow()
  })
  it('rejects malformed XML and duplicate waypoint indices', () => {
    expect(()=>parseWaylineXml('<kml>')).toThrow()
    expect(()=>parseWaylineXml(xml(folder(point(0,'114,22')+point(0,'115,23'))))).toThrow()
  })
  it('rejects unavailable geometry and oversized XML before decompression', async () => {
    await expect(parseWaylineKmz(zipSync({'other.txt':strToU8('x')}))).rejects.toThrow()
    await expect(parseWaylineKmz(zipSync({'wpmz/waylines.wpml':new Uint8Array(8*1024*1024+1)}))).rejects.toThrow()
  })
})

it('rejects missing waypoint geometry or missing indices instead of bridging a gap', () => {
  expect(() => parseWaylineXml(xml(folder(point(0, '114,22') + '<Placemark><wpml:index>1</wpml:index></Placemark>' + point(2, '115,23'))))).toThrow('geometry')
  expect(() => parseWaylineXml(xml(folder(point(0, '114,22') + point(2, '115,23'))))).toThrow('index')
})
it('rejects ambiguous geometry files instead of choosing arbitrary archive order', async () => {
  const content = strToU8(xml(folder(point(0, '114,22'))))
  await expect(parseWaylineKmz(zipSync({ 'a/waylines.wpml': content, 'b/waylines.wpml': content }))).rejects.toThrow('Ambiguous')
})
it('bounds actual decompressed output even when the local header understates its size', async () => {
  const data = zipSync({ 'wpmz/waylines.wpml': new Uint8Array(8 * 1024 * 1024 + 1) })
  new DataView(data.buffer, data.byteOffset, data.byteLength).setUint32(22, 1, true)
  await expect(parseWaylineKmz(data)).rejects.toThrow('limit')
})
it('rejects truncated geometry and supports cancellation before decompression', async () => {
  const data = zipSync({ 'wpmz/waylines.wpml': strToU8(xml(folder(point(0, '114,22')))) })
  await expect(parseWaylineKmz(data.subarray(0, 65))).rejects.toThrow()
  const controller = new AbortController(); controller.abort()
  await expect(parseWaylineKmz(data, controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
})
