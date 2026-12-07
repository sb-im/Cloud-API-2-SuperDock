"""Keep reported TTS volume/language/speed instead of resetting defaults."""
def apply(source):
    s = source
    old='setTtsDrcFn:async function(e,t,i,n){try{a.canUseDrcPsdk&&await pY({method:"drc_speaker_tts_set",data:{psdk_index:e,volume:100,type:t,language:i,speed:50}}),tV({message:pM.speakerSetSuccess})}catch(e){tV({code:e.code,type:"error"})}}'
    new='setTtsDrcFn:async function(e,t,i,n){try{if(!a.canUseDrcPsdk)throw Error("喊话器DRC通道未就绪");let s=p2().drcPsdkStateData?.[e]?.speaker,o=s?.tts_volume??s?.play_volume,l=Number.isFinite(n)?n:s?.tts_speed;if(!s||![0,1].includes(t)||![0,1].includes(i)||!Number.isInteger(o)||o<0||o>100||!Number.isInteger(l)||l<0||l>100)throw Error("等待喊话器上报完整TTS参数");await pY({method:"drc_speaker_tts_set",data:{psdk_index:e,volume:o,type:t,language:i,speed:l}}),tV({message:pM.speakerSetSuccess})}catch(e){tV({code:e.code,message:e.message,type:"error"})}}'
    assert s.count(old)==1;s=s.replace(old,new)
    old='l=(0,ee.EW)(()=>(0,e9.isNil)(o.value?.speaker?.tts_type)?tp.$s.FEMALE:o.value?.speaker?.tts_type),r=(0,ee.EW)(()=>(0,e9.isNil)(o.value?.speaker?.tts_language)?tp.RS.CHINESE:o.value?.speaker?.tts_language)'
    new='l=(0,ee.EW)(()=>o.value?.speaker?.tts_type),r=(0,ee.EW)(()=>o.value?.speaker?.tts_language)'
    assert s.count(old)==1;s=s.replace(old,new)
    old='e!==l.value&&a(n.value,e,tp.RS.CHINESE)';new='e!==l.value&&a(n.value,e,r.value)';assert s.count(old)==1;s=s.replace(old,new)
    old='let s=(0,ee.g2)("SpeakerSettings");return';new='let s=bk;return';assert s.count(old)==1;s=s.replace(old,new)
    return s
