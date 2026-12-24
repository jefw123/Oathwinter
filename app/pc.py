#!/usr/bin/env python3
"""Packs the whole game into one page that opens on a computer. usage: pc.py <folder holding game/ and update.json> <out.html>
The page carries every file inside it, keeps itself up to date the way the phone app does, and can join a match running on a phone."""
import sys,os,json,base64,gzip
src,out=sys.argv[1:3]; here=os.path.dirname(os.path.abspath(__file__)); m=json.load(open(os.path.join(src,'update.json'))); TEXT=('.js','.json','.html','.css'); parts=[]
for p,h in m['files'].items():
    b=open(os.path.join(src,'game',p),'rb').read(); z=p.endswith(TEXT); b=gzip.compress(b,9,mtime=0) if z else b; parts.append(f'<script type="text/plain" data-p="{p}"{" data-z" if z else ""}>{base64.b64encode(b).decode()}</script>')
t=open(os.path.join(here,'pc.html')).read(); man=json.dumps({k:m[k] for k in('v','notes','at','files')}).replace('<','\\u003c'); t=t.replace('/*MANIFEST*/null',man).replace('<!--FILES-->','\n'.join(parts)); open(out,'w').write(t); print(out,round(os.path.getsize(out)/1e6,1),'MB, version',m['v'])
