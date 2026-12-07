const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
const source=fs.readFileSync(__dirname+'/../patches/tts-controller.js','utf8');
const built=fs.readFileSync(__dirname+'/../dist/superdock/uranus-cockpit-app/static/js/index.d70b1409.js','utf8');assert(built.includes(source),'Built cockpit must include this exact controller');
function rig(options={}){
 let clock=0,selected='gw',cap=true;const packets=[],speaker={tts_type:0,tts_language:0,tts_speed:50,tts_volume:30,play_volume:30,system_state:0,work_mode:1};
 const ext={drcPsdkStateData:{2:{psdk_type:5,speaker}},drcPsdkSpeakerPlayProgress:{2:{status:'success',progress:{step_key:'play'}}}};
 const command={drcChannelReady:{gw:true},realtimeChannel:{sendMessage(packet,cb){packets.push(packet);options.onSend?.(packet,c,ext);if(options.reject===packet.method)return cb({result:327001});
 if(packet.method==='drc_speaker_tts_set'&&!options.noTelemetry)Object.assign(speaker,{tts_type:packet.data.type,tts_language:packet.data.language,tts_speed:packet.data.speed});
 if(packet.method==='drc_speaker_tts_play_start'&&!options.noProgress)ext.drcPsdkSpeakerPlayProgress[2]=options.failedProgress?{result:327075,status:'failed',progress:{step_key:'encoding'}}:{result:0,status:'success',progress:{step_key:'play'}};
 if(packet.method==='drc_speaker_play_stop')speaker.system_state=0;cb({result:0});}}};
 let timerId=0;const timers=new Set();const c={Map,Error,Number,Object,Date:{now:()=>clock},ee:{Kh:x=>x},a6:{value:true},p2:()=>ext,rA:()=>({canUseDrcPsdk:cap}),ia:()=>({selectedDeviceSn:{gatewaySn:selected}}),io:()=>command,sdOriginalTtsMd5:t=>crypto.createHash('md5').update(t).digest('hex'),setTimeout:(f,ms)=>{const id=++timerId;timers.add(id);if(ms===100)queueMicrotask(()=>{if(timers.delete(id)){clock+=ms;f()}});return id},clearTimeout:id=>timers.delete(id)};
 vm.createContext(c);vm.runInContext(source,c);return{c,packets,speaker,ext,command,switch:()=>selected='other',disconnect:()=>cap=false};
}
const params={type:1,language:1,speed:65},resource={name:'语音测试',content:'语音测试。'};
(async()=>{
 let t=rig(),before={...t.speaker};await t.c.sdTtsPlay('gw',2,resource);assert.deepEqual(t.packets.map(x=>x.method),['drc_speaker_tts_play_start']);assert.deepEqual(t.speaker,before);assert.equal(t.packets[0].data.tts.md5,crypto.createHash('md5').update(resource.content).digest('hex'));
 t=rig();await t.c.sdTtsApply('gw',2,params,t.c.sdTtsReadParams(2));assert.equal(t.packets.length,1);assert.equal(t.packets[0].method,'drc_speaker_tts_set');assert.equal(t.packets[0].data.volume,30);assert.equal(t.speaker.play_volume,30);assert.equal(t.speaker.tts_language,1);
 t=rig();assert.throws(()=>t.c.sdTtsValidate({...params,language:2}));await assert.rejects(()=>t.c.sdTtsApply('gw',2,params,{type:0,language:1,speed:50}),/设置已变化/);assert.equal(t.packets.length,0);
 t=rig({noTelemetry:true});await assert.rejects(()=>t.c.sdTtsApply('gw',2,params),/尚未确认设置/);assert.equal(t.packets.length,1);assert(t.c.sdTtsStatus('gw',2).error);
 t=rig({reject:'drc_speaker_tts_set'});await assert.rejects(()=>t.c.sdTtsApply('gw',2,params),/327001/);assert.equal(t.packets.length,1);
 t=rig({noProgress:true});await assert.rejects(()=>t.c.sdTtsPlay('gw',2,resource),/未收到播放成功/);assert.notEqual(t.c.sdTtsStatus('gw',2).message,'设备已开始播放');
 t=rig({failedProgress:true});await assert.rejects(()=>t.c.sdTtsPlay('gw',2,resource),/327075/);
 t=rig({onSend:(p,c)=>c.sdTtsCancel('gw',2)});await assert.rejects(()=>t.c.sdTtsPlay('gw',2,resource),/取消/);
 for(const action of ['switch','disconnect']){t=rig();t[action]();await assert.rejects(()=>t.c.sdTtsPlay('gw',2,resource),/连接/);assert.equal(t.packets.length,0)}
 t=rig();t.speaker.system_state=2;await assert.rejects(()=>t.c.sdTtsApply('gw',2,params),/结束当前/);await assert.rejects(()=>t.c.sdTtsPlay('gw',2,resource),/结束当前/);assert.equal(t.packets.length,0);await t.c.sdTtsStop('gw',2);assert.equal(t.packets[0].method,'drc_speaker_play_stop');
 t=rig();await assert.rejects(()=>t.c.sdTtsPlay('gw',2,{name:'x',text:' '}));assert.equal(t.packets.length,0);
 // No silent parameter fallback and concurrent operations cannot race.
 t=rig();const run=t.c.sdTtsApply('gw',2,params);await assert.rejects(()=>t.c.sdTtsPlay('gw',2,resource),/正在处理/);await run;
 t=rig();t.speaker.tts_language=undefined;await assert.rejects(()=>t.c.sdTtsPlay('gw',2,resource),/有效/);assert.equal(t.packets.length,0);
 // A cancelled playback must not overwrite a newer successful stop status.
 t=rig({noProgress:true});const playing=t.c.sdTtsPlay('gw',2,resource);const cancelled=assert.rejects(playing,/取消/);await t.c.sdTtsStop('gw',2);await cancelled;assert.equal(t.c.sdTtsStatus('gw',2).message,'已停止');assert.equal(t.c.sdTtsStatus('gw',2).error,'');
 // Stop itself owns the operation until acknowledgement and state confirmation.
 t=rig();let stopReply;t.command.realtimeChannel.sendMessage=(_packet,cb)=>{stopReply=cb};const stopping=t.c.sdTtsStop('gw',2);await assert.rejects(()=>t.c.sdTtsPlay('gw',2,resource),/正在处理/);await assert.rejects(()=>t.c.sdTtsStop('gw',2),/正在停止/);stopReply({result:0});await stopping;assert.equal(t.c.sdTtsStatus('gw',2).message,'已停止');
 const result={passed:true,checks:['text playback emits only play, never configuration or volume','explicit apply emits only configuration, never play','configuration preserves volume','optimistic concurrency protects drafts','telemetry confirmation required','configuration rejection surfaced','ACK/stale success cannot imply play success','device failure progress surfaced','cancel tracking','device switch/disconnect prevent writes','busy device prevents writes, stop works','invalid text rejected','operations serialized','missing params do not default silently','cancelled playback cannot overwrite newer stop status','stop serializes concurrent play and duplicate stop']};fs.writeFileSync(__dirname+'/../dist/controller-tests.json',JSON.stringify(result,null,2));console.log(result)
})().catch(e=>{console.error(e);process.exit(1)});
