"""Generate one publisher-owned chapter voice. Run sequentially from the reader checkout."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import tempfile
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
manifest = ROOT / 'voices.js'
prefix = 'window.broadcastVoices = '
profiles = json.loads(manifest.read_text().removeprefix(prefix).strip().removesuffix(';'))
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('profile', choices=profiles)
parser.add_argument('chapter', type=int, choices=range(1, 9))
args = parser.parse_args()
key = os.getenv('OPENAI_API_KEY')
if not key:
    parser.exit(2, 'Publisher OpenAI API credentials are required.\n')
profile = profiles[args.profile]
stem = f'chapter-{args.chapter:02}'
script = (ROOT / 'text' / (stem + '.txt')).read_text()
output = ROOT / 'audio' / args.profile
output.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory(dir=output) as tmp:
    work = Path(tmp)
    raw = work / 'voice.pcm'
    with raw.open('wb') as stream:
        for paragraph in script.split('\n\n'):
            if not paragraph.strip():
                continue
            payload = dict(model='gpt-4o-mini-tts', voice=profile['voice'], input=paragraph,
                           instructions='Read verbatim in English with a natural '+profile['accent']+' accent. Read like an audiobook.',
                           response_format='pcm')
            req = urllib.request.Request('https://api.openai.com/v1/audio/speech', json.dumps(payload).encode(),
                                         headers={'Content-Type':'application/json','Authorization':'Bearer '+key})
            with urllib.request.urlopen(req, timeout=180) as response:
                data = response.read()
            if not data or len(data) % 2:
                raise ValueError('Incomplete speech response')
            stream.write(data)
            stream.write(bytes(10000))
    mp3 = work / (stem + '.mp3')
    subprocess.run(['ffmpeg','-v','error','-f','s16le','-ar','24000','-ac','1','-i',str(raw),'-b:a','64k',str(mp3)],check=True)
    mp3.replace(output / mp3.name)
profile['chapters'] = sorted(set(profile['chapters']) | {args.chapter})
temp = manifest.with_suffix('.tmp')
temp.write_text(prefix + json.dumps(profiles, ensure_ascii=False, indent=2) + ';\n')
temp.replace(manifest)
