const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const built=fs.readFileSync(__dirname+'/../dist/superdock/uranus-cockpit-app/static/js/index.d70b1409.js','utf8');
const prefix='ttsParamsReady:ee.EW(';const start=built.indexOf(prefix)+prefix.length;assert(start>=prefix.length);
const end=built.indexOf('})',start)+1;assert(end>start);
let current;const ctx={e:{psdkIndex:2},sdTtsReadParams:()=>current,sdTtsValidate:p=>{if(![0,1].includes(p?.type)||![0,1].includes(p?.language)||!Number.isInteger(p?.speed)||p.speed<0||p.speed>100)throw Error('missing')}};
vm.createContext(ctx);const ready=vm.runInContext('('+built.slice(start,end)+')',ctx);
for(const p of [undefined,{}, {type:undefined,language:0,speed:50},{type:1,language:undefined,speed:50}]){current=p;assert.equal(ready(),false)}
for(const p of [{type:0,language:0,speed:0},{type:1,language:1,speed:100}]){current=p;assert.equal(ready(),true)}
assert(built.includes('disabled:e.ttsStatus.busy||!e.ttsParamsReady'));
assert(built.includes('title:e.ttsParamsReady?"":"等待设备上报TTS参数"'));
console.log('PASS six readiness states and native settings entry gate');
