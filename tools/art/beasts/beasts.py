import numpy as np, sys, pickle, os
from sdf import *
R=np.radians
def quad(name,s):
    """s: joints as (y,z) down the middle, (x,y,z) in the limbs, and how thick everything is"""
    b=Beast(name); J=b.J; b.s=s; b.voxel=s.get('voxel',.006); b.gap=s.get('gap',.012); z=s.get('size',1.); b.fur=s['fur']; b.tris=s.get('tris',b.tris); K=s.get('k',.05)
    for k in 'hips sp1 sp2 chest nk1 nk2 head t1 t2 t3'.split(): J[k]=(0,)+tuple(s[k])
    J['jaw']=(0,)+tuple(s['jaw'])
    for q,n in ((1,'L'),(-1,'R')):
        for k,g in zip('sc hu ra me pa'.split(),s['fore']): J[k+n]=(q*g[0],g[1],g[2])
        for k,g in zip('fe ti mt to'.split(),s['hind']): J[k+n]=(q*g[0],g[1],g[2])
        J['ear'+n]=(q*s['ear'][0][0],)+tuple(s['ear'][0][1:3])
    # trunk
    for bone,c,r,*o in s['trunk']: b.ell(bone,(0,)+tuple(c),r,(R(o[0]),0) if o else None,k=K,fur=1,flow=(0,-.25,-1),tag='trunk')
    f=s.get('neckfur',1.); nk=s['neck']; b.cone('chest',J['chest'],J['nk1'],nk[0],nk[1],K,(.86,1,1),f,(0,-.5,-1),'neck'); b.cone('nk1',J['nk1'],J['nk2'],nk[1],nk[2],K,(.86,1,1),f,(0,-.5,-1),'neck'); b.cone('nk2',J['nk2'],J['head'],nk[2],nk[3],K,(.88,1,1),f*.9,(0,-.35,-1),'neck')
    for bone,c,r,*o in s.get('ruff',[]): b.ell(bone,(0,)+tuple(c),r,(R(o[0]),0) if o else None,k=K,fur=f,flow=(0,-1,-.35),tag='ruff')
    # limbs
    fr,hr=s['forer'],s['hindr']; kl=s.get('kl',.022)
    def limb(q,n):
        P=[(q*g[0],g[1],g[2]) for g in s['fore']]; dn=(0,-1,-.15)
        b.cone('sc'+n,P[0],P[1],fr[0],fr[1],K*.8,(.62,1,1),.9,(0,-.8,-.6),'upper'); b.cone('hu'+n,P[1],P[2],fr[1]*.92,fr[2],K*.6,(.72,1,1),.8,(0,-1,-.5),'upper'); b.cone('ra'+n,P[2],P[3],fr[2]*.92,fr[3],kl,(.85,1,1),.42,dn,'leg'); b.cone('me'+n,P[3],P[4],fr[3],fr[4],kl,(1,1,1),.26,dn,'leg')
        b.ell('ra'+n,(P[2][0],P[2][1]+.012*z,P[2][2]-fr[2]*.55),(fr[2]*.55,fr[2]*.8,fr[2]*.75),k=kl,fur=.6,flow=(0,-1,-.4),tag='upper')
        P=[(q*g[0],g[1],g[2]) for g in s['hind']]
        b.cone('fe'+n,(P[0][0]*.9,P[0][1],P[0][2]),P[1],hr[0],hr[1],K*.8,(.60,1,1),.95,(0,-1,-.5),'upper'); b.cone('ti'+n,P[1],P[2],hr[1]*.88,hr[2],kl*1.2,(.72,1,1),.55,(0,-1,-.3),'leg'); b.cone('mt'+n,P[2],P[3],hr[2]*.92,hr[3],kl*.7,(.85,1,1),.26,dn,'leg')
        for g in s.get('haunch',[]): b.ell('fe'+n,(q*g[0][0],g[0][1],g[0][2]),g[1],(R(g[2]),0) if len(g)>2 else None,k=K*.8,fur=1,flow=(0,-1,-.5),tag='upper')
        s['foot'](b,q,n)
    b.both(limb); s['skull'](b,s); s['tail'](b,s); s.get('more',lambda b,s:0)(b,s); b.coat=lambda m:s['coat'](b,m); return b
# ---- feet
def paw(w,l,h,x,yz,hx_,hyz,ky=.055,claw=None):
    def f(b,q,n):
        for bone,X,(y,z),W,Lg,Hh in (('pa'+n,x,yz,w,l,h),('to'+n,hx_,hyz,w*.92,l*.95,h)):
            b.ell(bone,(q*X,Hh*.95,z+Lg*.18),(W,Hh,Lg*.62),k=.012,fur=.34,flow=(0,-.3,1),tag='paw')
            for t in (-1.5,-.5,.5,1.5): b.ell(bone,(q*X+t*W*.46,Hh*.62,z+Lg*(.72-.09*abs(t))),(W*.27,Hh*.62,Lg*.26),k=.006,fur=.25,flow=(0,-.3,1),tag='paw')
            if claw: b.extra.append(dict(bone=bone,fine=2,f=lambda fine,X=X,z=z,W=W,Lg=Lg,Hh=Hh,q=q: join(*[tube([(q*X+t*W*.46,Hh*.62,z+Lg*(.92-.09*abs(t))),(q*X+t*W*.47,Hh*.42,z+Lg*(1.0+claw-.09*abs(t))),(q*X+t*W*.47,Hh*.10,z+Lg*(1.03+claw*1.4-.09*abs(t)))],[W*.10,W*.075,W*.01],hx('2a2422'),5) for t in(-1.5,-.5,.5,1.5)])))
    return f
def hoof(w,h,x,yz,hx_,hyz,splay=1.):
    def f(b,q,n):
        for bone,X,(y,z) in (('pa'+n,x,yz),('to'+n,hx_,hyz)):
            b.cone(bone,(q*X,y,z),(q*X,h*1.1,z+w*.4),w*.62,w*.66,.012,(1,1,1),.25,(0,-1,.1),'paw')
            for t in(-1,1): b.cone(bone,(q*X+t*w*.36*splay,h*.95,z+w*.45),(q*X+t*w*.50*splay,h*.28,z+w*1.0),w*.44,w*.40,.004,(1,1,1),.0,(0,-1,.2),'hoof')
            for t in(-1,1): b.cone(bone,(q*X+t*w*.5,h*1.5,z-w*.45),(q*X+t*w*.6,h*.85,z-w*.75),w*.20,w*.14,.004,(1,1,1),.0,(0,-1,-.2),'hoof')
    return f
