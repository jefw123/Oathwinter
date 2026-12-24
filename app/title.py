import bpy,math,random,sys
from mathutils import Vector,noise
W,SAMP,OUT,RES=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],float(sys.argv[4]); random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; col=S.collection
font=bpy.data.fonts.load('/home/claude/logo/gg900.ttf')
def text(t,size,x,z,sp=1.0):
    c=bpy.data.curves.new(t,'FONT'); c.body=t; c.font=font; c.size=size; c.space_character=sp; c.extrude=.12; c.bevel_depth=.052*(2/size)**.3; c.bevel_resolution=0; c.offset=-.030; c.resolution_u=10; c.align_x='CENTER'
    o=bpy.data.objects.new(t,c); col.objects.link(o); o.rotation_euler=(math.pi/2,0,0); o.location=(x,0,z); bpy.context.view_layer.update()
    d=bpy.context.evaluated_depsgraph_get(); m=bpy.data.meshes.new_from_object(o.evaluated_get(d)); n=bpy.data.objects.new(t+'m',m); col.objects.link(n); n.matrix_world=o.matrix_world.copy(); bpy.data.objects.remove(o); bpy.context.view_layer.update(); return n
def span(o): b=[o.matrix_world@Vector(c) for c in o.bound_box]; return min(v.x for v in b),max(v.x for v in b),min(v.z for v in b),max(v.z for v in b)
w=text('winter',2.0,0,0,.98); a,b,_,_=span(w); wid=b-a; t=text('Oath',2.0,0,0,.97); c,d,_,_=span(t); k=wid/(d-c)*.985; bpy.data.objects.remove(t); t=text('Oath',2.0*k,0,1.27,.97)
for o in (w,t):
    c,d,_,_=span(o); o.location.x-=(c+d)/2
