# a letter acted out: actfilm.py dir W H id secs fps out [cols]: strips of pictures, and the numbers
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from harness import Page
from PIL import Image
import io
D,W,H,id,secs,fps,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],float(sys.argv[5]),int(sys.argv[6]),sys.argv[7]; cols=int(sys.argv[8]) if len(sys.argv)>8 else 8; seed=int(sys.argv[9]) if len(sys.argv)>9 else 3
P=Page(D,W,H,dpr=1,extra='window.__guide=1;window.__land=1005;'); P.start('boreas','mild',470*3+100); pg=P.pg
P.js("s=>{for(const b of document.querySelectorAll('button'))if(/I know how to play/.test(b.textContent))b.click();UI.close();let q=s*7919;Math.random=()=>{q=(q*16807)%2147483647;return q/2147483647};const S=Game.S,C=Court.mine(S);C.wait=9;C.built.bunk=6;Object.assign(S.house.boreas,{food:90,iron:8,hide:5,wood:80,water:80})}",seed)
print(P.js("""id=>{const S=Game.S,us=S.units.filter(u=>u.house===S.me&&!u.down),O=Sim.IDS.filter(h=>h!==S.me);S.saga.queue.length=0;S.saga.w=null;Weigh.book(S).last=-1e9;const D=Weigh.DECK[id];let a=D&&D.args?D.args(S):{h:O[0],x:O[1],a:us[0].id,b:us[1].id,n:20,k:'food',kind:'alliance',q:1,v:0};S.saga.queue.push({id,args:a,t:S.t,until:D?S.t+400:0});const c=Saga.card(S);if(!c)return 'none';UI.open('card');return c.title+' | '+(c.counsel||[]).map(v=>v.n+': '+v.t).join(' / ')}""",id))
P.js("n=>{for(let i=0;i<n;i++){Game.tick(.05);if(i%4==0)Game.render()}}",4); pg.wait_for_timeout(1500); P.js("()=>document.querySelector('.tx')&&document.querySelector('.tx').click()")
r=P.js("()=>{const r=Game.inset;return [0,r.t||0,Game.vw-(r.r||0),Game.vh-(r.b||0)]}"); S=[]; n=int(60/fps)
P.js("()=>{window.o_={vw:Game.vw,vh:Game.vh,inset:Game.inset}}")
for i in range(int(secs*fps)):
    P.js("n=>{for(let i=0;i<n;i++)Cast.step(Game.gl,Game.stage.grade,i<n-1?{...o_,dry:1}:o_,1/60)}",n); S.append(Image.open(io.BytesIO(pg.screenshot(clip={'x':r[0],'y':r[1],'width':r[2]-r[0],'height':r[3]-r[1]}))).convert('RGB'))
w,h=S[0].size; k=min(1,300/w); S=[s.resize((int(w*k),int(h*k)),Image.LANCZOS) for s in S]; w,h=S[0].size; o=Image.new('RGB',(w*cols,h*-(-len(S)//cols))); [o.paste(s,(i%cols*w,i//cols*h)) for i,s in enumerate(S)]; o.save(out,quality=86); print(P.err); P.close()