# ---- heads
def dog(b,s):
    H=s['h']; z=H['z']; at=H['at']; P=lambda x,y,zz:(x*z,at[0]+y*z,at[1]+zz*z); up=(0,.35,-1); m=H.get('muz',1.); w=H.get('w',1.)
    b.ell('head',P(0,.0,.02),(.078*z*w,.072*z,.10*z),k=.03*z,fur=.5,flow=up,tag='head')
    for q,n in((1,'L'),(-1,'R')):
        b.ell('head',P(q*.052*w,-.022,.035-(.022 if H.get('blunt') else 0)),(.045*z,.052*z,(.078 if H.get('blunt') else .065)*z),k=(.05 if H.get('blunt') else .03)*z,fur=.72,flow=(q*.5,-.5,-1),tag='cheek')
        b.ell('head',P(q*.036,.033,.085),(.022*z,.017*z,.034*z),k=.018*z,fur=.2,flow=up,tag='brow')
        e=H['ear']; r=e['r']; a=(q*.050*z*w,at[0]+.045*z,at[1]-.012*z); t=(q*(.050*w+e['out'])*z,at[0]+(.045+e['h'])*z,at[1]+(-.02+e.get('back',0))*z)
        mid=tuple(a[i]*.55+t[i]*.45 for i in range(3)); b.cone('ear'+n,a,mid,r*z,r*.86*z,.014*z,(1,1,.42),.5,(0,1,0),'ear'); b.cone('ear'+n,mid,t,r*.84*z,r*e.get('tip',.20)*z,.012*z,(1,1,.42),.42,(0,1,0),'ear')
    if H.get('blunt'): # a deep square muzzle that keeps its width to the end: a flat bridge, full lips hanging at the sides, and a broad front under the nose
        e1=.118+.126*m; b.cone('head',P(0,.004,.045),P(0,-.005,e1-.004),.049*z,.0315*z,.034*z,(1.04,1,1),.24,(0,.2,-1),'muzzle')
        for q in(1,-1):
            b.cone('head',P(q*.020,-.022,.070),P(q*.0155,-.023,e1-.008),.036*z,.0260*z,.016*z,(.92,1,1),.22,(q*.2,-.3,-1),'muzzle'); b.ell('head',P(q*.0140,-.0215,e1+.002),(.0205*z,.0215*z,.0205*z),k=.010*z,fur=.12,flow=(q*.4,-.2,-1),tag='muzzle')
        b.ell('head',P(0,.0060,e1+.0235),(.0205*z,.0165*z,.0150*z),k=.0025*z,fur=0,tag='nose')
    else: b.cone('head',P(0,.002,.070),P(0,-.013,.110+.075*m),.052*z*w,.041*z,.026*z,(.92,1,1),.26,(0,.2,-1),'muzzle'); b.cone('head',P(0,-.013,.110+.075*m),P(0,-.018,.118+.130*m),.041*z,.033*z,.014*z,(.95,1,1),.12,(0,.2,-1),'muzzle')
    if not H.get('blunt'): b.ell('head',P(0,.003,.140+.142*m),(.0185*z,.0145*z,.0135*z),k=.004*z,fur=0,tag='nose')
    a=R(H.get('open',14)); c,sn=np.cos(a),np.sin(a); p0=(0,-.045,.045); j=lambda x,y,zz:P(x,p0[1]+(y-p0[1])*c-(zz-p0[2])*sn,p0[2]+(y-p0[1])*sn+(zz-p0[2])*c)
    b.J['jaw']=P(*p0); b.jawopen=a; b.cone('jaw',j(0,-.050,.045),j(0,-.052,.105+.06*m),.040*z*w,(.031 if H.get('blunt') else .028)*z,.006*z,(.95,.8,1),.3,(0,-.3,-1),'jaw'); b.cone('jaw',j(0,-.052,.105+.06*m),j(0,-.049,.112+.118*m),(.030 if H.get('blunt') else .027)*z,(.0255 if H.get('blunt') else .020)*z,.008*z,(1,.8,1),.14,(0,-.3,-1),'jaw')
    ey=H['eye']
    for q,n in((1,'L'),(-1,'R')):
        c0=P(q*.0455*(.5+.5*w),.0225,.0905) if not H.get('blunt') else P(q*.0580,.0295,.1060); d=np.array([q*.62,.20,.75]); d/=np.linalg.norm(d)
        b.extra.append(dict(bone='head',horn=2,f=lambda fine,c0=c0,d=d: ball(c0,(.0140 if H.get('blunt') else .0125)*z,(0,0,0),(10,8) if fine else (6,4),fn=lambda n: np.array([.012,.012,.012]) if n@d>.86 else hx(ey) if n@d>.45 else np.array([.05,.035,.03]))))
    tooth=lambda f0,x,y,zz,l,dn:tube([f0(x,y,zz),f0(x*1.02,y+dn*l*.6,zz+.004),f0(x*.98,y+dn*l,zz-.001)],[.0050*z,.0034*z,.0006*z],hx('e8dfca'),5)
    b.extra.append(dict(bone='head',fine=2,f=lambda fine: join(*[tooth(P,q*.0250,-.034,0.112+.126*m,.026,-1) for q in(1,-1)],*[tooth(P,q*.025,-.036,0.095+.075*m+.02*i,.011,-1) for q in(1,-1) for i in range(3)])))
    b.extra.append(dict(bone='jaw',fine=2,f=lambda fine: join(*[tooth(j,q*.0150,-.040,0.112+.112*m,.022,1) for q in(1,-1)],*[tooth(j,q*.021,-.040,.092+.07*m+.02*i,.009,1) for q in(1,-1) for i in range(3)],ball(j(0,-.037,.095+.07*m),1,hx('b0615c'),(8,5),(.0165*z,.0065*z,.062*z)))))
def brush(L=1.,r=(.020,.045,.050,.012),fur=1.25):
    def f(b,s):
        J=b.J; t=s['tip']; P=[J['t1'],J['t2'],J['t3'],(0,)+tuple(t)]; b.cone('hips',(0,J['hips'][1],J['hips'][2]),P[0],r[1]*1.1,r[0]*1.4,.03,(1,1,1),1,(0,-.2,-1),'trunk')
        for i,n in enumerate(('t1','t2','t3')): d=np.array(P[i+1])-np.array(P[i]); d=d/np.linalg.norm(d); b.cone(n,P[i],P[i+1],r[i],r[i+1],.02,(1,1,1),fur,tuple(d),'tail')
    return f
