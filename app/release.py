#!/usr/bin/env python3
"""Puts the current game into the updates branch. usage: release.py <game folder> <repo clone, on its main branch> "what changed"
Copies the files, commits them, then commits update.json pointing at that commit. If the app itself has changed, build it again into app/oathwinter.apk and commit that too: older apps are offered it. Push afterwards. Phones pick it up the next time the game opens."""
import sys,os,re,json,hashlib,shutil,subprocess
src,repo,notes=sys.argv[1:4]; here=os.path.dirname(os.path.abspath(__file__)); out=os.path.join(repo,'game'); git=lambda *a:subprocess.run(['git','-C',repo,*a],check=True,capture_output=True,text=True).stdout.strip()
assert git('branch','--show-current')=='main','wrong branch'
keep=os.path.join(repo,'update.json'); old=json.load(open(keep)) if os.path.exists(keep) else {'v':0,'shell':2,'needs':1}
if os.path.isdir(out): shutil.rmtree(out)
os.makedirs(out)
for d in ('js','lib','people','audio','beasts','art'): shutil.copytree(os.path.join(src,d),os.path.join(out,d))
shutil.copytree(os.path.join(here,'fonts'),os.path.join(out,'fonts'))
h=open(os.path.join(src,'index.html')).read(); h,n=re.subn(r'<link rel="stylesheet" href="https://fonts\.googleapis[^>]*>','<link rel="stylesheet" href="fonts/fonts.css">',h); assert n==1
h=re.sub(r'<link rel="artifact-thumbnail"[^>]*>\n','',h); h=re.sub(r'<meta name="claude:search"[^>]*>\n','',h); h=re.sub(r'<claude-share[^>]*></claude-share>','',h); assert 'https://' not in re.sub(r'http://www.w3.org\S*','',h); open(os.path.join(out,'index.html'),'w').write(h)
files={}
for r,_,fs in os.walk(out):
    for f in fs:
        p=os.path.join(r,f); k=os.path.relpath(p,out).replace(os.sep,'/'); assert re.fullmatch(r'[A-Za-z0-9_./-]+',k),k; files[k]=hashlib.sha256(open(p,'rb').read()).hexdigest()
shell=int(re.search(r'SHELL = (\d+)',open(os.path.join(here,'src/game/oathwinter/Updater.java')).read()).group(1)); files=dict(sorted(files.items())); changed=[k for k in files if old.get('files',{}).get(k)!=files[k]]
if not changed and old.get('files',{}).keys()==files.keys(): sys.exit('nothing has changed')
git('add','-A'); git('commit','-q','-m',f'Version {old["v"]+1}: {notes}'); at=git('rev-parse','HEAD')
json.dump({**old,'v':old['v']+1,'notes':notes,'at':at,'shell':shell,'needs':old['needs'],'files':files},open(keep,'w'),indent=1); git('add','update.json'); git('commit','-q','-m',f'Release version {old["v"]+1}')
print('version',old['v']+1,'|',len(changed),'files changed,',round(sum(os.path.getsize(os.path.join(out,k)) for k in changed)/1e6,2),'MB')
