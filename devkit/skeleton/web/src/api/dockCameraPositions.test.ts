import { afterEach, expect, it, vi } from 'vitest'
import { readDockCamera, changeDockPosition } from './dockCameraPositions'
import { authFetch } from './auth'
vi.mock('./auth', () => ({ getToken: () => 'synthetic-token', authFetch: vi.fn() }))
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks() })
const cam = { camera_index:'0', video_list:[{video_index:'normal'}], camera_position:1, available_camera_positions:[0,1,1,-1,1.2] }
function response(cameras: object[]) { return { ok:true,json:async()=>({code:0,data:{list:[{sn:'dock',properties:{live_capacity:{value:{device_list:[{sn:'dock',camera_list:cameras}]}}}}]}}) } }
it('uses only reported valid positions for the exact device', async()=>{
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue(response([cam])))
 expect(await readDockCamera('dock')).toEqual({camera:'0',video:'normal',positions:[0,1],current:1})
 expect(await readDockCamera('other')).toBeNull()
})
it('does not choose an ambiguous stream', async()=>{
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue(response([cam,cam])))
 expect(await readDockCamera('dock')).toBeNull()
})
it('rejects unsupported positions before sending a command', async()=>{
 await expect(changeDockPosition('dock',{camera:'0',video:'normal',positions:[0,1],current:0},2)).rejects.toThrow()
 expect(authFetch).not.toHaveBeenCalled()
})
it('checks the command response instead of assuming a switch succeeded', async()=>{
 vi.mocked(authFetch).mockResolvedValue({ok:true,json:async()=>({code:10})} as Response)
 await expect(changeDockPosition('dock',{camera:'0',video:'normal',positions:[0,1],current:0},1)).rejects.toThrow()
})

it.each([null, { ...cam, available_camera_positions: {} }, { ...cam, video_list: [null] }])('ignores unusable camera data: %o',async value=>{
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue(response([value] as object[])))
 expect(await readDockCamera('dock')).toBeNull()
})