# ---- coats
def T(m,k): return m['tag'].get(k,np.zeros(len(m['x'])))
def canid(c):
    def f(b,m):
        X,N=m['x'],m['n']; s=b.s; H=s['h']; z=H['z']; n1=noise(X,34/ s.get('size',1.),1); n2=noise(X,95/s.get('size',1.),2); up=N[:,1]+c.get('un',.30)*(n1-.5); back=s['sp1'][0]; hy=(X[:,1]-(back-.17*s.get('size',1.)))/(.24*s.get('size',1.))
        col=mixc(hx(c['belly']),hx(c['flank']),st(-.55,.10,up+.5*(hy-.4))); sad=st(.15,.85,up*.55+hy*.55)*(T(m,'trunk')+T(m,'neck')+.8*T(m,'ruff')+.35*T(m,'upper')); col=mixc(col,hx(c['back']),np.clip(sad*c.get('saddle',1.)*(c.get('sn',.72)+.6*c.get('sm',1.)*n1),0,1))
        leg=T(m,'leg')+T(m,'paw'); col=mixc(col,hx(c['leg']),np.clip(leg*1.15+.35*T(m,'upper')*st(.75,.35,X[:,1]/(back)),0,1)); 
        if 'sock' in c: col=mixc(col,hx(c['sock']),np.clip(leg,0,1)*st(.42,.12,X[:,1]/(back)))
        ta=T(m,'tail'); tz=np.linalg.norm(X-np.array((0,)+tuple(s['tip'])),axis=1)/np.linalg.norm(np.array(s['tip'])-np.array(s['t1'])); col=mixc(col,hx(c['tail']),ta*st(-.2,.6,N[:,1]+.4)*.8); col=mixc(col,hx(c['tip']),np.clip(ta*st(c.get('tl',.30),c.get('tl',.30)*.45,tz),0,1))
        hd=T(m,'head')+T(m,'cheek')+T(m,'muzzle')+T(m,'brow')+T(m,'nose'); ly=(X[:,1]-H['at'][0])/z; lz=(X[:,2]-H['at'][1])/z; lx=np.abs(X[:,0])/z; face=mixc(hx(c['cheek']),hx(c['crown']),st(-.012,.030,ly-.10*np.clip(lz-.08,0,1)+.012*(n1-.5)-.35*np.clip(lx-.035,0,1)*(lz>.05))); col=mixc(col,face,np.clip(hd*1.2,0,1)); col=mixc(col,hx(c['cheek']),np.clip(T(m,'jaw')*1.3,0,1))
        col=mixc(col,hx(c['crown'])*.55,np.clip(hd,0,1)*st(.020,.006,np.abs(np.hypot(lx-(.050 if H.get('blunt') else .043),ly-.025)-.012))*(lz>.06)*.85) # dark rims round the eyes
        col=mixc(col,hx(c['ear']),T(m,'ear')*st(.35,-.1,N[:,2])); col=mixc(col,hx(c.get('inner','cdb9a4')),T(m,'ear')*st(.25,.7,N[:,2])); col=mixc(col,np.array([.05,.045,.05]),np.clip(T(m,'nose')*1.6,0,1))
        mouth=st(.0,.012,.012-np.abs(ly+.034))*(T(m,'muzzle')+T(m,'head'))*st(.2,.6,-N[:,1])*(lz>.04); jt=st(.2,.7,N[:,1])*T(m,'jaw')*(lz>.05)*(np.abs(X[:,0])/z<.028); col=mixc(col,np.array([.34,.12,.12]),np.clip(np.maximum(mouth,jt),0,1)); fur=m['fur']*(1-np.clip(np.maximum(mouth,jt),0,1))
        if H.get('blunt'): ed=np.sqrt((lx-.0565)**2+(ly-.0285)**2+(lz-.1035)**2); fur=fur*(.02+.98*st(.026,.052,ed)); col=mixc(col,np.array([.07,.055,.05]),np.clip(hd,0,1)*st(.024,.016,ed)*.9)
        col=col*(.90+.20*n2)[:,None]; return np.clip(col,0,1),fur
    return f
def canine(name,z,coat,**o):
    """a wolf's frame, scaled, with the differences that make a jackal or a fox"""
    leg=o.get('leg',1.); lg=o.get('len',1.); thin=o.get('thin',1.); y=lambda v:v*z*leg if v<.50 else z*(.50*leg+(v-.50)*o.get('deep',1.)); Z=lambda v:v*z*lg; P=lambda a,b_:(y(a),Z(b_)); L=lambda x,a,b_:(x*z*thin,y(a),Z(b_)); hs=o.get('hs',1.)
    ny,nz=o.get('neckup',(0,0)); nk1,nk2,hd=(.750+ny*.4,.375+nz*.4),(.822+ny*.8,.475+nz*.8),(.885+ny,.560+nz); q=lambda a,b_:(y(.5)+(a-.5)*z,Z(.25)+(b_-.25)*z)
    s=dict(size=z,fur=.052*z*o.get('furl',1.),voxel=.0062*z*hs**.5,gap=.014*z,k=.05*z,kl=.02*z,hips=P(.742,-.40),sp1=P(.755,-.18),sp2=P(.752,.05),chest=P(.735,.245),nk1=q(*nk1),nk2=q(*nk2),head=q(*hd),jaw=q(hd[0]-.045,hd[1]+.05),t1=P(.735,-.515),t2=P(.625,-.62),t3=P(.47,-.70),tip=P(.29,-.745),
      ear=[(.05*z,y(.5)+(hd[0]+.05-.5)*z,Z(.25)+(hd[1]-.25)*z)],trunk=[('chest',P(.615,.165),(.118*z*thin,.185*z,.25*z),-6),('sp2',P(.635,-.03),(.118*z*thin,.158*z,.24*z)),('sp1',P(.665,-.22),(.100*z*thin,.118*z,.20*z),4),('hips',P(.685-o.get('level',0)*.8,-.39),(.098*z*thin,.112*z,.145*z),12)],
      neck=[.125*z,.110*z,.090*z,.074*z*hs],ruff=[('nk1',q(nk1[0]-.045+o.get('ruffup',0),nk1[1]+.035-o.get('ruffback',0)),(.126*z*o.get('ruff',1.),.168*z*o.get('ruff',1.),.125*z*o.get('rufflen',1.)),-25)]+([('nk2',q(nk2[0]-.020,nk2[1]-.01),(.108*z,.125*z,.10*z),-35)] if 'rufflen' in o else []),neckfur=1.25,
      fore=[L(.060*o.get('close',1.),.775-o.get('level',0),.225),L(.088*o.get('close',1.),.585,.345),L(.082*o.get('close',1.),.468,.225),L(.078*o.get('close',1.),.205,.245),L(.080*o.get('close',1.)*o.get('toe',1.),.060,.255)],forer=[.072*z,.066*z,.050*z*thin*o.get('bone',1.),.027*z*thin*o.get('bone',1.),.024*z*thin*o.get('bone',1.)],hind=[L(.070,.655,-.395),L(.094,.455,-.290),L(.076,.255,-.500),L(.080,.055,-.470)],hindr=[.098*z,.066*z*o.get('bone',1.)**.5,.030*z*thin*o.get('bone',1.),.022*z*thin*o.get('bone',1.)],haunch=[(L(.066,.600,-.400),(.066*z,.125*z,.115*z),14)],
      foot=paw(.040*z*o.get('foot',thin),.082*z*o.get('foot',1.),.026*z*o.get('foot',1.)**.6,.080*z*thin*o.get('close',1.)*o.get('toe',1.),(0,Z(.255)),.080*z*thin,(0,Z(-.470)),claw=.14),skull=dog,tail=brush(r=[v*z for v in o.get('brush',(.024,.046,.046,.014))],fur=o.get('tfur',1.3)),coat=canid(coat),
      h=dict(z=z*hs,open=o.get('open',14),blunt=o.get('blunt',0),w=o.get('w',1.),at=(y(.5)+(hd[0]+.005-.5)*z,Z(.25)+(hd[1]+.030-.25)*z),muz=o.get('muz',1.),eye=o['eye'],ear=o.get('ears',dict(r=.032,h=.105,out=.016))),tris=o.get('tris',(5600,1700,420))); return quad(name,s)
