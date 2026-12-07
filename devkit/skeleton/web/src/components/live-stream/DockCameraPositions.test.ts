import { afterEach, expect, it, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import DockCameraPositions from './DockCameraPositions.vue'
import { readDockCamera, changeDockPosition, type DockCamera } from '@/api/dockCameraPositions'
vi.mock('@/api/dockCameraPositions',()=>({readDockCamera:vi.fn(),changeDockPosition:vi.fn()}))
const source:DockCamera={camera:'0',video:'normal',positions:[0,1],current:0}
afterEach(()=>{vi.resetAllMocks();vi.useRealTimers()})
it('requires playback and distinguishes submission from reported state',async()=>{
 vi.mocked(readDockCamera).mockResolvedValue(source)
 const w=mount(DockCameraPositions,{props:{sn:'dock',playing:false}});await flushPromises()
 expect(w.get('button').attributes('disabled')).toBeDefined()
 await w.setProps({playing:true});await w.findAll('button')[1]!.trigger('click');await flushPromises()
 expect(changeDockPosition).toHaveBeenCalledWith('dock',source,1,expect.any(AbortSignal))
 expect(w.text()).toContain('已提交');expect(w.text()).toContain('上报：舱内');w.unmount()
})
it('ignores old capabilities after the selected device changes',async()=>{
 let finish!:(value:DockCamera)=>void
 vi.mocked(readDockCamera).mockReturnValueOnce(new Promise(r=>{finish=r})).mockResolvedValueOnce({...source,positions:[2,3]})
 const w=mount(DockCameraPositions,{props:{sn:'first',playing:true}})
 await w.setProps({sn:'second'});await flushPromises();finish(source);await flushPromises()
 expect(w.findAll('button').map(b=>b.text())).toEqual(['辅助 2','镜位 3']);w.unmount()
})

it('cancels an old read on device switch and the active read on unmount',async()=>{
 vi.mocked(readDockCamera).mockReturnValue(new Promise(()=>{}))
 const w=mount(DockCameraPositions,{props:{sn:'first',playing:true}})
 const first=vi.mocked(readDockCamera).mock.calls[0]![1]!
 await w.setProps({sn:'second'});expect(first.aborted).toBe(true)
 const second=vi.mocked(readDockCamera).mock.calls[1]![1]!
 w.unmount();expect(second.aborted).toBe(true)
})
it('disables commands on failed capability refresh and does not overlap polling',async()=>{
 vi.useFakeTimers()
 vi.mocked(readDockCamera).mockRejectedValueOnce(Error('offline')).mockReturnValue(new Promise(()=>{}))
 const w=mount(DockCameraPositions,{props:{sn:'dock',playing:true}});await flushPromises()
 expect(w.text()).toContain('镜位读取失败');expect(w.findAll('button')).toHaveLength(0)
 await vi.advanceTimersByTimeAsync(30000)
 expect(readDockCamera).toHaveBeenCalledTimes(2);expect(changeDockPosition).not.toHaveBeenCalled();w.unmount()
})
