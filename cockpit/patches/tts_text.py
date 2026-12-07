"""Expose the original text panel and preserve its render trees."""
from pathlib import Path

def apply(source):
    before = source
    s = source
    old='getBtnDropdown:function(){return[{label:pM.audioSelectOption'
    new='getBtnDropdown:function(){return[...(e.isOfficialSpeaker&&T.canUseDrcPsdk&&C.drcPsdkStateData?.[e.psdkIndex]?.psdk_type===5?[{label:pM.audioTtsOption,key:"tts"}]:[]),{label:pM.audioSelectOption'
    assert s.count(old)==1;s=s.replace(old,new)
    old='method:"drc_speaker_tts_play_start",data:{psdk_index:e,tts:i}'
    new='method:"drc_speaker_tts_play_start",data:{psdk_index:e,tts:{name:i.name,text:i.text??i.content,md5:i.md5||sdOriginalTtsMd5(i.text??i.content??"")}}'
    assert s.count(old)==1;s=s.replace(old,new)
    md=Path(__file__).resolve().parents[1]/'vendor/md5';lib='/*\n'+(md/'LICENSE').read_text()+'\n*/\n'+(md/'dist/md5.min.js').read_text().replace('var MD5=','var sdOriginalTtsMd5=',1)+'\n'
    assert s.count('function p1(){')==1;s=s.replace('function p1(){',lib+'function p1(){')
    # Original UI components, render trees, styles and custom-feature gate must remain identical.
    for start,end in [('var yJ=','var kw='),('var kw=','var kT=')]:
     assert s[s.index(start):s.index(end)]==before[before.index(start):before.index(end)]
    assert 'SpeakerTts:y0,' in s and 'NativeSpeakerTts' not in s and 'sd-native-tts' not in s
    return s