KIND={}
# a winter wolf: long in the leg and narrow through the chest, elbows in and big feet a little out, a blocky head carried no higher than the back, short round ears, a cape of long hair over the shoulders and a straight full tail
KIND['wolf']=lambda:canine('wolf',1.,dict(belly='d2cec8',flank='85827f',back='2a292b',leg='bdb7ae',cheek='e6e2db',crown='615e5d',ear='4a4542',tail='6f6c6a',tip='1a1819',sn=.95,sm=.8,un=.14,saddle=1.1,tl=.34),eye='d3a03c',hs=1.15,w=1.20,muz=.97,leg=1.07,level=.030,open=3,blunt=1,deep=1.05,thin=.93,close=.84,toe=1.10,foot=1.24,ears=dict(r=.039,h=.068,out=.014,tip=.46),neckup=(-.030,.022),furl=1.34,ruff=1.06,ruffup=.012,ruffback=.030,rufflen=1.5,bone=1.24,brush=(.032,.062,.070,.028),tfur=1.65)
KIND['jackal']=lambda:canine('jackal',.62,dict(belly='d8c3a0',flank='b98f5c',back='5b4a3a',leg='c08d54',cheek='e2d3b8',crown='a37a4c',ear='a5713e',tail='a98a60',tip='2b2320',saddle=.9),eye='c08a34',hs=.93,muz=1.02,w=.86,thin=.90,ears=dict(r=.033,h=.125,out=.022),leg=1.04,len=.93,furl=.95,ruff=.92,brush=(.022,.040,.042,.014))
KIND['fox']=lambda:canine('fox',.50,dict(belly='e6ddd0',flank='c5632c',back='a84d22',leg='b9592a',sock='241c1a',cheek='f1eae0',crown='c4602b',ear='2a201d',tail='b85c2b',tip='f4efe8',saddle=.8,tl=.36),eye='c9862f',hs=1.02,muz=.95,w=.84,thin=.88,ears=dict(r=.036,h=.13,out=.028),leg=.84,len=1.02,furl=1.15,ruff=.98,brush=(.030,.070,.082,.030),tfur=1.7,neckup=(-.05,.02))

# ---- the others, each measured in metres
def spec(name,hips,sp1,sp2,chest,nk1,nk2,head,jaw,tail,ear,trunk,neck,fore,forer,hind,hindr,foot,skull,coat,fur,h,**o):
    s=dict(hips=hips,sp1=sp1,sp2=sp2,chest=chest,nk1=nk1,nk2=nk2,head=head,jaw=jaw,t1=tail[0],t2=tail[1],t3=tail[2],tip=tail[3],ear=ear,trunk=trunk,neck=neck,fore=fore,forer=forer,hind=hind,hindr=hindr,foot=foot,skull=skull,coat=coat,fur=fur,h=h,**o)
    s.setdefault('tail',brush(r=o.get('tr'),fur=o.get('tfur',1.))); return quad(name,s)
def beast_eye(b,c0,q,r,col,z=1.,look=(.72,.18,.62),pupil=.86,iris=.45):
    d=np.array([q*look[0],look[1],look[2]]); d/=np.linalg.norm(d); b.extra.append(dict(bone='head',horn=2,f=lambda fine: ball(c0,r,(0,0,0),(10,8) if fine else (6,4),fn=lambda n: np.array([.012,.012,.012]) if n@d>pupil else hx(col) if n@d>iris else np.array([.05,.035,.03]))))
def cat(b,s):
    H=s['h']; z=H['z']; at=H['at']; P=lambda x,y,zz:(x*z,at[0]+y*z,at[1]+zz*z); up=(0,.35,-1)
    b.ell('head',P(0,0,0),(.066*z,.062*z,.074*z),k=.03*z,fur=.42,flow=up,tag='head'); b.cone('head',P(0,-.016,.045),P(0,-.020,.082),.041*z,.033*z,.022*z,(1.05,1,1),.16,(0,.2,-1),'muzzle')
    for q,n in((1,'L'),(-1,'R')):
        b.ell('head',P(q*.017,-.026,.090),(.019*z,.016*z,.016*z),k=.010*z,fur=.12,flow=(q*.5,0,-1),tag='muzzle'); b.ell('head',P(q*.046,-.028,.012),(.036*z,.044*z,.044*z),k=.03*z,fur=.9,flow=(q*.4,-1,-.5),tag='cheek'); b.ell('nk2',P(q*.050,-.082,-.012),(.030*z,.055*z,.030*z),k=.03*z,fur=1.2,flow=(q*.2,-1,0),tag='cheek')
        a=(q*.042*z,at[0]+.044*z,at[1]-.014*z); t=(q*.066*z,at[0]+.118*z,at[1]-.020*z); m=tuple(a[i]*.55+t[i]*.45 for i in range(3)); b.cone('ear'+n,a,m,.032*z,.026*z,.014*z,(1,1,.42),.45,(0,1,0),'ear'); b.cone('ear'+n,m,t,.026*z,.006*z,.012*z,(1,1,.42),.35,(0,1,0),'ear'); b.extra.append(dict(bone='ear'+n,fine=1,f=lambda fine,t=t,q=q: tube([t,(t[0]+q*.004*z,t[1]+.028*z,t[2]-.004*z),(t[0]+q*.010*z,t[1]+.056*z,t[2]-.012*z)],[.0052*z,.0032*z,.0006*z],hx('17131a'),5)))
        beast_eye(b,P(q*.031,.012,.052),q,.0145*z,H['eye'],look=(.38,.12,.92),pupil=.93,iris=.35)
    b.ell('head',P(0,-.010,.106),(.010*z,.0075*z,.007*z),k=.004*z,fur=0,tag='nose'); b.J['jaw']=P(0,-.045,.02); b.jawopen=0; b.cone('jaw',P(0,-.052,.030),P(0,-.050,.080),.024*z,.016*z,.008*z,(1,.8,1),.2,(0,-.3,-1),'jaw')
