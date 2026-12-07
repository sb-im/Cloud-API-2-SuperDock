"""Reuse native text editor and original enhanced layout as a settings subpage."""
from pathlib import Path

def apply(source):
    p = Path(__file__).parent
    base = source
    s = source
    def replace(old,new):
     nonlocal s
     assert s.count(old)==1,(old[:100],s.count(old));s=s.replace(old,new)
    replace('function p1(){',(p/'tts-controller.js').read_text()+'\nfunction p1(){')
    replace('speakerPlayTtsFn:async function(e,i,n){try{','speakerPlayTtsFn:async function(e,i,n){try{if(sdTtsNative(e)){await sdTtsPlay(t.value,e,i);return}')
    replace('else await pj(t.value,e,i,n);tV({message:pM.speakerStartSuccess})}catch(e){tV({code:e.code,type:"error"})}', 'else await pj(t.value,e,i,n);tV({message:pM.speakerStartSuccess})}catch(e){tV({code:e.code,message:e.message,type:"error"})}')
    replace('speakerPlayStopFn:async function(e,i=!1){try{','speakerPlayStopFn:async function(e,i=!1){try{if(sdTtsNative(e)){await sdTtsStop(t.value,e);return}')
    # The text editor owns only text drafts. The settings subpage shares no resource writes.
    replace('let a=(0,ee.KR)(""),i=(0,ee.KR)(""),{speakerPlayTtsFn:n}=p1();', 'let a=(0,ee.KR)(""),i=(0,ee.KR)(""),{speakerPlayTtsFn:n}=p1();const sg=ia().selectedDeviceSn.gatewaySn,saving=ee.KR(false),saveError=ee.KR(""),settingsVisible=ee.KR(false);const status=ee.EW(()=>sdTtsStatus(sg,e.psdkIndex));')
    replace('async function o(){""===a.value||""===i.value?tV({type:"error",message:pM.notEmpty}):e.isEdit?t("save",await p$(e.editTts.id,i.value,a.value)):(t("save",await pU(i.value,a.value)),(0,ic.z1)(1,e.audioSpeakerListLength,e.ttsSpeakerListLength))}', '''async function o(){if(saving.value)return;saveError.value="";if(!a.value.trim()||!i.value.trim())return void(saveError.value=pM.notEmpty);if(sdTtsNative(e.psdkIndex)&&(i.value.trim().length>20||a.value.trim().length>300))return void(saveError.value="标题最多20字，正文最多300字");saving.value=true;try{const result=e.isEdit?await p$(e.editTts.id,i.value,a.value):await pU(i.value,a.value);t("save",result)}catch(x){saveError.value=x.message||"保存失败，请重试"}finally{saving.value=false}}''')
    replace('content:a,save:o,startPlay:l','content:a,save:o,startPlay:l,settingsVisible,ttsStatus:status,ttsSaving:saving,ttsSaveError:saveError,ttsNative:ee.EW(()=>sdTtsNative(e.psdkIndex)),ttsParamsReady:ee.EW(()=>{try{sdTtsValidate(sdTtsReadParams(e.psdkIndex));return true}catch{return false}})')
    a=s.index('let y0=');b=s.index('var kw=',a);ui=s[a:b]
    old='s=(0,ee.g2)("uranus-button");return'
    assert ui.count(old)==1
    ui=ui.replace(old,'s=(0,ee.g2)("uranus-button");if(e.settingsVisible)return(0,ee.h)(kC,{drcSettingsOnly:true,airportSn:e.airportSn,psdkIndex:e.psdkIndex,onBack:()=>e.settingsVisible=false});return')
    # A single unobtrusive button in the existing title bar. No nonlocal settings layout changes.
    old='(0,ee.v_)(e.isEdit?e.i18nText.editTts:e.i18nText.createTts),1)])'
    new='(0,ee.v_)(e.isEdit?e.i18nText.editTts:e.i18nText.createTts),1),e.ttsNative?(0,ee.bF)(s,{size:"sm",type:"normal",disabled:e.ttsStatus.busy||!e.ttsParamsReady,title:e.ttsParamsReady?"":"等待设备上报TTS参数",style:{"margin-left":"auto"},onClick:()=>e.settingsVisible=true},{default:(0,ee.k6)(()=>[(0,ee.eW)("音色设置")]),_:1},8,["disabled","title"]):(0,ee.Q3)("",!0)])'
    assert ui.count(old)==1;ui=ui.replace(old,new)
    ui=ui.replace('(0,ee.Lk)("div",yq,[','e.ttsNative?(0,ee.Lk)("div",{role:e.ttsSaveError||e.ttsStatus.error?"alert":"status","data-testid":"tts-play-status",style:{padding:"8px 0"}},e.ttsSaveError||e.ttsStatus.error||e.ttsStatus.message,9,["role"]):(0,ee.Q3)("",!0),(0,ee.Lk)("div",yq,[')
    ui=ui.replace('size:"sm",type:"primary",onClick:e.startPlay','size:"sm",type:"primary",disabled:e.ttsNative&&e.ttsStatus.busy,loading:e.ttsNative&&e.ttsStatus.busy,onClick:e.startPlay').replace('size:"sm",type:"primary",onClick:e.save','size:"sm",type:"primary",disabled:e.ttsSaving,loading:e.ttsSaving,onClick:e.save').replace('8,["onClick"]','8,["onClick","disabled","loading"]')
    s=s[:a]+ui+s[b:]
    # Reuse original SpeakerTtsCustom layout for a settings-only subpage.
    a=s.index('var kw=');b=s.index('var kT=',a);ui=s[a:b]
    def edit(old,new):
     nonlocal ui
     assert ui.count(old)==1,(old[:100],ui.count(old));ui=ui.replace(old,new)
    edit('props:{airportSn:{},','props:{drcSettingsOnly:{type:Boolean,default:false},airportSn:{},')
    edit('let a=(0,pP.JK)(),i=', '''const sn=!!e.drcSettingsOnly,sg=ia().selectedDeviceSn.gatewaySn,si=e.psdkIndex,sp=sdTtsReadParams(si),sl=ee.KR(sp.language),se=ee.KR("");let disposed=false;ee.hi(()=>{disposed=true;if(sn)sdTtsCancel(sg,si)});let a=(0,pP.JK)(),i=''')
    edit('e.editTts?.tts_params?.customized_type||"")?e.editTts.tts_params.customized_type:"strict"','e.editTts?.tts_params?.customized_type||"")?e.editTts.tts_params.customized_type:sn?"custom":"strict"')
    edit('e.editTts?.tts_params?.role||"male"','e.editTts?.tts_params?.role||(sn&&sp.type===1?"female":"male")')
    edit('(e.editTts?.tts_params?.speed??50)/50||1','(e.editTts?.tts_params?.speed??(sn?sp.speed:50))/50||1')
    edit('function y(){t("back")}','function y(){if(!d.value)t("back")}')
    edit('async function k(){if(!n.value.trim()', '''async function k(){if(sn){if(d.value)return;se.value="";d.value=true;try{await sdTtsApply(sg,si,{type:l.value==="female"?1:0,language:sl.value,speed:Math.round(50*r.value)},sp);if(!disposed){tV({message:"设置已由设备确认"});t("back")}}catch(x){se.value=x.message}finally{d.value=false}return}if(!n.value.trim()''')
    edit('e.isEdit?(0,ee.R1)(pM).editTts:(0,ee.R1)(pM).createTts','sn?"音色设置":e.isEdit?(0,ee.R1)(pM).editTts:(0,ee.R1)(pM).createTts')
    edit('name:"close",onClick:y','name:sn?"back":"close",onClick:y')
    # Hide ONLY text/preset/preview blocks on the settings-only route; original cloud editor remains intact.
    for marker in ['(0,ee.Lk)("div",y4,','(0,ee.bF)((0,ee.R1)(aU.Mi),{value:i.value,','(0,ee.Lk)("div",y6,[','(0,ee.Lk)("div",y5,[']:
     edit(marker,'sn?(0,ee.Q3)("",!0):'+marker)
    edit('g.value?((0,ee.uX)()','(g.value||sn)?((0,ee.uX)()')
    language='''sn?((0,ee.uX)(),(0,ee.CE)("div",ke,[(0,ee.Lk)("span",kt,"语言"),(0,ee.Lk)("div",ka,[[0,"中文"],[1,"英文"]].map(([value,label],j)=>(0,ee.bF)(aU.a$,{class:"voice-btn "+(j?"right":"left"),type:sl.value===value?"primary":"normal",disabled:d.value,onClick:()=>sl.value=value},{default:(0,ee.k6)(()=>[(0,ee.eW)(label)]),_:1},8,["type","disabled"])))])):(0,ee.Q3)("",!0),'''
    edit('(0,ee.Lk)("div",ki,[',language+'(0,ee.Lk)("div",ki,[')
    for marker in ['(0,ee.Lk)("div",ks,[','(0,ee.Lk)("div",kv,[']:
     edit(marker,'sn?(0,ee.Q3)("",!0):'+marker)
    edit('(0,ee.Lk)("div",kS,[','''sn?(0,ee.Lk)("div",{role:se.value?"alert":"status","data-testid":"tts-settings-status",style:{"font-size":"12px",padding:"8px 0",color:"var(--cockpit-text-secondary-default)"}},se.value||"应用后用于后续喊话",9,["role"]):(0,ee.Q3)("",!0),(0,ee.Lk)("div",kS,[''')
    edit('(0,ee.v_)((0,ee.R1)(tk.$t)("common.action.cancel"))','(0,ee.v_)(sn?"返回":(0,ee.R1)(tk.$t)("common.action.cancel"))')
    edit('(0,ee.v_)((0,ee.R1)(tk.$t)("common.action.save"))','(0,ee.v_)(sn?"应用设置":(0,ee.R1)(tk.$t)("common.action.save"))')
    # Lock original controls while applying to avoid a misleading edited draft during confirmation.
    ui=ui.replace('class:"voice-btn left",type:','class:"voice-btn left",disabled:sn&&d.value,type:').replace('class:"voice-btn right",type:','class:"voice-btn right",disabled:sn&&d.value,type:')
    ui=ui.replace('value:r.value,"onUpdate:value"','value:r.value,disabled:sn&&d.value,"onUpdate:value"')
    ui=ui.replace('8,["type"]','8,["type","disabled"]').replace('8,["value"]','8,["value","disabled"]')
    s=s[:a]+ui+s[b:]
    assert 'NativeSpeakerTts' not in s and 'resource_proxy' not in s
    assert s[s.index('var by='):s.index('var bb=')]==base[base.index('var by='):base.index('var bb=')], 'Global settings unchanged'
    return s
