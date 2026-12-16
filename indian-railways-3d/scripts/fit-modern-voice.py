import json, subprocess
from pathlib import Path
p=Path('assets/audio/new-voice/segments.json')
items=json.loads(p.read_text(encoding='utf-8'))
concat=[]
for x in items:
    inp=Path(x['file']); out=inp.with_suffix('.wav')
    target=float(x['target'])-.22
    tempo=max(.8,min(1.25,float(x['source_duration'])/target))
    subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-i',str(inp),'-af',f'aresample=48000,atempo={tempo:.6f},apad,atrim=duration={target:.3f},afade=t=out:st={max(0,target-.11):.3f}:d=0.11','-ac','2','-c:a','pcm_s16le',str(out)],check=True)
    pad=inp.with_name(inp.stem+'-fitted.wav'); subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-i',str(out),'-af',f'apad=pad_dur=0.22,atrim=duration={x["target"]:.3f}','-ac','2','-c:a','pcm_s16le',str(pad)],check=True)
    concat.append(pad)
listfile=Path('assets/audio/new-voice/concat.txt');listfile.write_text(''.join("file '"+str(p.resolve()).replace("'","'\\''")+"'\n" for p in concat),encoding='utf-8')
subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-f','concat','-safe','0','-i',str(listfile),'-c:a','libmp3lame','-b:a','192k','-ar','48000','assets/audio/narration.mp3'],check=True)
subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-i','assets/audio/narration.mp3','-c:a','pcm_s16le','-ar','48000','-ac','2','assets/audio/narration-master.wav'],check=True)
print(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1','assets/audio/narration.mp3'],text=True).strip())


