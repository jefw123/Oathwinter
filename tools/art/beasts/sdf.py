"""Animal bodies grown from bone and muscle: every limb is a set of tapered, blended volumes tied to a bone, turned into one smooth
skin, thinned to three levels of detail, and given a coat (colour, hair length, which way the hair lies)."""
import numpy as np, fast_simplification as fs
from skimage import measure
BONES='hips sp1 sp2 chest nk1 nk2 head jaw earL earR t1 t2 t3 scL huL raL meL paL scR huR raR meR paR feL tiL mtL toL feR tiR mtR toR'.split(); BI={b:i for i,b in enumerate(BONES)}
PARENT=dict(hips=None,sp1='hips',sp2='sp1',chest='sp2',nk1='chest',nk2='nk1',head='nk2',jaw='head',earL='head',earR='head',t1='hips',t2='t1',t3='t2',scL='chest',huL='scL',raL='huL',meL='raL',paL='meL',scR='chest',huR='scR',raR='huR',meR='raR',paR='meR',feL='hips',tiL='feL',mtL='tiL',toL='mtL',feR='hips',tiR='feR',mtR='tiR',toR='mtR')
V=lambda *a:np.array(a,np.float32)
class Prim:
    def __init__(s,kind,bone,a,b,ra,rb,k,sq,fur,flow,tag): s.kind,s.bone,s.a,s.b,s.ra,s.rb,s.k,s.sq,s.fur,s.flow,s.tag=kind,BI[bone],V(*a),(V(*b) if b is not None else None),ra,rb,k,sq,fur,V(*flow),tag
    def box(s,m):
        if s.kind=='c': r=max(s.ra,s.rb)*max(1,*s.sq)+m; return np.minimum(s.a,s.b)-r,np.maximum(s.a,s.b)+r
        r=max(s.ra)+m; return s.a-r,s.a+r
    def d(s,P):
        if s.kind=='c':
            q=V(*s.sq); A=s.a/q; ba=s.b/q-A; p=P/q-A; t=np.clip((p@ba)/max(1e-9,ba@ba),0,1); r=s.ra+(s.rb-s.ra)*t; return (np.linalg.norm(p-t[:,None]*ba,axis=1)-r)*min(s.sq)
        p=P-s.a
        if s.rb is not None: # turned about x, then z
            rx,rz=s.rb; c,sn=np.cos(rx),np.sin(rx); y=p[:,1]*c+p[:,2]*sn; z=-p[:,1]*sn+p[:,2]*c; c,sn=np.cos(rz),np.sin(rz); x=p[:,0]*c+y*sn; y=-p[:,0]*sn+y*c; p=np.stack([x,y,z],1)
        r=V(*s.ra); k0=np.linalg.norm(p/r,axis=1); k1=np.linalg.norm(p/(r*r),axis=1); return k0*(k0-1)/np.maximum(k1,1e-6)
