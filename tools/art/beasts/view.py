import numpy as np
from PIL import Image
def shot(m,yaw=90,pitch=8,W=560,H=400,span=1.7,mid=(0,.45,0),shade=True):
    a,p=np.radians(yaw),np.radians(pitch); R=np.array([[np.cos(a),0,-np.sin(a)],[0,1,0],[np.sin(a),0,np.cos(a)]]); Q=np.array([[1,0,0],[0,np.cos(p),-np.sin(p)],[0,np.sin(p),np.cos(p)]]); R=Q@R
    X=(m['x']-np.array(mid))@R.T; N=m['n']@R.T; s=W/span; px=W/2+X[:,0]*s; py=H/2-X[:,1]*s; z=X[:,2]; L=np.array([.4,.75,.55]); L/=np.linalg.norm(L); l=np.clip(N@L,0,1)*.8+.28+.12*N[:,1]; c=m['col']*(l*m['ao'])[:,None] if shade else m['col']
    im=np.full((H,W,3),.78); Z=np.full((H,W),-9.)
    for f in m['f']:
        x,y=px[f],py[f]; ar=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0])
        if ar>=0: continue
        x0,x1,y0,y1=int(max(0,x.min())),int(min(W-1,x.max()+1)),int(max(0,y.min())),int(min(H-1,y.max()+1))
        if x1<x0 or y1<y0: continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); w1=((gx-x[0])*(y[2]-y[0])-(x[2]-x[0])*(gy-y[0]))/ar; w2=((x[1]-x[0])*(gy-y[0])-(gx-x[0])*(y[1]-y[0]))/ar; w0=1-w1-w2; k=(w0>=-.01)&(w1>=-.01)&(w2>=-.01); zz=w0*z[f[0]]+w1*z[f[1]]+w2*z[f[2]]; T=Z[y0:y1+1,x0:x1+1]; k&=zz>T; T[k]=zz[k]; im[y0:y1+1,x0:x1+1][k]=(w0[...,None]*c[f[0]]+w1[...,None]*c[f[1]]+w2[...,None]*c[f[2]])[k]
    return Image.fromarray((np.clip(im,0,1)*255).astype(np.uint8))
def sheet(m,out,span,mid,views=((90,6),(35,10),(0,5),(180,12))):
    I=[shot(m,y,p,span=span,mid=mid) for y,p in views]; w,h=I[0].size; o=Image.new('RGB',(w*2,h*((len(I)+1)//2))); [o.paste(i,((k%2)*w,(k//2)*h)) for k,i in enumerate(I)]; o.save(out,quality=88)
