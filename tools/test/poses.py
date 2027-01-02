# every resting pose and every gesture at its height, on two people: poses.py dir out [looks a,b]
import sys,io; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from harness import Page
from PIL import Image,ImageDraw
D,out=sys.argv[1],sys.argv[2]; W,H=915,412; pair=sys.argv[3].split(',') if len(sys.argv)>3 else ['b1','b4']; only=sys.argv[4].split(',') if len(sys.argv)>4 else None
P=Page(D,W,H,dpr=1.4,extra='window.__guide=1;window.__land=1005;'); P.start('boreas','mild',470*3+100); pg=P.pg
P.js("p=>{for(const b of document.querySelectorAll('button'))if(/I know how to play/.test(b.textContent))b.click();UI.close();const S=Game.S;S.saga.queue.length=0;S.saga.w=null;S.saga.queue.push({id:'strike',args:Weigh.DECK.strike.args?Weigh.DECK.strike.args(S):{},t:S.t,until:S.t+400});UI.open('card');const us=p.map(i=>S.units.find(u=>u.id===i));Cast.hide();Cast.show(S,{id:'quarrel_',who:us[0].id,text:us[1].name.split(' ')[0]+' is here.',title:'x',c:{args:{}}});document.getElementById('cast').style.opacity=0}",pair)
pg.wait_for_timeout(900); P.js("()=>{window.o_={vw:Game.vw,vh:Game.vh,inset:Game.inset};window.run_=n=>{for(let i=0;i<n;i++)Cast.step(Game.gl,Game.stage.grade,i<n-1?{...o_,dry:1}:o_,1/60)};run_(120);return Cast.acts.map(a=>a.n)}")
r=P.js("()=>{const r=Game.inset;return [0,r.t||0,Game.vw-(r.r||0),Game.vh-(r.b||0)]}"); S=[]
def snap(t):
    im=Image.open(io.BytesIO(pg.screenshot(clip={'x':r[0],'y':r[1],'width':r[2]-r[0],'height':r[3]-r[1]}))).convert('RGB'); im=im.resize((im.width*3//4,im.height*3//4),Image.LANCZOS); ImageDraw.Draw(im).text((8,8),t,fill='#ff0'); S.append(im)
for n in P.js("()=>Object.keys(Acting.REST)"):
    if only and n not in only: continue
    P.js("n=>{for(const a of Cast.acts)if(a.ac){a.ac.restT=99;Acting.rest(a,n,.3)}run_(110)}",n); snap(n)
P.js("()=>{for(const a of Cast.acts)if(a.ac)Acting.rest(a,'down',.3);run_(60)}")
for n in P.js("()=>Object.keys(Acting.SAY)"):
    if only and n not in only: continue
    P.js("n=>{for(const a of Cast.acts)if(a.ac){a.ac.restT=99;Acting.gesture(a,n)}run_(24)}",n); snap(n+' ready'); P.js("()=>run_(24)"); snap(n+' hit'); P.js("()=>run_(130)")
w,h=S[0].size; c=6; o=Image.new('RGB',(w*c,h*-(-len(S)//c))); [o.paste(s,(i%c*w,i//c*h)) for i,s in enumerate(S)]; o.save(out,quality=88); print(P.err); P.close()
