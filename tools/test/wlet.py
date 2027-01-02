# each Watcher in a letter: wlet.py W H out [ids]
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from harness import Page,GAME
from PIL import Image
W,H,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; ids=(sys.argv[4] if len(sys.argv)>4 else 'ba,ha,pa,hd,bd,pd').split(','); S=[]
P=Page(GAME,W,H,dpr=1.3,extra='window.__guide=1;window.__land=1005;'); pg=P.pg; P.start('boreas','mild',470*3+30)
P.js("()=>{for(const b of document.querySelectorAll('button'))if(/I know how/.test(b.textContent))b.click();UI.close();const S=Game.S;S.saga.queue.length=0;S.saga.queue.push({id:'dawn',args:{},t:S.t,until:S.t+400});UI.open('card');window.go=n=>{for(let i=0;i<n;i++)Cast.step(Game.gl,Game.stage.grade,{vw:Game.vw,vh:Game.vh,inset:Game.inset},.05)};go(4)}"); pg.wait_for_timeout(1500)
P.js("()=>document.querySelector('.tx')&&document.querySelector('.tx').click()")
for id in ids:
    r=P.js("id=>{const a=Cast.acts[0],g=Spirits.make(id);a.g.parent.add(g);a.g.parent.remove(a.g);g.scale.setScalar(1.02);g.show.value=1;a.g=g;a.id=id;go(30);return id}",id); pg.wait_for_timeout(150); pg.screenshot(path='/tmp/_o.png'); S.append(Image.open('/tmp/_o.png').convert('RGB'))
h=int(S[0].height*(.70 if W<H else 1)); n=len(S); c=min(n,6 if W<H else 2); im=Image.new('RGB',(S[0].width*c,h*((n+c-1)//c))); [im.paste(x.crop((0,0,x.width,h)),((i%c)*x.width,(i//c)*h)) for i,x in enumerate(S)]; im.save(out,quality=88); print(P.err); P.close()