def lynxcoat(b,m):
    X,N=m['x'],m['n']; n1=noise(X,60,1); n2=noise(X,150,2); sp=noise(X*np.array([1,1,.75]),62,5); body=T(m,'trunk')+T(m,'upper')+.8*T(m,'leg')+.5*T(m,'neck'); hy=X[:,1]; col=mixc(hx('e9e2d6'),hx('b9a78f'),st(-.6,.35,N[:,1]+.4*(hy-.5)/.12)); col=mixc(col,hx('8d7a66'),st(.35,.9,N[:,1])*T(m,'trunk')*.55); col=mixc(col,hx('3a3029'),st(.66,.74,sp)*np.clip(body,0,1)*st(-.75,-.1,N[:,1])*.85)
    H=b.s['h']; z=H['z']; ly=(X[:,1]-H['at'][0])/z; lx=np.abs(X[:,0])/z; lz=(X[:,2]-H['at'][1])/z; hd=np.clip(T(m,'head')+T(m,'muzzle'),0,1); col=mixc(col,mixc(hx('efe9df'),hx('a8947b'),st(-.03,.03,ly)),hd); col=mixc(col,hx('ece6dc'),np.clip(T(m,'cheek'),0,1)*.9); col=mixc(col,hx('2c2522'),np.clip(T(m,'cheek'),0,1)*st(.012,.004,np.abs(ly+.045+.8*(lx-.06)))*(lx>.03)*.7); col=mixc(col,hx('2c2522'),hd*st(.019,.008,np.abs(np.hypot(lx-.031,ly-.012)-.012))*(lz>.03)*.8)
    e=T(m,'ear'); col=mixc(col,hx('3b332f'),e*st(.3,-.1,N[:,2])); col=mixc(col,hx('cfc3b4'),e*st(.25,.7,N[:,2])); col=mixc(col,hx('8a4b41'),np.clip(T(m,'nose')*1.6,0,1)); ta=T(m,'tail'); col=mixc(col,hx('17131a'),ta*st(-.455,-.475,X[:,2])); return np.clip(col*(.9+.2*n2)[:,None],0,1),m['fur']
KIND['lynx']=lambda:spec('lynx',(.600,-.30),(.588,-.12),(.572,.06),(.565,.20),(.600,.285),(.660,.340),(.705,.375),(.66,.40),[(.585,-.385),(.57,-.43),(.55,-.47),(.535,-.51)],[(.03,.75,.37)],
    [('chest',(.490,.13),(.092,.138,.18),-5),('sp2',(.500,-.04),(.090,.120,.17)),('sp1',(.530,-.18),(.083,.098,.15)),('hips',(.548,-.29),(.082,.092,.112),10)],[.092,.082,.070,.062],[(.045,.585,.185),(.066,.460,.265),(.064,.355,.175),(.062,.155,.195),(.064,.050,.205)],[.056,.052,.042,.029,.027],[(.055,.540,-.300),(.076,.385,-.200),(.062,.205,-.375),(.066,.050,-.345)],[.080,.060,.031,.026],
    paw(.043,.084,.027,.064,(0,.205),.066,(0,-.345)),cat,lynxcoat,.046,dict(z=1.,at=(.715,.400),eye='c7a64a'),size=.78,voxel=.0042,gap=.010,k=.04,kl=.018,tr=[.022,.028,.030,.024],neckfur=1.2,haunch=[((.050,.500,-.300),(.052,.105,.092),12)],tris=(5200,1600,420))
def bearhead(b,s):
    H=s['h']; z=H['z']; at=H['at']; P=lambda x,y,zz:(x*z,at[0]+y*z,at[1]+zz*z); up=(0,.35,-1)
    b.ell('head',P(0,.01,0),(.122*z,.112*z,.135*z),k=.05*z,fur=.62,flow=up,tag='head'); b.cone('head',P(0,-.02,.08),P(0,-.045,.225),.082*z,.052*z,.04*z,(.95,1,1),.2,(0,.2,-1),'muzzle'); b.ell('head',P(0,-.024,.262),(.030*z,.022*z,.018*z),k=.008*z,fur=0,tag='nose')
    for q,n in((1,'L'),(-1,'R')):
        b.ell('head',P(q*.075,-.03,.0),(.065*z,.080*z,.09*z),k=.05*z,fur=.9,flow=(q*.4,-.6,-1),tag='cheek'); b.ell('ear'+n,P(q*.100,.112,-.045),(.044*z,.050*z,.024*z),k=.016*z,fur=.8,flow=(0,1,0),tag='ear'); beast_eye(b,P(q*.054,.036,.105),q,.0115*z,'3c2614',look=(.60,.15,.78),pupil=.80,iris=.3)
    a=R(12); c,sn=np.cos(a),np.sin(a); p0=(0,-.075,.04); j=lambda x,y,zz:P(x,p0[1]+(y-p0[1])*c-(zz-p0[2])*sn,p0[2]+(y-p0[1])*sn+(zz-p0[2])*c); b.J['jaw']=P(*p0); b.jawopen=a; b.cone('jaw',j(0,-.098,.05),j(0,-.092,.200),.060*z,.032*z,.008*z,(.95,.8,1),.35,(0,-.3,-1),'jaw')
    tooth=lambda f0,x,y,zz,l,dn:tube([f0(x,y,zz),f0(x*1.02,y+dn*l*.6,zz+.006),f0(x*.98,y+dn*l,zz)],[.0085*z,.0055*z,.001*z],hx('e2d6ba'),5)
    b.extra.append(dict(bone='head',fine=2,f=lambda fine: join(*[tooth(P,q*.034,-.080,.205,.040,-1) for q in(1,-1)],*[tooth(P,q*.036,-.082,.150+.02*i,.016,-1) for q in(1,-1) for i in range(3)]))); b.extra.append(dict(bone='jaw',fine=2,f=lambda fine: join(*[tooth(j,q*.024,-.068,.195,.034,1) for q in(1,-1)],ball(j(0,-.066,.13),1,hx('a4585a'),(8,5),(.030*z,.010*z,.080*z)))))
def bearcoat(b,m):
    X,N=m['x'],m['n']; n1=noise(X,16,1); n2=noise(X,60,2); col=mixc(hx('4a3222'),hx('6d4b31'),np.clip(st(-.2,.9,N[:,1])*.75+.35*(n1-.5),0,1)); col=mixc(col,hx('2c1d16'),np.clip(T(m,'leg')+T(m,'paw')+.4*T(m,'upper')*st(.7,.4,X[:,1]),0,1)*.85); col=mixc(col,hx('86613f'),np.clip(T(m,'head')+T(m,'cheek')+T(m,'ear'),0,1)*.45); col=mixc(col,hx('97744f'),np.clip(T(m,'muzzle'),0,1)*.8); col=mixc(col,hx('171212'),np.clip(T(m,'nose')*1.6,0,1)); jt=st(.2,.7,N[:,1])*T(m,'jaw')*(X[:,2]>b.s['h']['at'][1]+.06); mo=st(.3,.8,-N[:,1])*T(m,'muzzle')*(np.abs(X[:,0])<.034); k=np.clip(np.maximum(jt,mo),0,1); col=mixc(col,np.array([.32,.12,.12]),k); return np.clip(col*(.88+.24*n2)[:,None],0,1),m['fur']*(1-k)
KIND['bear']=lambda:spec('bear',(.86,-.48),(.89,-.22),(.93,.08),(.96,.32),(.92,.50),(.90,.64),(.89,.76),(.82,.82),[(.80,-.66),(.77,-.70),(.74,-.73),(.71,-.76)],[(.11,.99,.76)],
    [('chest',(.70,.26),(.245,.300,.33),-4),('chest',(.93,.25),(.140,.125,.21)),('sp2',(.68,-.02),(.265,.285,.35)),('sp1',(.71,-.26),(.250,.265,.28)),('hips',(.71,-.42),(.235,.245,.25))],[.215,.190,.165,.130],[(.125,.92,.28),(.190,.67,.44),(.188,.50,.29),(.175,.185,.33),(.178,.075,.35)],[.165,.150,.118,.090,.082],[(.140,.73,-.42),(.195,.47,-.28),(.172,.155,-.50),(.178,.070,-.40)],[.205,.155,.092,.080],
    paw(.086,.150,.050,.178,(0,.35),.178,(0,-.40),claw=.34),bearhead,bearcoat,.078,dict(z=1.10,at=(.885,.84)),size=1.5,voxel=.0090,gap=.022,k=.09,kl=.035,tr=[.05,.055,.05,.03],tris=(5200,1600,420),neckfur=1.1)
