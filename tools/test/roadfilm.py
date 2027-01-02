# a Hand planting a torch, clearing drifts, and lighting up: strips of frames. roadfilm.py save kind(torch|dig|light) out
import sys,json; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from harness import Page,GAME
from PIL import Image
F,kind,out=sys.argv[1:4]; s=json.load(open(F)); S=[]
P=Page(GAME,420,560,shell=False,dpr=1,extra="window.__guide=1;window.__land=%d;window.OathApp={save(s){},load(){return window.__OLD},copy(){},paste(){return ''},ready(){},info(){return JSON.stringify({v:11,state:'ok',name:'t'})},check(){},restart(){},fetchShell(){}};window.__OLD=%s;"%(s['land'],json.dumps(json.dumps(s)))); pg=P.pg
P.js("()=>document.getElementById('bResume').click()"); pg.wait_for_timeout(900)
r=P.js("""(kind)=>{const S=Game.S;for(const q of ['#top','#res','#foot','#bar','#dock','#trouble','#notes','#pop','#tip','#guide'])document.querySelectorAll(q).forEach(e=>e.style.opacity=0);window.go=(n,dt)=>{for(let i=0;i<n;i++){S.saga.queue.length=0;if(UI.busy)UI.close();Game.paused=false;Game.tick(dt||.05)}};go(20);
 if(kind==='torch'){S.posts.length=0;S.house.boreas.wood=200;S.wx.kind='clear';S.wx.fall=0;S.wx.until=S.t+400}
 if(kind==='dig'){for(const c in S.worn)S.worn[c]=.03;S.t+=.01;S.worn={...S.worn};S.wx.kind='clear';S.wx.fall=0;S.wx.wind=2;S.wx.until=S.t+400;S.posts.length=0;S.house.boreas.wood=5}
 if(kind==='light'){for(const q of S.posts)q.on=0;S.t=Math.floor(S.t/Sim.CYCLE)*Sim.CYCLE+Sim.DAY-22;S.wx.kind='clear';S.wx.wind=2;S.wx.until=S.t+400}
 let p=null,n=0;while(n++<1500&&!p){go(1);p=Court.mine(S).P.find(p=>p.way&&p.way.k===kind&&(kind==='light'?p.act==='watch':p.act==='peg'||p.act==='shovel'))}window.P_=p;return [n,p&&p.r,p&&p.way,Object.keys(S.road).length,Road.buried(S).length,S.wx.kind,S.e.dark,S.e.wind]}""",kind); print(r)
for k in range(10):
    P.js("()=>{for(let i=0;i<4;i++){const c=Game.cam;Object.assign(c,{x:P_.x,z:P_.z,l:.9,d:7,ring:null,go:null,follow:null,yaw:(P_.at||0)+2.2});go(1);}Game.render();if(%d%%3==0)Waylight.repaint()}"%k); pg.wait_for_timeout(60); P.js("()=>{Game.paused=true;Game.render()}"); pg.screenshot(path='/tmp/_o.png'); S.append(Image.open('/tmp/_o.png').convert('RGB'))
w,h=S[0].size; im=Image.new('RGB',(w*5,h*2)); [im.paste(x,((i%5)*w,(i//5)*h)) for i,x in enumerate(S)]; im.save(out,quality=86); print(P.err); P.close()
