"""Run from the project root with Python 3. No dependencies."""
from pathlib import Path
import argparse, json, base64, re
parser = argparse.ArgumentParser(description='Append a loop-ready MP3 or WAV to the offline Bingo Buddies playlist.')
parser.add_argument('id', help='Permanent lowercase identifier')
parser.add_argument('title', help='Display name, 28 characters maximum')
parser.add_argument('file', type=Path)
args = parser.parse_args()
target = Path('playlist.js')
prefix = 'const playlist = '
entries = json.loads(target.read_text(encoding='utf8')[len(prefix):].strip().rstrip(';'))
key = 'music-' + args.id
if not re.fullmatch('[a-z][a-z0-9-]*',args.id) or any(e['id']==args.id for e in entries):
    parser.error('Use a unique lowercase identifier with letters, numbers and hyphens.')
if not 1 <= len(args.title.strip()) <= 28:
    parser.error('Use a short, nonempty title.')
data = args.file.read_bytes()
if not (data.startswith((b'RIFF',b'ID3')) or data[:1]==b'\xff'):
    parser.error('Expected an MP3 or WAV file.')
entries.append(dict(id=args.id,title=args.title.strip(),data=base64.b64encode(data).decode()))
target.write_text(prefix+json.dumps(entries,indent=2)+';\n',encoding='utf8')
