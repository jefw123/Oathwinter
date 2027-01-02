"""a quick look at a body and its clothes: see.py out.png who npz.. """
import bpy,sys,numpy as np; from cloth import *
def look(out,who,pieces,which=('stand','sit'),res=(1100,760)):
    bpy.ops.wm.read_factory_settings(use_empty=True); w=Who(who); sc=bpy.context.scene; x=0
    def mat(c,r=.6): m=bpy.data.materials.new('m'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; return m
    ms,mc=mat((.55,.36,.25)),mat((.80,.72,.55)); views=[(0,0),(0,2.4),(1,.5)] 
    for i,(s,yaw) in enumerate(views):
        nm=which[min(s,len(which)-1)]; c,sn=np.cos(yaw),np.sin(yaw); rot=lambda V: np.c_[V[:,0]*c+V[:,2]*sn+(i-1)*1.15,V[:,1],-V[:,0]*sn+V[:,2]*c]
        o=obj('b',Z(rot(w.pose[0 if nm=='stand' else 12])),[tuple(map(int,t)) for t in TRI]); o.data.materials.append(ms); o.data.shade_smooth()
        for f in pieces:
            d=np.load(f); nv,nu=d['shape']; V=d[nm] if nm in d else d['start']; o=obj('c',Z(rot(V)),grid(nu,nv,d.get('wrap',1))); o.data.materials.append(mc); o.data.shade_smooth()
    c=bpy.data.cameras.new('c'); c.lens=60; co=bpy.data.objects.new('c',c); co.location=(0,-6.4,1.0); co.rotation_euler=(np.pi/2-.03,0,0); sc.collection.objects.link(co); sc.camera=co
    for loc,e in (((-3,-4,4),420),((4,-2,2.5),140),((0,4,3),260)): l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=1.6; lo=bpy.data.objects.new('l',l); lo.location=loc; import mathutils; lo.rotation_euler=(mathutils.Vector((0,0,1))-mathutils.Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(lo)
    wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; wd.node_tree.nodes['Background'].inputs[0].default_value=(.10,.12,.16,1)
    sc.render.engine='CYCLES'; sc.cycles.samples=20; sc.cycles.use_denoising=False; sc.render.resolution_x,sc.render.resolution_y=res; sc.render.filepath=out; bpy.ops.render.render(write_still=True)
if __name__=='__main__': look(sys.argv[1],sys.argv[2],sys.argv[3:])
