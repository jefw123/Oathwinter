#!/usr/bin/env python3
"""Builds Oathwinter.app for Apple silicon Macs, on Linux or a Mac. usage: build.py <project folder> <electron darwin-arm64 zip> <output folder> [rcodesign]
The app carries a whole copy of the released game, and is signed without a developer's name (ad-hoc), so macOS will run it but can't say who made it."""
import sys,os,shutil,subprocess,plistlib,json,struct,io,glob
from PIL import Image,ImageDraw
repo,zp,out=sys.argv[1:4]; rc=sys.argv[4] if len(sys.argv)>4 else 'rcodesign'; here=os.path.dirname(os.path.abspath(__file__)); V=json.load(open(here+'/package.json'))['version']
shutil.rmtree(out,ignore_errors=True); os.makedirs(out); subprocess.run(['unzip','-q',zp,'-d',out],check=True); A=out+'/Oathwinter.app'; os.rename(out+'/Electron.app',A); C=A+'/Contents'; R=C+'/Resources'
for f in glob.glob(out+'/*'):
    if f!=A: os.remove(f) if os.path.isfile(f) else shutil.rmtree(f)
os.rename(C+'/MacOS/Electron',C+'/MacOS/Oathwinter'); os.remove(R+'/default_app.asar'); os.remove(R+'/electron.icns')
for l in glob.glob(R+'/*.lproj'):
    if os.path.basename(l) not in ('en.lproj','en_GB.lproj'): shutil.rmtree(l)
# helpers take the app's name, or macOS shows them as Electron
F=C+'/Frameworks'
for h in sorted(glob.glob(F+'/Electron Helper*.app')):
    o=os.path.basename(h)[:-4]; n=o.replace('Electron','Oathwinter'); d=F+'/'+n+'.app'; os.rename(h,d); os.rename(f'{d}/Contents/MacOS/{o}',f'{d}/Contents/MacOS/{n}'); p=d+'/Contents/Info.plist'; q=plistlib.load(open(p,'rb')); q.update(CFBundleExecutable=n,CFBundleName=n,CFBundleDisplayName=n,CFBundleIdentifier=q['CFBundleIdentifier'].replace('com.github.Electron','game.oathwinter.mac')); plistlib.dump(q,open(p,'wb'))
p=C+'/Info.plist'; q=plistlib.load(open(p,'rb')); q.pop('ElectronAsarIntegrity',None)
for k in ('NSCameraUsageDescription','NSMicrophoneUsageDescription','NSBluetoothAlwaysUsageDescription','NSBluetoothPeripheralUsageDescription','NSAudioCaptureUsageDescription'): q.pop(k,None)
q.update(CFBundleExecutable='Oathwinter',CFBundleName='Oathwinter',CFBundleDisplayName='Oathwinter',CFBundleIdentifier='game.oathwinter.mac',CFBundleIconFile='icon.icns',CFBundleShortVersionString=V,CFBundleVersion=V,LSApplicationCategoryType='public.app-category.strategy-games',NSLocalNetworkUsageDescription='To play with a friend on the same Wi-Fi.',NSHumanReadableCopyright='Oathwinter',NSHighResolutionCapable=True,NSAppTransportSecurity={'NSAllowsLocalNetworking':True}); q.pop('CFBundleIconName',None); plistlib.dump(q,open(p,'wb'))
# the program, and the game it ships with
os.makedirs(R+'/app/node_modules'); [shutil.copy(here+'/'+f,R+'/app/') for f in ('package.json','main.js','preload.js','panel.html','panel-preload.js','updates.js','project.js','lan.js')]; shutil.copytree(here+'/node_modules/ws',R+'/app/node_modules/ws')
os.makedirs(R+'/shipped'); shutil.copy(repo+'/update.json',R+'/shipped/'); shutil.copytree(repo+'/game',R+'/shipped/game')
# the icon, on the rounded square every Mac icon sits on
im=Image.open(here+'/icon.png').convert('RGBA').resize((824,824),Image.LANCZOS); m=Image.new('L',(824*4,824*4),0); ImageDraw.Draw(m).rounded_rectangle((0,0,824*4-1,824*4-1),185*4,fill=255); im.putalpha(m.resize((824,824),Image.LANCZOS)); full=Image.new('RGBA',(1024,1024)); full.paste(im,(100,100)); b=b''
for t,s in ((b'icp4',16),(b'icp5',32),(b'ic11',32),(b'ic12',64),(b'ic07',128),(b'ic13',256),(b'ic08',256),(b'ic14',512),(b'ic09',512),(b'ic10',1024)): o=io.BytesIO(); full.resize((s,s),Image.LANCZOS).save(o,'PNG'); d=o.getvalue(); b+=t+struct.pack('>I',len(d)+8)+d
open(R+'/icon.icns','wb').write(b'icns'+struct.pack('>I',len(b)+8)+b)
ent=out+'/ent.plist'; plistlib.dump({'com.apple.security.cs.allow-jit':True,'com.apple.security.cs.allow-unsigned-executable-memory':True,'com.apple.security.cs.disable-library-validation':True},open(ent,'wb'))
subprocess.run([rc,'sign','--entitlements-xml-path',ent,A],check=True,stdout=subprocess.DEVNULL); os.remove(ent)
z=out+'/Oathwinter-Mac.zip'; subprocess.run(['zip','-qry9',z,'Oathwinter.app'],cwd=out,check=True); print(z,round(os.path.getsize(z)/1e6),'MB')
