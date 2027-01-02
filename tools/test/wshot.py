# the Watchers on their own: wshot.py out ids [views] [t] [o-json] : each one standing (s) or seated (S), from the front, the side and behind
import sys,io,base64,json; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from harness import Page,GAME
from PIL import Image
out=sys.argv[1]; ids=sys.argv[2].split(','); views=sys.argv[3].split(',') if len(sys.argv)>3 else ['s0','s35','S0']; t=float(sys.argv[4]) if len(sys.argv)>4 else 8; o=sys.argv[5] if len(sys.argv)>5 else '{}'; W,H=(int(x) for x in (sys.argv[6].split('x') if len(sys.argv)>6 else (560,640)))
P=Page(GAME,700,700,dpr=1,extra='window.__guide=1;window.__land=1005;'); P.start('boreas','mild',60)
P.js("""([W,H])=>{UI.close();Cast.hide&&Cast.hide();const T=THREE,sc=new T.Scene();sc.background=new T.Color('#3a4256');sc.add(new T.HemisphereLight('#dfe6ff','#6a5a60',1.5));const d=new T.DirectionalLight('#ffe6c8',3);d.position.set(3,5,5);sc.add(d);const r=new T.DirectionalLight('#9fc0ff',1.6);r.position.set(-4,3,-4);sc.add(r);window.sc=sc;const cam=new T.PerspectiveCamera(26,W/H,.1,60);window.F={};
window.pic=(id,sit,yaw,t,o)=>{const k=id+sit,g=F[k]||(F[k]=sit?Spirits.seated(id):Spirits.make(id));const par=g.parent;sc.add(g);for(const c of Object.values(F))c.visible=c===g;g.position.set(0,0,0);g.scale.setScalar(1);g.rotation.y=yaw*Math.PI/180;g.show.value=1;for(let i=0;i<90;i++)Spirits.live(g,t-3+i/30,1/30,o);const head=o.head;const y=head?g.hd0.y*g.K.size+g.mesh.position.y+.05:1.35;cam.position.set(0,y,head?1.9:o.far||8.6);cam.lookAt(0,y,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();const gl=Game.gl;gl.setPixelRatio(1);gl.setSize(W*1.5,H*1.5,false);gl.setRenderTarget(null);const u=Folk.lit(0),K=[View.U.uFowOn.value,View.U.uCloud.value,View.U.uFocus.value,View.U.uSnow.value];View.U.uFowOn.value=0;View.U.uCloud.value=0;View.U.uFocus.value=1;View.U.uSnow.value=0;gl.render(sc,cam);u&&u();[View.U.uFowOn.value,View.U.uCloud.value,View.U.uFocus.value,View.U.uSnow.value]=K;return [gl.domElement.toDataURL('image/jpeg',.93),gl.info.render.triangles]}}""",[W,H])
S=[]
for id in ids:
    for v in views:
        oo=json.loads(o); 
        if v[0]=='h': oo['head']=1
        r=P.js("([a,b,c,d,e])=>pic(a,b,c,d,e)",[id,v[0]=='S',float(v[1:]),t,oo]); S.append(Image.open(io.BytesIO(base64.b64decode(r[0].split(',')[1]))).convert('RGB').resize((W,H),Image.LANCZOS)); print(id,v,'tris',r[1])
c=len(views) if len(ids)<3 else len(views)*2; im=Image.new('RGB',(W*c,H*-(-len(S)//c))); [im.paste(x,(i%c*W,i//c*H)) for i,x in enumerate(S)]; im.save(out,quality=90); print(P.err); P.close()
