"""Development notes, as the game sends them: a file called Oathwinter-notes-DATE.html. usage: python3 notes.py the-file.html folder
Writes into the folder, for each note: the picture (1.jpg), the winter as it stood (1.json, for roadshot.py and audit.py), and notes.md with the words and where it happened."""
import sys,re,json,html,base64,zlib,os
t=open(sys.argv[1],encoding='utf-8').read(); out=sys.argv[2]; os.makedirs(out,exist_ok=True)
L=json.loads(re.search(r'<script type="application/json" id="notes">(.*?)</script>',t,re.S)[1]); md=[]
for i,n in enumerate(L,1):
    a=re.search(r'<article id="n%d">(.*?)</article>'%int(n['id']),t,re.S); p=re.search(r'src="data:image/jpeg;base64,([A-Za-z0-9+/=]+)"',a[1]) if a else None; f=n.get('facts',{})
    if p: open(f'{out}/{i}.jpg','wb').write(base64.b64decode(p[1]))
    if n.get('save'): open(f'{out}/{i}.json','wb').write(zlib.decompress(base64.b64decode(n['save'].split(':',1)[1]),-15))
    md.append(f"## {i}. {n['kind'].upper()}\n{n['text']}\n\n"+''.join(f"- {k}: {json.dumps(v,ensure_ascii=False) if not isinstance(v,str) else v}\n" for k,v in f.items() if v not in ('',[],None)))
open(f'{out}/notes.md','w').write('\n'.join(md)); print('\n'.join(md))
