import asyncio, json
from pathlib import Path
import edge_tts, subprocess

voice='te-IN-MohanNeural'
segments=[
  ("ఇది వందే భారత్. భారతదేశంలో రూపొందిన స్వయంచాలక సెమీ హైస్పీడ్ రైలు.",8),
  ("కోచ్‌లలోనే మోటార్లు ఉండటంతో రైలు వేగంగా పుంజుకుంటుంది. మార్గం అనుమతిస్తే, నిర్వహణ వేగం గంటకు నూట అరవై కిలోమీటర్లు.",12),
  ("ఆటోమేటిక్ తలుపులు, మూసిన గ్యాంగ్‌వేలు, సౌకర్యమైన సీట్లు ప్రయాణాన్ని మెరుగుపరుస్తాయి. జీపీఎస్ సమాచారం తదుపరి స్టేషన్‌ను చూపిస్తుంది.",11),
  ("ట్రాక్ సర్క్యూట్లు, యాక్సిల్ కౌంటర్లు రైలును గుర్తిస్తాయి. ఇంటర్‌లాకింగ్ సురక్షిత మార్గాన్ని ఎంచుకుంటుంది. కవచ్ అమలైన చోట RFID ట్యాగ్‌లు, రేడియో సంకేతాలు క్యాబ్‌కు చేరతాయి.",14),
  ("క్యాబ్‌లోని కవచ్ డిస్‌ప్లే సిగ్నల్, లక్ష్య వేగం, దూరం చూపిస్తుంది. ప్రమాద పరిస్థితిలో స్వయంచాలక బ్రేకింగ్‌కు సహాయపడుతుంది.",12),
  ("బ్రేకింగ్ సమయంలో మోటార్లు విద్యుత్తును తిరిగి ఉత్పత్తి చేస్తాయి. వందే భారత్ స్లీపర్ సేవలు ఇప్పుడు సుదూర రాత్రి ప్రయాణాలకు అందుబాటులో ఉన్నాయి.",13),
  ("ప్లాట్‌ఫారమ్ డిజిటల్ బోర్డులు రైలు, సమయం, ప్లాట్‌ఫారమ్ చూపిస్తాయి. కోచ్‌లలో సీసీటీవీ, అగ్ని గుర్తింపు, అత్యవసర టాక్‌బ్యాక్ భద్రతకు తోడ్పడతాయి.",12),
  ("వేగం, సౌకర్యం, స్వదేశీ సాంకేతికత. ఇదే ఆధునిక వందే భారత్ ప్రయాణం.",8),
]
async def main():
    out=Path('assets/audio/new-voice'); out.mkdir(parents=True,exist_ok=True)
    data=[]
    for i,(text,target) in enumerate(segments,1):
        p=out/f'segment-{i:02d}.mp3'
        await edge_tts.Communicate(text,voice,rate='-8%',volume='+0%',pitch='+0Hz').save(str(p))
        d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',str(p)],text=True).strip())
        data.append({'chapter':i,'file':str(p),'text':text,'target':target,'source_duration':d,'tempo':round(d/target,4)})
        print(f'{i}: {d:.2f}s for {target}s target')
    Path('assets/audio/new-voice/segments.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
asyncio.run(main())