def boarhead(b,s):
    P=lambda x,y,zz:(x,y,zz); up=(0,.5,-1); b.ell('head',(0,.585,.585),(.112,.125,.13),k=.05,fur=.8,flow=up,tag='head'); b.cone('head',(0,.560,.63),(0,.455,.865),.105,.056,.04,(.82,1,1),.34,up,'muzzle'); b.cone('head',(0,.455,.865),(0,.432,.925),.052,.050,.012,(.95,1,1),.06,up,'muzzle'); b.ell('head',(0,.428,.938),(.050,.052,.015),(R(18),0),k=.004,fur=0,tag='nose')
    for q,n in((1,'L'),(-1,'R')):
        a=(q*.082,.690,.560); t=(q*.128,.835,.575); mm=tuple(a[i]*.5+t[i]*.5 for i in range(3)); b.cone('ear'+n,a,mm,.040,.040,.016,(1,1,.4),.9,(0,1,0),'ear'); b.cone('ear'+n,mm,t,.040,.008,.014,(1,1,.4),1.,(0,1,0),'ear'); beast_eye(b,(q*.081,.592,.672),q,.0120,'5a3216',look=(.85,.1,.45),pupil=.75,iris=.2); b.ell('head',(q*.050,.475,.70),(.05,.055,.09),(R(-22),0),k=.03,fur=.7,flow=(q*.3,-.8,-.6),tag='cheek')
        b.extra.append(dict(bone='jaw',fine=1,f=lambda fine,q=q: tube([(q*.040,.415,.830),(q*.066,.425,.850),(q*.078,.462,.852),(q*.074,.505,.835)],[.0100,.0098,.0072,.0010],hx('e6dabd'),6))); b.extra.append(dict(bone='head',fine=2,f=lambda fine,q=q: tube([(q*.044,.440,.842),(q*.060,.452,.852),(q*.064,.475,.850)],[.0085,.0070,.0015],hx('ddd0b2'),5)))
    b.J['jaw']=(0,.485,.62); b.jawopen=0; b.cone('jaw',(0,.455,.64),(0,.402,.855),.050,.026,.007,(.9,.8,1),.4,(0,-.3,-1),'jaw')
def boarmore(b,s): # the ridge of bristles
    for bone,y,z_,l in(('nk2',.765,.47,.10),('nk1',.835,.34,.12),('chest',.862,.20,.12),('sp2',.812,.05,.13),('sp1',.735,-.10,.13)): b.ell(bone,(0,y,z_),(.024,.040,l),k=.045,fur=1.9,flow=(0,.8,-1),tag='ridge')
def boarcoat(b,m):
    X,N=m['x'],m['n']; n1=noise(X,24,1); n2=noise(X,90,2); col=mixc(hx('4c4038'),hx('6b5a4a'),np.clip(st(-.3,.8,N[:,1])*.6+.7*(n1-.4),0,1)); col=mixc(col,hx('26201e'),np.clip(T(m,'leg')+T(m,'paw')+T(m,'ridge')*1.3+.8*T(m,'ear'),0,1)*.85); col=mixc(col,hx('39302b'),np.clip(T(m,'muzzle'),0,1)*.7); col=mixc(col,hx('8a7763'),np.clip(T(m,'cheek'),0,1)*.45); col=mixc(col,hx('4d3a37'),np.clip(T(m,'nose')*1.5,0,1)); nz=np.hypot(np.abs(X[:,0])-.018,X[:,1]-.430)<.011; col=mixc(col,np.array([.06,.04,.04]),nz*(X[:,2]>.93)*1.); col=mixc(col,hx('191514'),np.clip(T(m,'hoof')*1.5,0,1)); return np.clip(col*(.86+.28*n2)[:,None],0,1),m['fur']
KIND['boar']=lambda:spec('boar',(.665,-.40),(.705,-.20),(.745,.02),(.755,.20),(.720,.38),(.665,.48),(.61,.555),(.50,.62),[(.66,-.50),(.56,-.545),(.46,-.55),(.33,-.56)],[(.08,.66,.545)],
    [('chest',(.580,.19),(.158,.255,.26),-6),('sp2',(.530,-.04),(.166,.225,.29)),('sp1',(.530,-.20),(.150,.195,.22)),('hips',(.530,-.34),(.138,.180,.18))],[.185,.165,.145,.125],[(.075,.70,.22),(.108,.47,.335),(.102,.355,.215),(.096,.185,.235),(.096,.085,.24)],[.110,.092,.060,.034,.030],[(.085,.56,-.36),(.112,.375,-.25),(.090,.235,-.425),(.096,.085,-.41)],[.130,.090,.042,.032],
    hoof(.040,.046,.096,(.085,.24),.096,(.085,-.41)),boarhead,boarcoat,.040,dict(z=1.,at=(.585,.585)),size=1.,voxel=.0060,gap=.013,k=.06,kl=.024,tr=[.016,.013,.013,.022],more=boarmore,tris=(4800,1500,420))
def deerhead(b,s):
    up=(0,.4,-1); b.ell('head',(0,1.215,.865),(.070,.078,.098),k=.03,fur=.4,flow=up,tag='head'); b.cone('head',(0,1.200,.915),(0,1.120,1.085),.064,.044,.03,(.88,1,1),.24,up,'muzzle'); b.cone('head',(0,1.120,1.085),(0,1.100,1.125),.045,.041,.016,(1.02,1,1),.2,up,'muzzle')
    for q,n in((1,'L'),(-1,'R')):
        a=(q*.058,1.262,.830); t=(q*.170,1.300,.800); mm=tuple(a[i]*.45+t[i]*.55 for i in range(3)); b.cone('ear'+n,a,mm,.022,.032,.012,(1,1,.5),.6,(q,0,0),'ear'); b.cone('ear'+n,mm,t,.032,.006,.012,(1,1,.5),.6,(q,0,0),'ear'); beast_eye(b,(q*.056,1.222,.930),q,.0170,'2a1a12',look=(.92,.08,.35),pupil=.62,iris=.1); b.extra.append(dict(bone='head',fine=2,f=lambda fine,q=q: ball((q*.022,1.108,1.158),.008,hx('1c1513'),(6,4),(1,1.3,.8))))
        # antlers: a main beam that sweeps back, up and forward, with a brow tine over the face
        pts=[[q*.035,1.285,.845],[q*.075,1.39,.77],[q*.150,1.55,.70],[q*.205,1.72,.72],[q*.195,1.87,.82]]; hc=lambda t: hx('8f7355')*(1-t)+hx('d8c6a4')*t; B=[tube(pts,[.017,.015,.013,.011,.004],hc,7)]
        for p,mid,t,r0 in((pts[0],(q*.040,1.33,.93),(q*.020,1.40,1.03),.011),((q*.020,1.40,1.03),(q*.012,1.45,1.05),(q*.004,1.50,1.03),.007),(pts[1],(q*.115,1.45,.86),(q*.120,1.56,.93),.010),(pts[3],(q*.225,1.77,.63),(q*.215,1.86,.58),.009),(tuple(np.array(pts[3])*.5+np.array(pts[4])*.5),(q*.165,1.87,.72),(q*.150,1.95,.72),.007)): B.append(tube([p,mid,t],[r0,r0*.8,r0*.25],hc,5))
        b.extra.append(dict(bone='head',horn=1,f=lambda fine,B=B: join(*(B if fine else B[:3]))))
    b.J['jaw']=(0,1.155,.90); b.jawopen=0; b.cone('jaw',(0,1.140,.92),(0,1.080,1.09),.036,.020,.007,(.85,.8,1),.3,(0,-.3,-1),'jaw')
