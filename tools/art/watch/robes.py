import sys,time; from cloth import *
def tube(w,nu,nv,top,hem,belt,pleats,full,flare,bod=.030,bodr=.012,skirt=.085,tilt=0.,seed=1.):
    """a length of cloth sewn into a cylinder, gathered at the belt. top(theta): how high its upper edge goes at each place round"""
    th=np.arange(nu)/nu*2*np.pi; V=np.zeros((nv,nu,3)); ph=1.5*np.sin(th*2+1)+1.1*np.sin(th*5+seed)+.7*np.sin(th*9+2*seed); am=.75+.3*np.sin(th*4+seed)+.2*np.sin(th*11)
    yt=top(th); a=np.linspace(0,1,nv)
    for r in range(nv):
        y=yt+(hem-yt)*a[r]; rx,rz,cz=w.ring(np.clip(y,.02,None)); below=np.clip((belt-y)/(belt-hem),0,1); above=np.clip((y-belt)/.25,0,1)
        # skirts hang from the widest part of the hips, not in between the legs
        hx,hz,hc=w.ring(np.full_like(y,w.J[B['thigh_l']][1]-.02)); d=sm(w.J[B['thigh_l']][1]+.02,w.J[B['thigh_l']][1]-.06,y); rx=rx*(1-d)+np.maximum(rx,hx)*d; rz=rz*(1-d)+np.maximum(rz,hz)*d
        A=.010+bod*above+skirt*below**.8; k=.5+.5*np.cos(th*pleats+ph); cin=np.exp(-((y-belt)/.045)**2); ex=.008+flare*below**1.3+A*am*k*(1-.85*cin)+bodr*above
        V[r,:,0]=np.sin(th)*(rx+ex); V[r,:,2]=np.cos(th)*(rz+ex)+cz; V[r,:,1]=y
    return V,th
def peplos(id,pleats=27,hem=-.16,drop=.13,nu=320,nv=104,**o):
    w=Who(id); S=w.J[B['upperarm_l']]; N=w.J[B['neck_01']]; sh=S[1]+.055*w.k; xs=S[0]*.66; belt=w.J[B['spine_01']][1]+.05
    # round the top: up over each shoulder, a soft fall between them, and low under the arms
    ps=np.arctan2(xs,.055)
    def top(th): 
        x=np.abs(((th+np.pi)%(2*np.pi))-np.pi); f=np.where(x<np.pi/2,x,np.pi-x); u=f/(np.pi/2); p=.52; nk=sh-np.where(x<np.pi/2,drop,drop*.55)*np.cos(np.clip(u/p,0,1)*np.pi/2)**.8; arm=sh-.235*w.k*np.sin(np.clip((u-p)/(1-p),0,1)*np.pi/2)**.7; return np.where(u<p,nk,arm)
    V,th=tube(w,nu,nv,top,hem,belt,pleats,1.5,.10,**o); x=np.abs(((th+np.pi)%(2*np.pi))-np.pi); f=np.where(x<np.pi/2,x,np.pi-x)/(np.pi/2); g=np.exp(-((f-.52)/.075)**2)
    # the upper edge is drawn together at the shoulders, and lies on them
    for r in range(14):
        k=(1-r/14)**1.5; t=g*k; sx=np.sign(np.sin(th))*xs; V[r,:,0]=V[r,:,0]*(1-t)+(sx+(V[r,:,0]-sx)*.35)*t; V[r,:,2]=V[r,:,2]*(1-t)+(S[2]-.005+np.sign(np.cos(th))*(.012+.030*r/14*2))*t
        V[r,:,1]+=t*.0
    # nothing starts inside them
    F=grid(nu,nv,True); P=V.reshape(-1,3); pin=np.zeros((nv,nu)); pin[:3]=np.clip(g*1.3-.15,0,1); rb=np.argmin(np.abs(V[:,:,1]-belt),0); 
    for c in range(nu): pin[rb[c],c]=.9; 
    body=w.pose[0][w.iw]; 
    d,i=w.tree.query(P); 
    return w,P,F,pin.ravel(),(nv,nu),dict(belt=rb)
def skirt(id,pleats=22,hem=-.12,nu=264,nv=84,up=.0,**o):
    w=Who(id); belt=w.J[B['spine_01']][1]+.02+up; V,th=tube(w,nu,nv,lambda th: np.full_like(th,belt),hem,belt,pleats,1.5,.10,**o); pin=np.zeros((nv,nu)); pin[:2]=1; return w,V.reshape(-1,3),grid(nu,nv,True),pin.ravel(),(nv,nu),dict(belt=np.zeros(nu,int))
def cloak(id,hem=-.10,nu=150,nv=92,a0=1.05,pleats=11,flare=.16,deep=.05,**o):
    """over both shoulders and down the back. a0: how far round to the front it comes"""
    w=Who(id); S=w.J[B['upperarm_l']]; sh=S[1]+.062*w.k; th=np.linspace(np.pi-(np.pi-a0),np.pi+(np.pi-a0),nu); V=np.zeros((nv,nu,3)); ph=1.1*np.sin(th*3)+.8*np.sin(th*7+1)
    for r in range(nv):
        a=r/(nv-1); u=np.abs(np.sin(th)); back=np.clip(-np.cos(th),0,1); y0=sh-.02-deep*back**2-.07*np.clip(np.cos(th),0,1); y=y0+(hem-y0)*a; rx,rz,cz=w.ring(np.clip(y,w.J[B['thigh_l']][1],None)); e=np.minimum(1,a*9); sx=S[0]*.80; rx=sx*(1-e)+np.maximum(rx,S[0]*1.16)*e; rz=.062*(1-e)+rz*e; cz=S[2]*(1-e)+cz*e
        ex=.016+flare*a**1.1+(.012+.065*a**.7)*(.5+.5*np.cos(th*pleats+ph)); V[r,:,0]=np.sin(th)*(rx+ex); V[r,:,2]=np.cos(th)*(rz+ex)+cz; V[r,:,1]=y
    pin=np.zeros((nv,nu)); pin[:2]=1; return w,V.reshape(-1,3),grid(nu,nv,False),pin.ravel(),(nv,nu),dict(belt=np.zeros(nu,int),wrap=0)
JOB=dict(ha_robe=lambda:peplos('ha',27,seed=1.),pa_robe=lambda:peplos('pa',21,hem=-.10,seed=2.3,drop=.10),bd_robe=lambda:peplos('bd',34,hem=-.36,drop=.045,seed=4.1,skirt=.10),ba_skirt=lambda:skirt('ba',24,hem=-.14,seed=3.),hd_skirt=lambda:skirt('hd',17,hem=-.02,seed=5.2),pd_skirt=lambda:skirt('pd',26,hem=-.18,seed=6.),ba_cloak=lambda:cloak('ba',hem=-.26),pd_cloak=lambda:cloak('pd',hem=.05,pleats=9,a0=1.25),ha_cloak=lambda:cloak('ha',hem=.02,a0=1.5,pleats=9,flare=.12,deep=.16))
if __name__=='__main__':
    for n in sys.argv[1:]:
        t=time.time(); w,P,F,pin,sh,ex=JOB[n](); out,X=run(w,P,F,pin,settle=110,wind=((26,2.5,(np.radians(-72),0,0)) if 'cloak' in n else 0)); np.savez_compressed(f'out/{n}.npz',stand=out[0],sit=out[-1],shape=sh,X=X,belt=ex['belt'],wrap=ex.get('wrap',1),start=P); print(n,'took',round(time.time()-t),flush=True)
