const fs=require('fs'),vm=require('vm'),assert=require('assert'),e={};vm.createContext(e);const built=fs.readFileSync(__dirname+'/../dist/superdock/uranus-cockpit-app/static/js/index.d70b1409.js','utf8');const begin=built.indexOf('function sdLiveSelectionContext('),end=built.indexOf('const sdLiveSelectionDrafts=',begin);assert(begin>=0&&end>begin);vm.runInContext(built.slice(begin,end),e);let passed=0;
const camera=id=>({camera_index:id,coexist_video_number_max:1,video_list:[{video_index:'normal-0',video_type:'wide'},{video_index:'normal-0',video_type:'ir'}]});
function fixture(count=4,declared=count){const cameras=['83-0-1','39-0-7','82-0-2','81-0-3'].slice(0,count).map(camera);return {host:{device_sn:'drone',device_online_status:true,camera_list:cameras},selectedDeviceSn:{gatewaySn:'gateway'},parents:[{device_sn:'gateway',device_online_status:true,thingProperties:{live_capacity:{coexist_video_number_max:declared+4,device_list:[{sn:'drone',coexist_video_number_max:declared,camera_list:cameras}]}}}]}}
function check(name,fn){fn();passed++}
check('four sources all retained, at most two panes',()=>{const c=e.sdLiveSelectionContext(fixture());assert.equal(c.ids.length,4);assert.equal(c.max,2)});
check('any two payloads allowed, no FPV requirement',()=>assert(e.sdLiveSelectionAllowed(fixture(),['82-0-2','81-0-3'])));
check('FPV and payload allowed',()=>assert(e.sdLiveSelectionAllowed(fixture(),['39-0-7','83-0-1'])));
check('three sources listed, at most two',()=>{const c=e.sdLiveSelectionContext(fixture(3));assert.equal(c.ids.length,3);assert.equal(c.max,2)});
check('three checked rejected',()=>assert(!e.sdLiveSelectionAllowed(fixture(),['39-0-7','83-0-1','82-0-2'])));
check('concurrency one honored',()=>{const s=fixture(4,1);assert.equal(e.sdLiveSelectionMax(s,4),1);assert(!e.sdLiveSelectionAllowed(s,['39-0-7','83-0-1']))});
check('single source stays single',()=>assert.equal(e.sdLiveSelectionMax(fixture(1),4),1));
check('empty selection rejected',()=>assert(!e.sdLiveSelectionAllowed(fixture(),[])));
check('duplicates rejected',()=>assert(!e.sdLiveSelectionAllowed(fixture(),['83-0-1','83-0-1'])));
check('unknown source rejected',()=>assert(!e.sdLiveSelectionAllowed(fixture(),['99-9-9'])));
check('offline host cannot confirm',()=>{const s=fixture();s.host.device_online_status=false;assert.equal(e.sdLiveSelectionMax(s,1),0)});
check('offline gateway cannot confirm',()=>{const s=fixture();s.parents[0].device_online_status=false;assert.equal(e.sdLiveSelectionMax(s,1),0)});
check('capacity source loss rejects stale choice',()=>{const s=fixture();s.parents[0].thingProperties.live_capacity.device_list[0].camera_list=s.host.camera_list.slice(0,1);assert(!e.sdLiveSelectionAllowed(s,['39-0-7','83-0-1']))});
check('zero capacity blocks confirmation',()=>assert.equal(e.sdLiveSelectionMax(fixture(4,0),1),0));
check('global capacity not used as aircraft capacity',()=>{const s=fixture();delete s.parents[0].thingProperties.live_capacity.device_list[0].coexist_video_number_max;assert.equal(e.sdLiveSelectionMax(s,4),0)});
check('video types do not multiply candidates',()=>assert.equal(e.sdLiveSelectionContext(fixture(1)).ids.length,1));
check('duplicate camera entries deduplicated',()=>{const s=fixture(1);s.host.camera_list.push(camera('83-0-1'));assert.equal(e.sdLiveSelectionContext(s).ids.length,1)});
check('unreported capability preserves vendor fallback',()=>{const s=fixture();delete s.parents[0].thingProperties;assert.equal(e.sdLiveSelectionMax(s,1),1)});
check('device_state capability supported',()=>{const s=fixture();s.parents[0].device_state=s.parents[0].thingProperties;delete s.parents[0].thingProperties;assert.equal(e.sdLiveSelectionMax(s,1),2)});
check('no aircraft in capacity cannot confirm',()=>{const s=fixture();s.parents[0].thingProperties.live_capacity.device_list=[];assert.equal(e.sdLiveSelectionMax(s,1),0)});
fs.writeFileSync(__dirname+'/../dist/policy-tests.json',JSON.stringify({passed},null,2));console.log(passed,'selection policy checks passed');