bpy.context.view_layer.update(); print('SPAN',span(w),span(t),k)
# ---- iron: cold and pale above, still hot from the forge below
def mat(n): m=bpy.data.materials.new(n); m.use_nodes=True; return m,m.node_tree.nodes,m.node_tree.links
def ironmat(o,name):
    m,N,L=mat(name); x0,x1,z0,z1=span(o); p=N['Principled BSDF']; g=N.new('ShaderNodeNewGeometry'); s=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],s.inputs[0])
    r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=z0b(o); r.inputs[2].default_value=z1x(o); L.new(s.outputs['Z'],r.inputs[0])
    no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=7; no.inputs['Detail'].default_value=8; no.inputs['Roughness'].default_value=.62
    c=N.new('ShaderNodeValToRGB'); c.color_ramp.elements[0].position=.32; c.color_ramp.elements[0].color=(.30,.34,.42,1); c.color_ramp.elements[1].position=.68; c.color_ramp.elements[1].color=(.80,.85,.95,1); L.new(no.outputs['Fac'],c.inputs[0]); hot=N.new('ShaderNodeMix'); hot.data_type='RGBA'; hot.inputs[7].default_value=(.05,.018,.012,1); L.new(c.outputs[0],hot.inputs[6]); L.new(hot.outputs[2],p.inputs['Base Color'])
    p.inputs['Metallic'].default_value=.72; rr=N.new('ShaderNodeMapRange'); rr.inputs[3].default_value=.56; rr.inputs[4].default_value=.34; L.new(no.outputs['Fac'],rr.inputs[0]); L.new(rr.outputs[0],p.inputs['Roughness'])
    bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.55; bu.inputs['Distance'].default_value=.02; n2=N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=16; n2.inputs['Detail'].default_value=10; L.new(n2.outputs['Fac'],bu.inputs['Height']); L.new(bu.outputs[0],p.inputs['Normal'])
    ad=N.new('ShaderNodeMath'); ad.operation='ADD'; mu=N.new('ShaderNodeMath'); mu.operation='MULTIPLY_ADD'; mu.inputs[1].default_value=.9; mu.inputs[2].default_value=-.42; L.new(no.outputs['Fac'],mu.inputs[0]); L.new(r.outputs[0],ad.inputs[0]); L.new(mu.outputs[0],ad.inputs[1])
    e=N.new('ShaderNodeValToRGB'); E=e.color_ramp.elements; E[0].position=0; E[0].color=(1,.42,.06,1); E[1].position=.40; E[1].color=(0,0,0,1); q=E.new(.13); q.color=(.95,.12,.004,1); q=E.new(.26); q.color=(.30,.012,.001,1); L.new(ad.outputs[0],e.inputs[0]); hr=N.new('ShaderNodeMapRange'); hr.inputs[1].default_value=.40; hr.inputs[2].default_value=.16; L.new(ad.outputs[0],hr.inputs[0]); L.new(hr.outputs[0],hot.inputs[0]); L.new(e.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=1.25
    o.data.materials.clear(); o.data.materials.append(m)
z0b=lambda o:o.location.z-.05; z1x=lambda o:o.location.z+(1.05 if o is w else 1.05*k)
ironmat(w,'iw'); ironmat(t,'it')
# ---- snow, settled wherever something faces up
mb=bpy.data.metaballs.new('snow'); mb.resolution=mb.render_resolution=RES; mb.threshold=.45; so=bpy.data.objects.new('snow',mb); col.objects.link(so); cnt=0
for o in (w,t):
    M=o.matrix_world; me=o.data; me.calc_loop_triangles(); nm=M.to_3x3()
    for tr in me.loop_triangles:
        n=(nm@tr.normal).normalized()
        if n.z<.55: continue
        v=[M@me.vertices[i].co for i in tr.vertices]; ar=(v[1]-v[0]).cross(v[2]-v[0]).length/2; num=ar*5200*(n.z-.35); num=int(num)+(random.random()<num%1)
        for _ in range(num):
            r1,r2=random.random(),random.random(); 
            if r1+r2>1: r1,r2=1-r1,1-r2
            p=v[0]+(v[1]-v[0])*r1+(v[2]-v[0])*r2; h=min(1,max(0,noise.noise(Vector((p.x*2.3,p.z*1.7,3)))*.6+.5+.22*noise.noise(Vector((p.x*9,p.z*9,1))))); up=min(1,max(0,(p.z-z0b(o))/(z1x(o)-z0b(o)))); r=(.020+.052*h*h)*(.55+.6*up)*(.78 if o is w else 1.05)*random.uniform(.93,1.07)
            if h<.24+.22*(1-up): continue
            e=mb.elements.new(); e.co=(p.x,p.y*1.05-.006,p.z+r*.10); e.radius=r*1.5; cnt+=1
print('SNOW',cnt); bpy.context.view_layer.update()
m,N,L=mat('snow'); p=N['Principled BSDF']; p.inputs['Base Color'].default_value=(.90,.95,1,1); p.inputs['Roughness'].default_value=.62; p.inputs['Subsurface Weight'].default_value=.35; p.inputs['Subsurface Radius'].default_value=(.05,.07,.1); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=46; no.inputs['Detail'].default_value=6; bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.35; bu.inputs['Distance'].default_value=.012; L.new(no.outputs['Fac'],bu.inputs['Height']); L.new(bu.outputs[0],p.inputs['Normal']); mb.materials.append(m)
# ---- light: a cold sky, a low sun from the left, embers beneath
def area(loc,rot,size,power,c): l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=power; l.color=c; o=bpy.data.objects.new('a',l); col.objects.link(o); o.location=loc; d=Vector(rot)-Vector(loc); o.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); return o
area((-5.5,-6,6.5),(0,0,1.4),1.5,900,(1,.93,.80)); area((5,-7,3),(0,0,1),3,150,(.50,.70,1)); area((0,-2.6,-2.6),(0,0,.6),4,34,(1,.38,.10)); area((0,3.5,5),(0,0,1.4),6,420,(.74,.85,1))
wd=bpy.data.worlds.new('w'); S.world=wd; wd.use_nodes=True; wd.node_tree.nodes['Background'].inputs[0].default_value=(.40,.50,.72,1); wd.node_tree.nodes['Background'].inputs[1].default_value=.17
x0,x1,z0,z1=span(w); X=max(-x0,x1); za,zb=min(span(w)[2],span(t)[2]),max(span(w)[3],span(t)[3])
cd=bpy.data.cameras.new('c'); cd.type='PERSP'; cd.lens=85; co=bpy.data.objects.new('c',cd); col.objects.link(co); S.camera=co; cz=(za+zb)/2; fw=X*2+.5; fh=(zb-za)+.46; D=fw/(36/85); co.location=(0,-D,cz+.55); co.rotation_euler=((Vector((0,0,cz+.03))-co.location).to_track_quat('-Z','Y')).to_euler()
S.render.engine='CYCLES'; C=S.cycles; C.device='CPU'; C.samples=SAMP; C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=5; S.render.film_transparent=True; S.render.resolution_x=W; S.render.resolution_y=int(W*fh/fw); S.view_settings.view_transform='Standard'; S.view_settings.exposure=.0; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.render.filepath=OUT; S.render.threads_mode='AUTO'
bpy.ops.render.render(write_still=True)
