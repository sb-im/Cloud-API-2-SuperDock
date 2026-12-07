const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const built=fs.readFileSync(__dirname+'/../dist/superdock/uranus-cockpit-app/static/js/index.d70b1409.js','utf8');
const lib=fs.readFileSync(__dirname+'/../vendor/md5/dist/md5.min.js','utf8').replace('var MD5=','var sdOriginalTtsMd5=');
assert(built.includes(lib),'Tested digest code must be embedded verbatim');
const context={};vm.createContext(context);vm.runInContext(lib,context);
for(const text of ['语音测试','Voice test',''])assert.equal(context.sdOriginalTtsMd5(text),crypto.createHash('md5').update(text).digest('hex'));
assert(built.includes('method:"drc_speaker_tts_play_start",data:{psdk_index:e,tts:{name:i.name,text:i.text??i.content,md5:i.md5||sdOriginalTtsMd5(i.text??i.content??"")}}'));
assert(built.includes('SpeakerTts:y0,')&&!built.includes('NativeSpeakerTts'));
console.log('PASS TTS native entry, protocol fields and three digest fixtures');