def deermore(b,s):
    for bone,y,z_,r in(('nk1',.900,.545,(.080,.150,.130)),('nk2',1.000,.690,(.066,.130,.100)),('chest',.80,.455,(.090,.130,.100))): b.ell(bone,(0,y,z_),r,(R(-18),0),k=.05,fur=1.75,flow=(0,-1,-.1),tag='mane')
def deercoat(b,m):
    X,N=m['x'],m['n']; n1=noise(X,14,1); n2=noise(X,60,2); up=N[:,1]+.35*(n1-.5); col=mixc(hx('d9d0c4'),hx('8b7b6d'),st(-.75,-.05,up)); col=mixc(col,hx('66564b'),st(.1,.85,up)*T(m,'trunk')); col=mixc(col,hx('e2dace'),np.clip(T(m,'neck')*.85+T(m,'mane')*1.2,0,1)*st(-1.2,.2,n1-.3)); col=mixc(col,hx('54463c'),np.clip(T(m,'leg')*1.1+.55*T(m,'upper')*st(.85,.6,X[:,1]),0,1)); col=mixc(col,hx('e9e3d8'),np.clip(T(m,'paw'),0,1)*.6); col=mixc(col,hx('ece6dc'),np.clip(T(m,'tail')+st(-.62,-.72,X[:,2])*(X[:,1]>.75),0,1)); hd=np.clip(T(m,'head')+T(m,'muzzle')+T(m,'jaw'),0,1); col=mixc(col,mixc(hx('5b4a3f'),hx('a39384'),st(1.04,1.10,X[:,2])),hd*.95); col=mixc(col,hx('8f8072'),np.clip(T(m,'ear'),0,1)*.8); col=mixc(col,hx('17130f'),np.clip(T(m,'hoof')*1.5,0,1)); return np.clip(col*(.9+.2*n2)[:,None],0,1),m['fur']
KIND['deer']=lambda:spec('deer',(1.045,-.56),(1.025,-.28),(1.015,.02),(1.04,.29),(1.020,.50),(1.105,.665),(1.19,.80),(1.15,.90),[(1.04,-.68),(1.00,-.73),(.95,-.76),(.90,-.78)],[(.06,1.26,.83)],
    [('chest',(.845,.24),(.158,.235,.29),-5),('sp2',(.835,-.05),(.180,.232,.34)),('sp1',(.870,-.32),(.165,.200,.25)),('hips',(.910,-.50),(.148,.172,.20),8)],[.150,.128,.100,.084],[(.078,1.00,.29),(.112,.80,.43),(.104,.665,.30),(.094,.385,.325),(.094,.125,.33)],[.098,.086,.058,.036,.028],[(.090,.93,-.50),(.124,.665,-.36),(.094,.475,-.61),(.098,.125,-.565)],[.130,.090,.044,.029],
    hoof(.050,.060,.094,(.125,.33),.098,(.125,-.565),1.15),deerhead,deercoat,.034,dict(z=1.,at=(1.21,.87)),size=1.35,voxel=.0072,gap=.015,k=.06,kl=.026,tr=[.028,.034,.034,.018],more=deermore,haunch=[((.082,.85,-.50),(.080,.180,.160),14)],tris=(5400,1700,420))
def harehead(b,s):
    up=(0,.4,-1); b.ell('head',(0,.232,.170),(.031,.034,.044),k=.016,fur=.55,flow=up,tag='head'); b.cone('head',(0,.226,.190),(0,.216,.222),.026,.019,.012,(.9,1,1),.35,up,'muzzle'); b.ell('head',(0,.222,.241),(.006,.005,.005),k=.003,fur=0,tag='nose'); b.J['jaw']=(0,.208,.185); b.jawopen=0; b.ell('jaw',(0,.207,.205),(.014,.010,.022),k=.008,fur=.3,tag='jaw')
    for q,n in((1,'L'),(-1,'R')):
        a=(q*.017,.252,.150); t=(q*.052,.368,.112); mm=tuple(a[i]*.45+t[i]*.55 for i in range(3)); b.cone('ear'+n,a,mm,.0125,.0160,.005,(1,1,.45),.35,(0,1,0),'ear'); b.cone('ear'+n,mm,t,.0160,.0062,.004,(1,1,.45),.3,(0,1,0),'ear'); beast_eye(b,(q*.0275,.238,.182),q,.0088,'5b3517',look=(.95,.1,.3),pupil=.7,iris=.15)
def harecoat(b,m):
    X,N=m['x'],m['n']; n2=noise(X,160,2); n1=noise(X,40,1); col=mixc(hx('dcd6cf'),hx('f4f1ed'),st(-.8,.2,N[:,1])); col=mixc(col,hx('b9ada1'),np.clip(T(m,'head')*.5+T(m,'trunk')*st(.5,.95,N[:,1])*.35*(n1>.5),0,1)); col=mixc(col,hx('1b1718'),T(m,'ear')*st(.345,.360,X[:,1])); col=mixc(col,hx('d9b7ab'),T(m,'ear')*st(.4,.8,N[:,2])*.6*(X[:,1]<.345)); col=mixc(col,hx('5a4644'),np.clip(T(m,'nose')*1.4,0,1)); return np.clip(col*(.92+.16*n2)[:,None],0,1),m['fur']
KIND['hare']=lambda:spec('hare',(.170,-.110),(.188,-.050),(.180,.020),(.166,.070),(.178,.105),(.200,.128),(.218,.145),(.21,.18),[(.150,-.195),(.158,-.208),(.165,-.218),(.172,-.226)],[(.014,.262,.150)],
    [('chest',(.128,.060),(.045,.058,.062)),('sp2',(.135,-.005),(.056,.066,.085)),('hips',(.137,-.100),(.064,.080,.092))],[.050,.042,.034,.030],[(.022,.155,.070),(.032,.115,.098),(.031,.085,.070),(.028,.038,.086),(.028,.018,.092)],[.026,.022,.014,.0100,.0095],[(.034,.140,-.100),(.054,.100,-.035),(.049,.040,-.125),(.051,.018,-.050)],[.052,.040,.017,.0125],
    paw(.0125,.034,.010,.028,(0,.092),.051,(0,-.050)),harehead,harecoat,.022,dict(z=1.,at=(.232,.17)),size=.36,voxel=.0022,gap=.005,k=.02,kl=.008,tr=[.018,.024,.022,.012],tris=(3600,1000,260))
