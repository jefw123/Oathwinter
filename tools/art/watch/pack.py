"""the Watchers' clothes, and the skin that shows, into one lossless picture and a small index"""
import numpy as np, json, os, sys
from body import *
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image
W=np.load('weights.npy').astype(float); PO=json.load(open('poses.json')); OUT='../../../game/people/watch'
blob=bytearray(); idx=dict(cloth={},bare={},J={})
def put(a,t,rows=1,delta=True):
    a=np.round(np.asarray(a)).astype(t); w=a.reshape(rows,-1)
    if delta: d=w.copy(); d[:,1:]=(w[:,1:].astype(np.int64)-w[:,:-1].astype(np.int64)).astype(t); w=d
    by=w.tobytes(); 
    while len(blob)%4: blob.append(0)
    at=len(blob); n=np.dtype(t).itemsize
    if n==2: q=np.frombuffer(by,np.uint8).reshape(-1,2); by=q[:,0].tobytes()+q[:,1].tobytes()
    blob.extend(by); return at
def gs(a,s,wrap): return gaussian_filter(a,(s,s,0),mode=('nearest','wrap' if wrap else 'nearest','nearest'))
def cloth(name):
    d=np.load(f'out/{name}.npz'); nv,nu=d['shape']; wrap=bool(d['wrap']) if 'wrap' in d else True; id=name.split('_')[0]; kind=name.split('_')[1]; e={}
    R,C={'robe':(50,148),'skirt':(42,126),'cloak':(44,74)}[kind]; X0=d['X'].reshape(nv,nu,42)
    for pose_,step in (('stand',0),('sit',12)):
        V=d[pose_].reshape(nv,nu,3).astype(float); V=gs(V,.6,wrap); du=(np.roll(V,-1,1)-np.roll(V,1,1)) if wrap else np.gradient(V,axis=1); dv=np.gradient(V,axis=0); N=np.cross(dv,du); N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-9
        c=V.mean((1),keepdims=True); 
        if (N*(V-c)).sum()<0: N=-N
        dep=(gs(V,5,wrap)-V); dep=(dep*N).sum(2); dep2=((gs(V,2,wrap)-V)*N).sum(2); ao=1-np.clip(dep/.030,0,1)*.62-np.clip(dep2/.010,0,1)*.25
        X=X0.copy(); 
        if pose_=='stand' and kind!='cloak': low=np.clip(np.linspace(-.35,1.2,nv),0,1)[:,None,None]*.6; p=np.zeros(42); p[0]=1; X=X*(1-low)+p*low
        if kind=='cloak': low=np.clip(np.linspace(-.1,1.4,nv),0,1)[:,None,None]*.8; p=np.zeros(42); p[B['spine_02']]=1; X=X*(1-low)+p*low
        X=gaussian_filter(X,(3,4,0),mode=('nearest','wrap' if wrap else 'nearest','nearest'))
        r=np.linspace(0,nv-1,R); cc=(np.arange(C)*nu/C) if wrap else np.linspace(0,nu-1,C); g=np.meshgrid(r,cc,indexing='ij')
        def S(A): 
            A=A if A.ndim==3 else A[...,None]
            if wrap: A=np.concatenate([A,A[:,:2]],1)
            return np.stack([map_coordinates(A[...,k],g,order=1,mode='nearest') for k in range(A.shape[2])],-1)
        v,n,a,x=S(V).reshape(-1,3),S(N).reshape(-1,3),S(ao).ravel(),S(X).reshape(-1,42); n/=np.linalg.norm(n,axis=1,keepdims=True)
        bi=np.argsort(-x,1)[:,:3]; bw=np.take_along_axis(x,bi,1); bw/=bw.sum(1,keepdims=True); w1=np.round(bw[:,0]*255); w2=np.minimum(255-w1,np.round(bw[:,1]*255)); w3=255-w1-w2; x=np.zeros_like(x); np.put_along_axis(x,bi,np.stack([w1,w2,w3],1)/255,1)
        M=blend(x,PO['who'][id]['S'][step]); I=np.linalg.inv(M); v=np.einsum('vij,vj->vi',I[:,:3,:],np.c_[v,np.ones(len(v))]); n=np.einsum('vji,vj->vi',M[:,:3,:3],n); n/=np.linalg.norm(n,axis=1,keepdims=True)
        e[pose_]=[put(v.T*6000,np.int16,3),put(n.T*127,np.int8,3),put(a*255,np.uint8),put(bi.T,np.uint8,3,False),put(np.c_[w1,w2].T,np.uint8,2)]
        print(name,pose_,len(v),'lowest',d[pose_][:,1].min().round(2),'rest span',np.abs(v).max(0).round(2))
    idx['cloth'][name]=dict(R=R,C=C,wrap=int(wrap),**e)
if __name__=='__main__':
    for f in sorted(os.listdir('out')):
        if f.endswith('.npz'): cloth(f[:-4])
    # skin: everything below the neck that isn't hands
    hand=W[:,[i for i,b in enumerate(J['bones']) if any(k in b for k in('hand','fing','thumb'))]].sum(1); cov=np.zeros(nS,bool)
    for l in ('head','hands'): r=J['lay'][l]['l'][0]; b=D['b'].reshape(3,nV)[0][r[0]:r[0]+r[1]]; q=D['q'][:nV][r[0]:r[0]+r[1]]; cov[b[q>250]]=1
    t=TRI[~cov[TRI].all(1)&(REF[TRI][:,:,1]<1.46).all(1)&~((REF[TRI][:,:,1]>.24)&(REF[TRI][:,:,1]<.93)).all(1)]; u=np.unique(t); inv=-np.ones(nS,int); inv[u]=np.arange(len(u)); t=inv[t]
    x=W[u]; bi=np.argsort(-x,1)[:,:4]; bw=np.take_along_axis(x,bi,1); bw/=bw.sum(1,keepdims=True); q=np.floor(bw*255); q[:,0]+=255-q.sum(1); idx['bare']=dict(n=len(u),t=len(t),at=[put(u,np.uint16),put(t.ravel(),np.uint16),put(bi.T,np.uint8,4,False),put(q.T,np.uint8,4)])
    idx['mix']=PO['mix']; WD=1024; px=(len(blob)+2)//3; H=-(-px//WD); blob.extend(b'\0'*(WD*H*3-len(blob))); Image.frombytes('RGB',(WD,H),bytes(blob)).save(OUT+'.png',optimize=True); json.dump(idx,open(OUT+'.json','w'),separators=(',',':')); print('bare',len(u),len(t),'file',os.path.getsize(OUT+'.png')//1024,'KB')
