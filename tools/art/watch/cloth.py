"""Clothes for the Watchers, hung on them and left to fall. cloth.py who piece  ->  out/who_piece.npz (standing and seated, as grids)"""
import bpy, sys, json, numpy as np
from body import *
from scipy.spatial import cKDTree
W=np.load('weights.npy').astype(float); PO=json.load(open('poses.json')); ARM=[i for i,b in enumerate(J['bones']) if any(k in b for k in ('arm','hand','fing','thumb'))]; rng=np.random.default_rng(4)
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
class Who:
    def __init__(s,id):
        a,b,t=PO['mix'][id]; s.id=id; s.P=skin(a,b,t); s.S=PO['who'][id]['S']; s.J=np.array(PO['who'][id]['J']).reshape(-1,3); s.k=PO['who'][id]['k']; s.pose=[pose(s.P,W,m) for m in s.S]
        keep=W[:,ARM].sum(1)<.35; s.keep=keep; s.tree=cKDTree(s.pose[0][keep]); s.iw=np.where(keep)[0]
        V=s.pose[0][keep]; s.ys=np.linspace(0,V[:,1].max(),90); s.rx=[];s.rz=[];s.cz=[]
        for y in s.ys:
            q=V[np.abs(V[:,1]-y)<.025]; s.rx.append(np.abs(q[:,0]).max() if len(q) else .05); s.cz.append((q[:,2].max()+q[:,2].min())/2 if len(q) else 0); s.rz.append((q[:,2].max()-q[:,2].min())/2 if len(q) else .05)
    def ring(s,y): return np.interp(y,s.ys,s.rx),np.interp(y,s.ys,s.rz),np.interp(y,s.ys,s.cz)
    def follow(s,V,soft=0): # how points of cloth go with the body
        d,i=s.tree.query(V,8); w=1/(d+.004)**2; w/=w.sum(-1,keepdims=True); X=(W[s.iw][i]*w[...,None]).sum(-2); X[:,ARM]=0; X[:,B['spine_02']]+=1e-6; X/=X.sum(1,keepdims=True); return X
def obj(name,V,F):
    m=bpy.data.meshes.new(name); m.from_pydata([tuple(v) for v in V],[],F); m.update(); o=bpy.data.objects.new(name,m); bpy.context.collection.objects.link(o); return o
Z=lambda V: np.c_[V[:,0],-V[:,2],V[:,1]] # the game is y up
def keyed(o,poses,f0,step):
    o.shape_key_add(name='b')
    for i,P in enumerate(poses[1:],1):
        k=o.shape_key_add(name=f'k{i}'); k.data.foreach_set('co',Z(P).astype(np.float32).ravel())
        for f,v in ((f0+(i-1)*step,0),(f0+i*step,1),(f0+(i+1)*step,0 if i<len(poses)-1 else 1)): k.value=v; k.keyframe_insert('value',frame=f)
    act=o.data.shape_keys.animation_data.action
    try: fc=act.fcurves
    except AttributeError: fc=act.layers[0].strips[0].channelbags[0].fcurves
    for c in fc:
        for p in c.keyframe_points: p.interpolation='LINEAR'
def grid(nu,nv,wrap): 
    F=[]
    for r in range(nv-1):
        for c in range(nu if wrap else nu-1): a=r*nu+c; b=r*nu+(c+1)%nu; F.append((a,b,b+nu,a+nu))
    return F
def run(w,V,F,pin,o_=None,settle=80,sit=True,soft=.12,mass=.22,wind=0,selfc=False,names=''):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.fps=30; step=6; f0=settle; end=settle+13*step+55 if sit else settle
    T=TRI[w.keep[TRI].all(1)]; idx=-np.ones(nS,int); idx[w.iw]=np.arange(len(w.iw)); b=obj('body',Z(w.pose[0][w.iw]),[tuple(map(int,idx[t])) for t in T])
    if sit: keyed(b,[p[w.iw] for p in w.pose],f0,step)
    b.modifiers.new('c','COLLISION'); b.collision.thickness_outer=.009; b.collision.cloth_friction=6; b.collision.damping=.6
    c=obj('cloth',Z(V),F); g=c.vertex_groups.new(name='pin')
    for i in np.where(pin>0)[0]: g.add([int(i)],float(pin[i]),'REPLACE')
    X=w.follow(V)
    if sit:
        R=np.einsum('vij,vj->vi',np.linalg.inv(blend(X,w.S[0]))[:,:3,:],np.c_[V,np.ones(len(V))]); keyed(c,[pose(R,X,m) for m in w.S],f0,step)
    m=c.modifiers.new('cl','CLOTH'); s=m.settings; s.quality=7; s.mass=mass; s.tension_stiffness=28; s.compression_stiffness=12; s.shear_stiffness=4; s.bending_stiffness=soft; s.air_damping=2.2; s.vertex_group_mass='pin'; s.pin_stiffness=1; m.collision_settings.collision_quality=3; m.collision_settings.distance_min=.006; m.collision_settings.use_self_collision=selfc; m.collision_settings.self_distance_min=.004; m.point_cache.frame_end=end
    if wind: 
        e=bpy.data.objects.new('w',None); bpy.context.collection.objects.link(e); bpy.context.view_layer.objects.active=e; bpy.ops.object.select_all(action='DESELECT'); e.select_set(True); bpy.ops.object.forcefield_toggle(); e.field.type='WIND'; e.field.strength=wind[0]; e.field.noise=wind[1]; e.field.seed=3; e.rotation_euler=wind[2]
    out=[]
    for f in range(1,end+1):
        sc.frame_set(f)
        if f in (settle,end):
            d=bpy.context.evaluated_depsgraph_get(); me=c.evaluated_get(d).to_mesh(); q=np.zeros(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',q); q=q.reshape(-1,3); out.append(np.c_[q[:,0],q[:,2],-q[:,1]].copy())
    return out,X
