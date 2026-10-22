# Renders voice-guidance clips with Kokoro (local, Apache-2.0). Usage:
#   node scripts/voice/texts.mjs > /tmp/voice-texts.json && /home/box/tts312/bin/python scripts/voice/render.py /tmp/voice-texts.json
# Output: public/voice/<lang>/<id>.webm (Opus 32 kbps mono, EBU R128 -18 LUFS, 0.25 s lead / 0.5 s tail) + public/voice/manifest.json.
# Clips are keyed by text hash (src/voiceText.js clipId), so only new/changed texts are rendered; clips no longer used are deleted.
import json, os, sys, subprocess, tempfile, numpy as np, soundfile as sf
from kokoro import KPipeline
VOICES = {'en': ('a', 'af_heart'), 'fr': ('f', 'ff_siwis'), 'es': ('e', 'ef_dora')}
SPEED, SR = 0.9, 24000
data = json.load(open(sys.argv[1])); root = 'public/voice'; man = {'voice': 'kokoro-82m', 'speed': SPEED, 'clips': {}}
for lang, items in data.items():
    od = f'{root}/{lang}'; os.makedirs(od, exist_ok=True); lc, voice = VOICES[lang]; pipe = None; keep = set()
    for it in items:
        fn = f'{od}/{it["id"]}.webm'; keep.add(os.path.basename(fn))
        if not os.path.exists(fn):
            pipe = pipe or KPipeline(lang_code=lc, repo_id='hexgrad/Kokoro-82M')
            a = np.concatenate([np.asarray(r.audio) for r in pipe(it['text'].replace('’', "'"), voice=voice, speed=SPEED)])
            a = np.concatenate([np.zeros(int(SR * .25)), a, np.zeros(int(SR * .5))]).astype(np.float32)
            with tempfile.NamedTemporaryFile(suffix='.wav') as t:
                sf.write(t.name, a, SR)
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t.name, '-af', 'loudnorm=I=-18:TP=-2:LRA=11', '-ar', '48000', '-ac', '1', '-c:a', 'libopus', '-b:a', '32k', '-application', 'voip', fn], check=True)
            print(lang, it['key'], it['id'], flush=True)
        d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn], capture_output=True, text=True).stdout or 0)
        man['clips'].setdefault(lang, {})[it['id']] = {'d': round(d, 2), 'g': it['group'], 'k': it['key']}
    for f in os.listdir(od):
        if f.endswith('.webm') and f not in keep: os.remove(f'{od}/{f}'); print('removed', lang, f)
json.dump(man, open(f'{root}/manifest.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('clips', sum(len(v) for v in man['clips'].values()))
