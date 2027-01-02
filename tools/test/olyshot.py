# the Watchers where they live and where they turn up: olyshot.py W H out
import sys,io,base64; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from harness import Page,GAME
from PIL import Image
W,H,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
P=Page(GAME,W,H,dpr=1.3,extra='window.__guide=1;window.__land=1005;'); pg=P.pg; P.start('boreas','mild',60); S=[]
P.js("()=>{for(const b of document.querySelectorAll('button'))if(/I know how/.test(b.textContent))b.click();window.go=(n,dt)=>{for(let i=0;i<n;i++){Game.paused=false;Game.S.saga.queue=[];if(UI.busy&&UI.tab==='card'){UI.close();Cast.hide()}Game.tick(dt||.05);if(i%6==0)Game.render()}Game.render()}}")
def snap(): P.js("()=>{oathUI.draw();Game.render()}"); pg.wait_for_timeout(200); pg.screenshot(path='/tmp/_o.png'); S.append(Image.open('/tmp/_o.png').convert('RGB'))
P.js("()=>{UI.close();go(6);Game.ascend(true);go(80)}"); snap(); print(P.js("()=>[Game.cam.d,Game.cam.yaw,Olympus.aloft,Game.gl.info.render.triangles]"))
P.js("()=>{const c=Game.cam;c.d=Math.max(9,c.d*.35);go(30)}"); snap()
P.js("()=>{Game.cam.yaw+=1.2;go(20)}"); snap()
P.js("()=>{Game.ascend(false);go(40);UI.open('watchers');go(4);for(let i=0;i<12;i++){for(const f of Game.portraits.splice(0,9))f(Game.gl);}oathUI.draw();Game.render()}"); snap()
n=4; im=Image.new('RGB',(S[0].width*n if W<H else S[0].width*2,S[0].height*(1 if W<H else 2))); [im.paste(x,((i%(n if W<H else 2))*x.width,(i//(n if W<H else 2))*x.height)) for i,x in enumerate(S)]; im.save(out,quality=88); print(P.err); P.close()