class Beast:
    def __init__(s,name): s.name=name; s.J={}; s.P=[]; s.extra=[]; s.voxel=.006; s.fur=.05; s.tris=(5200,1500,420); s.gap=.012
    def cone(s,bone,a,b,ra,rb,k=.03,sq=(1,1,1),fur=1,flow=(0,0,-1),tag=''): s.P.append(Prim('c',bone,a,b,ra,rb,k,sq,fur,flow,tag))
    def ell(s,bone,c,r,rot=None,k=.03,fur=1,flow=(0,0,-1),tag=''): s.P.append(Prim('e',bone,c,None,r,rot,k,(1,1,1),fur,flow,tag))
    def both(s,f):
        for q,n in ((1,'L'),(-1,'R')): f(q,n)
    def field(s,P,full=False):
        """distance, and how much each piece has to do with each point"""
        n=len(P); D=np.full(n,9.,np.float32); W=np.full((n,len(s.P)),9.,np.float32) if full else None
        for i,p in enumerate(s.P):
            lo,hi=p.box(.09 if not full else .2); m=np.all((P>=lo)&(P<=hi),axis=1)
            if not m.any(): continue
            d=p.d(P[m]); 
            if full: W[m,i]=d
            a=D[m]; k=p.k; h=np.clip(.5+.5*(a-d)/k,0,1); D[m]=a*(1-h)+d*h-k*h*(1-h)
        return (D,W) if full else D
    def surface(s):
        lo=np.min([p.box(.03)[0] for p in s.P],0); hi=np.max([p.box(.03)[1] for p in s.P],0); v=s.voxel; N=np.ceil((hi-lo)/v).astype(int)+1; print(s.name,'grid',N,N.prod()//1000,'k')
        ax=[lo[i]+np.arange(N[i])*v for i in range(3)]; vol=np.empty(N,np.float32); yz=np.stack(np.meshgrid(ax[1],ax[2],indexing='ij'),-1).reshape(-1,2)
        for i in range(0,N[0],12):
            xs=ax[0][i:i+12]; P=np.empty((len(xs)*len(yz),3),np.float32); P[:,0]=np.repeat(xs,len(yz)); P[:,1:]=np.tile(yz,(len(xs),1)); vol[i:i+12]=s.field(P).reshape(len(xs),N[1],N[2])
        X,F,_,_=measure.marching_cubes(vol,0.,spacing=(v,v,v)); X=X.astype(np.float32)+lo; F=F[:,::-1] if np.linalg.det(np.eye(3))<0 else F
        # keep the largest piece only
        import scipy.sparse as sp, scipy.sparse.csgraph as cg
        g=sp.coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(len(X),len(X))); nc,l=cg.connected_components(g,False)
        if nc>1: big=np.bincount(l).argmax(); keep=l==big; ix=np.cumsum(keep)-1; F=ix[F[keep[F].all(1)]]; X=X[keep]
        return X,F.astype(np.int32)
    def dress(s,X,F):
        X=X.astype(np.float32); h=s.voxel*.5; N=np.stack([s.field(X+np.eye(3,dtype=np.float32)[i]*h)-s.field(X-np.eye(3,dtype=np.float32)[i]*h) for i in range(3)],1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
        D,W=s.field(X,True); w=np.exp(-np.maximum(W-W.min(1,keepdims=True),0)/s.gap); w[W>1]=0; B=np.zeros((len(X),len(BONES)),np.float32)
        for i,p in enumerate(s.P): B[:,p.bone]+=w[:,i]
        sm=w.sum(1,keepdims=True); fur=(w@np.array([p.fur for p in s.P]))/sm[:,0]; flow=(w@np.stack([p.flow for p in s.P]))/sm; tag={}
        for i,p in enumerate(s.P):
            if p.tag: tag[p.tag]=tag.get(p.tag,0)+w[:,i]/sm[:,0]
        flow-=N*(flow*N).sum(1,keepdims=True); flow/=np.linalg.norm(flow,axis=1,keepdims=True)+1e-6
        o=np.argsort(-B,1)[:,:3]; ww=np.take_along_axis(B,o,1); ww/=ww.sum(1,keepdims=True)
        # soft shade under the belly and between the legs
        ao=np.zeros(len(X)); 
        for r in (.03,.07,.14): ao+=np.clip(s.field(X+N*np.float32(r))/r,0,1)/3
        return dict(x=X,n=N,f=F,bi=o.astype(np.uint8),bw=ww,fur=np.clip(fur,0,1),comb=flow,tag=tag,ao=np.clip(.35+.65*ao,0,1))
    def thin(s,X,F,t):
        x,f=X,F
        for i in range(12):
            if len(f)<=t*1.03: break
            n=len(f); x,f=fs.simplify(np.asarray(x,np.float32),np.asarray(f,np.int32),target_count=int(max(t,n*.35)),agg=5+i*.6)
            # weld, and drop slivers, so that it can go further
            q=np.round(x/1e-5).astype(np.int64); _,a,iv=np.unique(q,axis=0,return_index=True,return_inverse=True); iv=iv.ravel(); x=x[a]; f=iv[f]; f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
            if len(f)>n*.97 and i>5: break
        return x,f
    def build(s):
        X,F=s.surface(); print(' skin',len(F)); out=[]
        for t in s.tris:
            x,f=s.thin(X,F,t); m=s.dress(x,f); m['col'],m['fur']=s.coat(m); out.append(s.add(m,t==s.tris[0],t==s.tris[2])); print(' lod',len(m['x']),'verts',len(f),'tris')
        return out
    def add(s,m,fine,tiny): # eyes, teeth, claws, antlers: hard parts without hair
        for e in s.extra:
            if tiny and e.get('fine'): continue
            if not fine and e.get('fine')==2: continue
            g=e['f'](fine); n=len(g[0]); k=len(m['x']); bi=np.zeros((n,3),np.uint8); bi[:,0]=BI[e['bone']]; bw=np.zeros((n,3)); bw[:,0]=1
            m=dict(x=np.r_[m['x'],g[0]].astype(np.float32),n=np.r_[m['n'],g[1]],f=np.r_[m['f'],g[2]+k],bi=np.r_[m['bi'],bi],bw=np.r_[m['bw'],bw],fur=np.r_[m['fur'],np.zeros(n)],comb=np.r_[m['comb'],np.zeros((n,3))],ao=np.r_[m['ao'],np.ones(n)],col=np.r_[m['col'],g[3]],horn=np.r_[m.get('horn',np.zeros(k)),np.full(n,e.get('horn',0))],tag={})
        return m
def ball(c,r,col,seg=(10,7),sc=(1,1,1),fn=None):
    a,b=seg; X=[];F=[]
    for j in range(b+1):
        for i in range(a): t=np.pi*j/b; p=2*np.pi*i/a; X.append((np.sin(t)*np.cos(p),np.cos(t),np.sin(t)*np.sin(p)))
    for j in range(b):
        for i in range(a): q=(i+1)%a; F+=[(j*a+i,j*a+q,(j+1)*a+i),(j*a+q,(j+1)*a+q,(j+1)*a+i)]
    N=np.array(X,float); C=np.tile(np.array(col,float),(len(N),1))
    if fn is not None: C=np.array([fn(n) for n in N],float)
    return N*np.array(sc)*r+np.array(c),N,np.array(F)[:,::-1],C
def tube(pts,rad,col,seg=6,cap=True):
    P=np.array(pts,float); X=[];N=[];F=[];C=[]
    for i,p in enumerate(P):
        t=P[min(i+1,len(P)-1)]-P[max(i-1,0)]; t/=np.linalg.norm(t); u=np.array([0,0,1.]) if abs(t[1])>.9 else np.array([0,1.,0]); s=np.cross(u,t); s/=np.linalg.norm(s); w=np.cross(t,s)
        for k in range(seg): a=2*np.pi*k/seg; n=s*np.cos(a)+w*np.sin(a); X.append(p+n*rad[i]); N.append(n); C.append(col(i/(len(P)-1)) if callable(col) else col)
    for i in range(len(P)-1):
        for k in range(seg): q=(k+1)%seg; a,b,c,d=i*seg+k,i*seg+q,(i+1)*seg+q,(i+1)*seg+k; F+=[(a,b,c),(a,c,d)]
    return np.array(X),np.array(N),np.array(F),np.array(C,float)
def join(*g):
    k=0; F=[]
    for q in g: F.append(q[2]+k); k+=len(q[0])
    return np.concatenate([q[0] for q in g]),np.concatenate([q[1] for q in g]),np.concatenate(F),np.concatenate([q[3] for q in g])
def hx(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)])
def noise(P,f,seed=0):
    Q=P*f+seed*17.13; I=np.floor(Q).astype(np.int64); R=Q-I; R=R*R*(3-2*R); o=0
    def H(a): n=(a[:,0]*73856093)^(a[:,1]*19349663)^(a[:,2]*83492791); n=(n^(n>>13))*1274126177; return ((n^(n>>16))&0xffff)/65535.
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1): o=o+H(I+[dx,dy,dz])*(R[:,0] if dx else 1-R[:,0])*(R[:,1] if dy else 1-R[:,1])*(R[:,2] if dz else 1-R[:,2])
    return o
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def mixc(a,b,t): t=np.asarray(t)[:,None] if np.ndim(t) else t; return a*(1-t)+b*t
