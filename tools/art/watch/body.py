"""The game's own bodies, read back into Python: the skin of any look (or a mix of two), what each point of it moves with, and how it stands in a pose."""
import numpy as np, json
from PIL import Image
D_='../../../game/people/'; J=json.load(open(D_+'people.json'))
_im=np.array(Image.open(D_+'people.png').convert('RGB')).reshape(-1).tobytes(); T=dict(int16=np.int16,uint16=np.uint16,uint8=np.uint8,int8=np.int8,float32=np.float32)
D={k:np.frombuffer(_im,T[t],n,at).copy() for k,(at,n,t) in J['man'].items()}
def undo(a,rows):
    w=a.reshape(rows,-1); w[:]=np.cumsum(w.astype(np.int64),1).astype(a.dtype); return a
undo(D['b'],3); undo(D['o'],3); undo(D['uv'],2); undo(D['tv'],2); undo(D['i'],1)
nS,nV=J['nS'],J['nV']; B={b:i for i,b in enumerate(J['bones'])}; TRI=D['tri'].reshape(-1,3).astype(np.int64); REF=D['ref'].reshape(-1,3)/8000.
def skin(a,b=None,t=0):
    o=D['body'].reshape(-1,nS,3); m=o[a]*(1-t)+(o[b]*t if b is not None else 0); return REF+m/8000.
def weights():
    """for each point of the skin, how much it moves with each bone: taken from whatever lies on it"""
    W=np.zeros((nS,42)); c=np.zeros(nS); b=D['b'].reshape(3,nV); q=D['q'].reshape(2,nV)/255.; si=D['si'].reshape(4,nV); sw=D['sw'].reshape(4,nV)/255.; qq=[q[0],q[1],1-q[0]-q[1]]
    for lay in ('head','hands','arms','tunT','legs','boots'):
        for r in J['lay'][lay]['l'][:1]:
            s=slice(r[0],r[0]+r[1]); w=np.zeros((r[1],42)); 
            for k in range(4): np.add.at(w,(np.arange(r[1]),si[k][s]),sw[k][s])
            for j in range(3): np.add.at(W,b[j][s],w*qq[j][s][:,None]); np.add.at(c,b[j][s],qq[j][s])
    ok=c>.2; W[ok]/=W[ok].sum(1,keepdims=True)
    from scipy.spatial import cKDTree
    d,i=cKDTree(REF[ok]).query(REF[~ok],4); w=1/(d+1e-4); w/=w.sum(1,keepdims=True); W[~ok]=(W[ok][i]*w[...,None]).sum(1); return W
def pose(P,W,M):
    """M: 42 matrices, column by column, as the game keeps them"""
    M=np.asarray(M).reshape(42,4,4).transpose(0,2,1); V=np.c_[P,np.ones(len(P))]; return np.einsum('vb,bij,vj->vi',W,M[:,:3,:],V)
def blend(W,M): M=np.asarray(M).reshape(42,4,4).transpose(0,2,1); return np.einsum('vb,bij->vij',W,M)
