const fs=require('fs'),vm=require('vm'),assert=require('assert');
const s=fs.readFileSync(__dirname+'/../dist/superdock/uranus-cockpit-app/static/js/index.d70b1409.js','utf8');
const start=s.indexOf('setTtsDrcFn:')+'setTtsDrcFn:'.length,brace=s.indexOf('{',start);
let depth=0,quote=null,end=brace;
for(;end<s.length;end++){const c=s[end];if(quote){if(c==='\\')end++;else if(c===quote)quote=null;continue}if(c==='"'||c==="'"||c==='`'){quote=c;continue}if(c==='{')depth++;if(c==='}'&&--depth===0){end++;break}}
const packets=[],messages=[],state={tts_volume:23,tts_speed:65,tts_language:1};
const ctx={a:{canUseDrcPsdk:true},p2:()=>({drcPsdkStateData:{2:{speaker:state}}}),pY:async p=>packets.push(p),tV:m=>messages.push(m),pM:{speakerSetSuccess:'ok'}};
vm.createContext(ctx);const set=vm.runInContext('('+s.slice(start,end)+')',ctx);
(async()=>{await set(2,1,1);assert.deepEqual(JSON.parse(JSON.stringify(packets[0].data)),{psdk_index:2,volume:23,type:1,language:1,speed:65});
await set(2,0,1,30);assert.equal(packets[1].data.speed,30);assert.equal(packets[1].data.language,1);
delete state.tts_volume;await set(2,0,1,30);assert.equal(packets.length,2);assert.equal(messages.at(-1).type,'error');
ctx.a.canUseDrcPsdk=false;await set(2,0,1,30);assert.equal(packets.length,2);assert.equal(messages.at(-1).type,'error');console.log('4 TTS parameter cases passed');})().catch(e=>{console.error(e);process.exitCode=1});