def stoathead(b,s):
    up=(0,.4,-1); b.ell('head',(0,.0850,.1500),(.0165,.0145,.0230),k=.010,fur=.4,flow=up,tag='head'); b.cone('head',(0,.0830,.1620),(0,.0790,.1800),.0120,.0070,.006,(1,1,1),.25,up,'muzzle'); b.ell('head',(0,.0795,.1880),(.0032,.0028,.0028),k=.002,fur=0,tag='nose'); b.J['jaw']=(0,.076,.155); b.jawopen=0; b.ell('jaw',(0,.0745,.1660),(.0075,.0045,.0120),k=.004,fur=.2,tag='jaw')
    for q,n in((1,'L'),(-1,'R')): b.ell('ear'+n,(q*.0140,.0980,.1400),(.0062,.0075,.0032),k=.003,fur=.3,flow=(0,1,0),tag='ear'); beast_eye(b,(q*.0092,.0890,.1650),q,.0034,'120d0c',look=(.7,.2,.7),pupil=.5,iris=.1)
def stoatcoat(b,m):
    X,N=m['x'],m['n']; n2=noise(X,300,2); col=mixc(hx('e6dfcf'),hx('f7f5f1'),st(-.7,.3,N[:,1])); col=mixc(col,hx('17130f'),T(m,'tail')*st(-.185,-.200,X[:,2])); col=mixc(col,hx('4a3532'),np.clip(T(m,'nose')*1.4,0,1)); return np.clip(col*(.93+.14*n2)[:,None],0,1),m['fur']
KIND['stoat']=lambda:spec('stoat',(.0600,-.100),(.0680,-.045),(.0640,.015),(.0600,.065),(.0680,.095),(.0780,.118),(.0830,.135),(.076,.155),[(.0560,-.130),(.0520,-.165),(.0520,-.200),(.0540,-.240)],[(.014,.098,.140)],
    [('chest',(.0540,.055),(.0200,.0220,.035)),('sp2',(.0580,.005),(.0200,.0210,.040)),('sp1',(.0600,-.045),(.0200,.0210,.040)),('hips',(.0540,-.095),(.0215,.0225,.032))],[.0200,.0180,.0160,.0140],[(.011,.060,.062),(.015,.044,.076),(.015,.032,.062),(.014,.013,.070),(.014,.007,.073)],[.0110,.0095,.0070,.0048,.0045],[(.012,.054,-.098),(.018,.036,-.080),(.016,.017,-.108),(.016,.007,-.095)],[.0150,.0115,.0062,.0050],
    paw(.0065,.0130,.0045,.014,(0,.073),.016,(0,-.095)),stoathead,stoatcoat,.009,dict(z=1.,at=(.085,.15)),size=.26,voxel=.00125,gap=.0026,k=.010,kl=.004,tr=[.0050,.0060,.0085,.0040],tfur=1.3,tris=(2200,700,220))
def pack(names,out):
    """everything into one lossless picture (plain bytes, three to a pixel) and a small index"""
    import json; from PIL import Image
    blob=bytearray(); idx=dict(bones=BONES,parent=[BI[PARENT[x]] if PARENT[x] else -1 for x in BONES],kinds={})
    def put(a,t,rows=1):
        a=np.asarray(a); a=np.round(a).astype(t); w=a.reshape(rows,-1); d=w.copy(); d[:,1:]=(w[:,1:].astype(np.int64)-w[:,:-1].astype(np.int64)).astype(t); by=d.astype(np.dtype(t).newbyteorder('<')).tobytes(); n=np.dtype(t).itemsize
        while len(blob)%4: blob.append(0)
        at=len(blob); 
        if n==2: q=np.frombuffer(by,np.uint8).reshape(-1,2); by=q[:,0].tobytes()+q[:,1].tobytes() # low bytes, then high bytes: packs tighter
        blob.extend(by); return at
    for k in names:
        _,J,L,fur,jaw=pickle.load(open(f'/tmp/{k}.pkl','rb')); J['mtL']=J['mtL']; sc=max(np.abs(m['x']).max() for m in L); e=dict(J=[[round(v,5) for v in J[x]] for x in BONES],s=round(float(sc),5),fur=round(float(fur),4),jaw=round(float(jaw),4),lod=[])
        for m in L:
            f=m['f'].ravel(); _,first=np.unique(f,return_index=True); o=f[np.sort(first)]; inv=np.full(len(m['x']),-1); inv[o]=np.arange(len(o)); f=inv[m['f']]; g=lambda a:a[o]; n=len(o); horn=(g(m['horn']) if 'horn' in m else np.zeros(n))
            fl=np.round(np.clip(g(m['fur'])/2.,0,1)*250); fl[horn==1]=255; fl[horn==2]=254; bw=g(m['bw']); w1=np.round(bw[:,0]*255); w2=np.minimum(255-w1,np.round(bw[:,1]*255))
            e['lod'].append([n,len(f),put((g(m['x'])/sc*32000).T,np.int16,3),put((g(m['n'])*127).T,np.int8,3),put((np.clip(g(m['col']),0,1)*255).T,np.uint8,3),put(np.c_[g(m['ao'])*255,fl].T,np.uint8,2),put((g(m['comb'])*127).T,np.int8,3),put(g(m['bi']).T,np.uint8,3),put(np.c_[w1,w2].T,np.uint8,2),put(f.T,np.uint16,3)])
        idx['kinds'][k]=e
    W=1024; px=(len(blob)+2)//3; H=-(-px//W); blob.extend(b'\0'*(W*H*3-len(blob))); os.makedirs(os.path.dirname(out),exist_ok=True); Image.frombytes('RGB',(W,H),bytes(blob)).save(out+'.png',compress_level=9); json.dump(idx,open(out+'.json','w'),separators=(',',':')); print(W,H,os.path.getsize(out+'.png')//1024,'KB',os.path.getsize(out+'.json')//1024,'KB')
if __name__=='__main__':
    from view import sheet
    if sys.argv[1]=='pack': pack(list(KIND),'../beasts/beasts'); sys.exit()
    for k in sys.argv[1:]:
        b=KIND[k](); m=b.build(); pickle.dump((k,{q:tuple(map(float,v)) for q,v in b.J.items()},m,b.fur,getattr(b,'jawopen',0)),open(f'/tmp/{k}.pkl','wb')); X=m[0]['x']; lo,hi=X.min(0),X.max(0); sheet(m[0],f'/tmp/{k}.jpg',max(hi[2]-lo[2],(hi[1]-lo[1])*1.4)*1.12,(0,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2)); print(k,'size',(hi-lo).round(2))
