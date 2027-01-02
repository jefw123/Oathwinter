# roads from a real winter: roadshot.py save W H out  (day from above and near, dusk with torches, after a blizzard)
import sys,json; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from harness import Page,GAME
from PIL import Image
F,W,H,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; s=json.load(open(F)); S=[]
P=Page(GAME,W,H,shell=False,dpr=1.3,extra="window.__guide=1;window.__land=%d;window.OathApp={save(s){},load(){return window.__OLD},copy(){},paste(){return ''},ready(){},info(){return JSON.stringify({v:11,state:'ok',name:'t'})},check(){},restart(){},fetchShell(){}};window.__OLD=%s;"%(s['land'],json.dumps(json.dumps(s)))); pg=P.pg
P.js("()=>document.getElementById('bResume').click()"); pg.wait_for_timeout(900)
P.js("""()=>{window.go=(n,dt)=>{for(let i=0;i<n;i++){Game.S.saga.queue.length=0;if(UI.busy)UI.close();Game.paused=false;Game.tick(dt||.05);if(i%6==0)Game.render()}Game.render()};UI.close();go(10);Waylight.repaint();
 const S=Game.S,A=S.posts;window.T=A.slice().sort((a,b)=>A.filter(q=>Math.hypot(q.x-b.x,q.z-b.z)<20).length-A.filter(q=>Math.hypot(q.x-a.x,q.z-a.z)<20).length)[0]||{x:S.house.boreas.x,z:S.house.boreas.z};window.look=(d,yaw,p)=>{const c=Game.cam;Object.assign(c,{x:T.x,z:T.z,l:0,d,ring:null,go:null,follow:null});if(yaw!=null)c.yaw=yaw}}""")
def snap(d,yaw=None,n=12):
    P.js("([d,y,n])=>{for(let i=0;i<n;i++){look(d,y);go(1)}Game.paused=true}",[d,yaw,n]); pg.wait_for_timeout(250); P.js("()=>{look(%f,null);Waylight.repaint();Waylight.update(Game.S,0);Game.render()}"%d); pg.screenshot(path='/tmp/_o.png'); S.append(Image.open('/tmp/_o.png').convert('RGB'))
print(P.js("()=>[Game.S.e.n,Game.S.posts.length,Object.keys(Game.S.road).length,Path.lanes]"))
snap(70); snap(28); snap(13)
P.js("()=>{const S=Game.S;S.t=Math.floor(S.t/Sim.CYCLE)*Sim.CYCLE+Sim.DAY+20;for(const q of S.posts)q.on=1;go(30)}"); snap(34); snap(13)
c=len(S) if W<H else 2; im=Image.new('RGB',(S[0].width*c,S[0].height*((len(S)+c-1)//c))); [im.paste(x,((i%c)*x.width,(i//c)*x.height)) for i,x in enumerate(S)]; im.save(out,quality=88); print(P.err); P.close()
