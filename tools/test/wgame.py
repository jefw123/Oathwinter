# the Watchers in a letter, at the gate at first light, and in the small hours: wgame.py W H out
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from harness import Page,GAME
from PIL import Image
W,H,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
P=Page(GAME,W,H,dpr=1.3,extra='window.__guide=1;window.__land=1005;'); pg=P.pg; P.start('boreas','mild',470*3+30); S=[]
P.js("()=>{for(const b of document.querySelectorAll('button'))if(/I know how/.test(b.textContent))b.click();UI.close();Game.S.saga.queue.length=0;window.go=(n,dt)=>{for(let i=0;i<n;i++){Game.paused=false;Game.tick(dt||.05);if(Cast.on)Cast.step(Game.gl,Game.stage.grade,{vw:Game.vw,vh:Game.vh,inset:Game.inset},.05);else if(i%4==0)Game.render()}}}")
def snap(): pg.wait_for_timeout(200); pg.screenshot(path='/tmp/_o.png'); S.append(Image.open('/tmp/_o.png').convert('RGB'))
for id in ('dawn',):
    print(id,P.js("id=>{const S=Game.S;S.saga.queue.length=0;S.saga.w=null;S.saga.queue.push({id,args:{},t:S.t,until:S.t+400});const c=Saga.card(S);if(!c)return 'none';UI.open('card');return [c.title,Cast.acts.map(a=>a.n||a.k),UI.tab]}",id)); P.js("()=>go(4)"); pg.wait_for_timeout(1500); P.js("()=>document.querySelector('.tx')&&document.querySelector('.tx').click()"); P.js("()=>go(34)"); snap()
P.js("()=>{UI.close();Cast.hide();const S=Game.S;S.saga.queue.length=0;S.saga.grace=5;S.saga.shadow=3;S.t=Sim.CYCLE*3+15;go(3);const P=Keep.plan(S.me),p=P.w(-2.7,P.gate.b+3.7),c=Game.cam;const f=P.w(0,P.gate.b+14);for(let i=0;i<90;i++){S.saga.queue.length=0;if(UI.busy)UI.close();Object.assign(c,{x:p.x,z:p.z,l:1.5,d:9,ring:null,go:null,follow:null,yaw:Math.atan2(f.x-p.x,f.z-p.z)+.35});go(1)}Game.render()}"); print(P.js("()=>[Spirits.on,Game.S.e.tc,Game.cam.d]")); pg.wait_for_timeout(4000); snap()
P.js("()=>{const S=Game.S;S.t=Sim.CYCLE*3+Sim.DAY+95;const P=Keep.plan(S.me),p=P.w(2.9,P.gate.b+3.5),c=Game.cam;const f=P.w(0,P.gate.b+14);for(let i=0;i<110;i++){S.saga.queue.length=0;if(UI.busy){UI.close();Cast.hide()}Object.assign(c,{x:p.x,z:p.z,l:1.5,d:9,ring:null,go:null,follow:null,yaw:Math.atan2(f.x-p.x,f.z-p.z)-.3});go(1)}Game.render()}"); print(P.js("()=>[Spirits.on,Game.S.e.tc]")); snap()
im=Image.new('RGB',(S[0].width*(4 if W<H else 2),S[0].height*(1 if W<H else 2))); [im.paste(x,((i%(4 if W<H else 2))*x.width,(i//(4 if W<H else 2))*x.height)) for i,x in enumerate(S)]; im.save(out,quality=88); print(P.err); P.close()
