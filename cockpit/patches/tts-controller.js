/* Separate read state, explicit configuration writes, and text-only playback. */
const sdTtsJobs=new Map(),sdTtsView=ee.Kh({});
let sdTtsSeq=Date.now()%1000000000;
function sdTtsState(index){return p2().drcPsdkStateData?.[index]?.speaker}
function sdTtsNative(index){return !!a6.value&&p2().drcPsdkStateData?.[index]?.psdk_type===5}
function sdTtsKey(gateway,index){return gateway+':'+index}
function sdTtsStatus(gateway,index){return sdTtsView[sdTtsKey(gateway,index)]||{busy:false,message:'',error:''}}
function sdTtsSetStatus(gateway,index,status){sdTtsView[sdTtsKey(gateway,index)]=status}
function sdTtsValidate(p){
 if(![0,1].includes(p?.type)||![0,1].includes(p?.language)||!Number.isInteger(p?.speed)||p.speed<0||p.speed>100)throw Error('请选择有效的音色、语言和语速');
 return {type:p.type,language:p.language,speed:p.speed};
}
function sdTtsReadParams(index){const s=sdTtsState(index);return{type:s?.tts_type,language:s?.tts_language,speed:s?.tts_speed}}
function sdTtsReady(gateway,index){
 if(ia().selectedDeviceSn.gatewaySn!==gateway||!sdTtsNative(index)||!rA().canUseDrcPsdk||!io().drcChannelReady?.[gateway]||!io().realtimeChannel)throw Error('喊话器未连接或设备已切换');
}
function sdTtsIdle(gateway,index){sdTtsReady(gateway,index);const s=sdTtsState(index);if(s?.system_state!==0||![0,1,5].includes(s?.work_mode))throw Error('请先结束当前喊话，再操作')}
function sdTtsSend(gateway,index,method,data){
 sdTtsReady(gateway,index);
 if(!['drc_speaker_tts_set','drc_speaker_tts_play_start','drc_speaker_play_stop'].includes(method))throw Error('无效喊话指令');
 return new Promise((resolve,reject)=>{let done=false;const finish=(e,r)=>{if(done)return;done=true;clearTimeout(timer);e?reject(e):resolve(r)};const timer=setTimeout(()=>finish(Error('设备回执超时，请查看当前设备状态')),10000);
 try{io().realtimeChannel.sendMessage({method,seq:++sdTtsSeq,data:{...data,psdk_index:index}},r=>r?.result===0?finish(null,r):finish(Error('喊话器返回错误：'+(r?.result??'未知'))))}catch(e){finish(e)}});
}
async function sdTtsWait(check,guard,message,timeout=6000){const end=Date.now()+timeout;while(true){guard();if(check())return;if(Date.now()>=end)throw Error(message);await new Promise(r=>setTimeout(r,100))}}
function sdTtsCancel(gateway,index){const job=sdTtsJobs.get(sdTtsKey(gateway,index));if(job)job.cancelled=true}
async function sdTtsOperation(gateway,index,kind,run){
 const key=sdTtsKey(gateway,index);if(sdTtsJobs.has(key))throw Error('喊话器正在处理，请稍后重试');
 const job={cancelled:false,kind};const guard=()=>{if(job.cancelled)throw Error('已取消本次操作');sdTtsReady(gateway,index)};
 sdTtsJobs.set(key,job);sdTtsSetStatus(gateway,index,{busy:true,message:kind==='settings'?'正在应用设置':'正在发送文字',error:''});
 const report=message=>{if(sdTtsJobs.get(key)===job)sdTtsSetStatus(gateway,index,{busy:true,message,error:''})};
 try{sdTtsIdle(gateway,index);const value=await run(guard,report);guard();if(sdTtsJobs.get(key)===job)sdTtsSetStatus(gateway,index,{busy:false,message:kind==='settings'?'设置已由设备确认':'设备已开始播放',error:''});return value}
 catch(e){if(sdTtsJobs.get(key)===job)sdTtsSetStatus(gateway,index,{busy:false,message:'',error:e.message});throw e}
 finally{if(sdTtsJobs.get(key)===job)sdTtsJobs.delete(key)}
}
async function sdTtsApply(gateway,index,params,expected){
 const p=sdTtsValidate(params);
 return sdTtsOperation(gateway,index,'settings',async guard=>{
  const current=sdTtsReadParams(index);sdTtsValidate(current);
  if(expected&&['type','language','speed'].some(k=>expected[k]!==current[k]))throw Error('设备设置已变化，请先重置草稿再修改');
  const s=sdTtsState(index),volume=s?.tts_volume??s?.play_volume;
  if(!Number.isInteger(volume)||volume<0||volume>100)throw Error('等待设备上报有效音量');
  guard();await sdTtsSend(gateway,index,'drc_speaker_tts_set',{...p,volume});
  await sdTtsWait(()=>{const actual=sdTtsReadParams(index);return ['type','language','speed'].every(k=>actual[k]===p[k])},guard,'已收到回执，但设备尚未确认设置');
 });
}
async function sdTtsPlay(gateway,index,resource){
 const name=resource.name?.trim(),text=(resource.text??resource.content)?.trim();
 if(!name||name.length>20||!text||text.length>300)throw Error('标题需为1–20字，正文需为1–300字');
 return sdTtsOperation(gateway,index,'play',async(guard,report)=>{
  // Configuration is read-only here. Playback never changes voice/language/speed/volume.
  sdTtsValidate(sdTtsReadParams(index));let last=p2().drcPsdkSpeakerPlayProgress?.[index];
  guard();await sdTtsSend(gateway,index,'drc_speaker_tts_play_start',{tts:{name,text,md5:sdOriginalTtsMd5(text)}});
  await sdTtsWait(()=>{const event=p2().drcPsdkSpeakerPlayProgress?.[index];if(!event||event===last)return false;last=event;
   if(event.status==='failed'||(Number.isFinite(event.result)&&event.result!==0))throw Error('播放失败，错误码：'+(event.result??'未知'));
   const step=event.progress?.step_key,labels={change_work_mode:'切换播放模式',tts_processing:'合成文字',encoding:'编码音频',upload:'上传至喊话器',play:'设备已开始播放'};
   report((labels[step]||'处理中')+(step==='play'?'':' '+(event.progress?.percent??0)+'%'));
   return step==='play'&&event.status==='success';
  },guard,'未收到播放成功进度，请查看设备状态',60000);
 });
}
async function sdTtsStop(gateway,index){
 const key=sdTtsKey(gateway,index),previous=sdTtsJobs.get(key);
 if(previous?.kind==='stop')throw Error('正在停止，请稍后重试');
 if(previous)previous.cancelled=true;
 const job={cancelled:false,kind:'stop'};
 const guard=()=>{if(job.cancelled)throw Error('已取消本次操作');sdTtsReady(gateway,index)};
 sdTtsJobs.set(key,job);sdTtsSetStatus(gateway,index,{busy:true,message:'正在停止',error:''});
 try{
  guard();await sdTtsSend(gateway,index,'drc_speaker_play_stop',{});
  await sdTtsWait(()=>sdTtsState(index)?.system_state===0,guard,'设备尚未确认停止');
  if(sdTtsJobs.get(key)===job)sdTtsSetStatus(gateway,index,{busy:false,message:'已停止',error:''});
 }catch(e){if(sdTtsJobs.get(key)===job)sdTtsSetStatus(gateway,index,{busy:false,message:'',error:e.message});throw e}
 finally{if(sdTtsJobs.get(key)===job)sdTtsJobs.delete(key)}
}
