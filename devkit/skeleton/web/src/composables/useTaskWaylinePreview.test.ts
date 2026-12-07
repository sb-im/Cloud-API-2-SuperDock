import { effectScope, ref } from 'vue'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { fetchWaylinePreview } from '@/api/waylinePreview'
import { useTaskWaylinePreview } from './useTaskWaylinePreview'
import type { WaylineLeg } from '@/utils/waylinePreview'
vi.mock('@/api/waylinePreview', () => ({fetchWaylinePreview:vi.fn()}))
const request = vi.mocked(fetchWaylinePreview)
const leg = [{id:'0',points:[{index:0,longitude:114,latitude:22}]}]
let scope: ReturnType<typeof effectScope>
beforeEach(()=>{request.mockReset();scope=effectScope()})
afterEach(()=>scope.stop())
it('does not let a previous route response replace the newly selected route',async()=>{
 let done!: (v:WaylineLeg[])=>void
 request.mockReturnValueOnce(new Promise(resolve=>{done=resolve})).mockResolvedValueOnce([{...leg[0]!,id:'new'}])
 const uuid=ref<string|null>('old');const state=scope.run(()=>useTaskWaylinePreview(uuid))!;const oldSignal=request.mock.calls[0]![1]!;uuid.value='new';await flushPromises();expect(oldSignal.aborted).toBe(true);done(leg);await flushPromises();expect(state.legs.value[0]?.id).toBe('new')
 uuid.value=null;await flushPromises();expect(state.legs.value).toEqual([])
})
it('clears an old route on failure, retries and ignores unmounted responses',async()=>{
 request.mockResolvedValueOnce(leg).mockRejectedValueOnce(Error('missing')).mockResolvedValueOnce(leg)
 const state=scope.run(()=>useTaskWaylinePreview(ref('route')))!;await flushPromises();expect(state.legs.value).toHaveLength(1)
 await state.reload();expect(state.legs.value).toEqual([]);expect(state.message.value).toBeTruthy()
 await state.reload();expect(state.legs.value).toHaveLength(1);expect(state.message.value).toBe('')
 let done!: (v:WaylineLeg[])=>void;request.mockReturnValueOnce(new Promise(resolve=>{done=resolve}));const pending=state.reload();const signal=request.mock.calls.at(-1)![1]!;scope.stop();expect(signal.aborted).toBe(true);done(leg);await pending;expect(state.legs.value).toEqual([])
})
