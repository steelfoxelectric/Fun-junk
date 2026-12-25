# Slims one of the owner's sculpted things for the game: the rifle, the burnt bear, the wagon.
# Run: python slim_prop.py rifle|burnt|wagon in.glb out.glb [hd]   (needs bpy, numpy, pillow), then gltfpack -cc -kn -km
# The wagon comes as one closed shell with painted windows. This cuts the front side windows and the windscreen out (they become glass), makes the hatch its own piece, and lifts thin copies off the skin for the door lettering and the lamps.
import bpy,bmesh,sys,math,os,numpy as np
from mathutils import Matrix,Vector
from PIL import Image,ImageFilter
HD=sys.argv[-1]=='hd';kind,src,out=(sys.argv[:-1] if HD else sys.argv)[-3:]
K=dict(rifle=dict(tris=9000,tex=1024,hd=30000),burnt=dict(tris=15000,tex=1024,hd=46000),wagon=dict(tris=26000,tex=2048,hd=26000))[kind];TEX=2048 if HD else K['tex'];TRIS=K['hd'] if HD else K['tris']
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
o=[x for x in bpy.data.objects if x.type=='MESH'][0]
def only(q):
    bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=q;q.select_set(True)
def crop(q,z):
    bm=bmesh.new();bm.from_mesh(q.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<z],context='VERTS');bm.to_mesh(q.data);bm.free()
only(o);bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM');bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-5);bpy.ops.mesh.customdata_custom_splitnormals_clear();bpy.ops.object.mode_set(mode='OBJECT')
C=np.array([v.co[:] for v in o.data.vertices]);lo,hi=C.min(0),C.max(0);T,R,S=Matrix.Translation,Matrix.Rotation,lambda s:Matrix.Scale(s,4)
# blender's axes: x, -z of the game, y of the game
if kind=='wagon':o.data.transform(T((.015,0,0))@R(-math.pi/2,4,'Z')@S(5.17/(hi[1]-lo[1]))@T((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])))
if kind=='rifle':o.data.transform(T((0,-.1225,0))@R(-math.pi/2,4,'Z')@S(1.355/(hi[0]-lo[0]))@T((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2]-.232))) # muzzle at z .8, the barrel at y .02
if kind=='burnt':o.data.transform(S(1.1)@T((0,0,-lo[2])));crop(o,.40) # his legs are always behind the door
def slim(q,n):
    only(q);k=len(q.data.polygons);h=bpy.data.objects.new('high',q.data.copy());bpy.context.collection.objects.link(h)
    for f in h.data.polygons:f.use_smooth=True
    if k>n:m=q.modifiers.new('d','DECIMATE');m.ratio=n/k;bpy.ops.object.modifier_apply(modifier='d')
    m=q.modifiers.new('t','TRIANGULATE');bpy.ops.object.modifier_apply(modifier='t');bpy.ops.object.shade_smooth()
    m=q.modifiers.new('n','DATA_TRANSFER');m.object=h;m.use_loop_data=True;m.data_types_loops={'CUSTOM_NORMAL'};m.loop_mapping='POLYINTERP_NEAREST';bpy.ops.object.modifier_apply(modifier='n');bpy.data.objects.remove(h) # the smooth shading of the full model
parts=[o];o.name=o.data.name=kind
if kind=='wagon':
    bm=bmesh.new();bm.from_mesh(o.data)
    # no maker's badges: press the round ones on the nose and the hatch flat and give them the paint next to them
    uv=bm.loops.layers.uv[0]
    for sx,y0,z0,r in((1,0,.79,.125),(-1,.03,1.126,.105)):
        d=lambda c:math.hypot(c.y-y0,c.z-z0);V=[v for v in bm.verts if v.co.x*sx>2 and d(v.co)<r*1.6];R=[v for v in V if d(v.co)>r and v.normal.x*sx>.2];q=lambda v:[1,v.co.y-y0,v.co.z-z0,(v.co.y-y0)**2,(v.co.z-z0)**2]
        k=np.linalg.lstsq(np.array([q(v) for v in R]),np.array([v.co.x for v in R]),rcond=None)[0];I={v for v in V if d(v.co)<=r}
        for v in I:v.co.x=float(np.dot(k,q(v)))
        ring=[f for f in {f for v in R for f in v.link_faces} if not any(v in I for v in f.verts)]
        for f in {f for v in I for f in v.link_faces}:
            c=f.calc_center_median();n=min(ring,key=lambda g:(g.calc_center_median()-c).length+3*abs(g.calc_center_median().z-c.z));t=n.loops[0][uv].uv.copy()
            for l in f.loops:l[uv].uv=t
        print('badge',len(R),len(I))
    bm.normal_update()
    # cut the skin along a convex outline drawn in two of the axes; returns the faces inside it
    def cut(poly,ax,ok):
        a,b=ax;c=(sum(p[0] for p in poly)/len(poly),sum(p[1] for p in poly)/len(poly));L=[]
        for i in range(len(poly)):
            p,q=poly[i],poly[(i+1)%len(poly)];n=[0,0,0];n[a]=q[1]-p[1];n[b]=-(q[0]-p[0])
            if n[a]*(c[0]-p[0])+n[b]*(c[1]-p[1])>0:n=[-v for v in n]
            P=[0,0,0];P[a],P[b]=p;L.append((Vector(P),Vector(n).normalized()))
        bm.faces.ensure_lookup_table();F=[f for f in bm.faces if ok(f) and all((f.calc_center_median()-P).dot(n)<.12 for P,n in L)]
        for P,n in L:
            g=set(F)|{e for f in F for e in f.edges}|{v for f in F for v in f.verts};r=bmesh.ops.bisect_plane(bm,geom=list(g),plane_co=P,plane_no=n,dist=1e-6)
            F=[x for x in r['geom'] if isinstance(x,bmesh.types.BMFace)]
        return[f for f in F if f.is_valid and all((f.calc_center_median()-P).dot(n)<1e-5 for P,n in L)]
    def lift(faces,name,keep,off=0):
        r=bmesh.ops.duplicate(bm,geom=list(set(faces)|{e for f in faces for e in f.edges}|{v for f in faces for v in f.verts}))['geom'];nb=bmesh.new();me=bpy.data.meshes.new(name);V={}
        uv0=bm.loops.layers.uv[0];uv1=nb.loops.layers.uv.new('UVMap')
        for f in(x for x in r if isinstance(x,bmesh.types.BMFace)):
            for v in f.verts:
                if v not in V:V[v]=nb.verts.new(v.co)
            try:g=nb.faces.new([V[v] for v in f.verts])
            except ValueError:continue
            for l0,l1 in zip(f.loops,g.loops):l1[uv1].uv=l0[uv0].uv
        bmesh.ops.delete(bm,geom=[x for x in r if isinstance(x,bmesh.types.BMVert)],context='VERTS')
        if not keep:bmesh.ops.delete(bm,geom=faces,context='FACES')
        nb.normal_update()
        if off:
            for v in nb.verts:v.co+=v.normal*off
        nb.to_mesh(me);nb.free();q=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(q);parts.append(q);return q
    glass=[]
    for s in(-1,1):glass+=cut([(-.2,1.645),(-.155,1.235),(.62,1.195),(.80,1.34),(.80,1.385),(.35,1.55),(0,1.63)],(0,2),lambda f,s=s:f.calc_center_median().y*s>.55 and abs(f.calc_center_median().y)<1.0 and f.normal.y*s>.4)
    glass=[f for f in glass if f.is_valid]
    glass+=cut([(-.80,1.235),(.80,1.235),(.70,1.60),(-.70,1.60)],(1,2),lambda f:f.calc_center_median().x>.42 and f.normal.x>.15 and f.normal.z>.2)
    lift(glass,'glass',False)
    lid=cut([(-.60,.725),(.60,.725),(.70,.86),(.70,1.26),(.63,1.53),(-.63,1.53),(-.70,1.26),(-.70,.86)],(1,2),lambda f:f.calc_center_median().x<-1.95 and f.normal.x<.35)
    lift(lid,'lid',False)
    ds=[]
    for s in(-1,1):
        q=lift(cut([(-.98,.47),(.92,.47),(.92,.985),(-.98,.985)],(0,2),lambda f,s=s:f.calc_center_median().y*s>.8 and f.normal.y*s>.3),'sign'+'LR'[s<0],True,.004);uv=q.data.uv_layers[0].data
        for l in q.data.loops:
            c=q.data.vertices[l.vertex_index].co;u=(c.x+.98)/1.9;uv[l.index].uv=(u if s<0 else 1-u,(c.z-.47)/.515)
    front=[];back=[]
    for s in(-1,1):
        front+=[f for f in cut([(s*.55,.75),(s*.90,.80),(s*.97,1.0),(s*.88,1.0),(s*.68,.90)],(1,2),lambda f:f.calc_center_median().x>1.7 and f.normal.x>.1)]
        back+=[f for f in cut([(s*.70,.93),(s*.88,.93),(s*.93,1.14),(s*.79,1.34),(s*.72,1.34)],(1,2),lambda f:f.calc_center_median().x<-1.9 and f.normal.x<-.1)]
    lift([f for f in front if f.is_valid],'lampF',True,.004);lift([f for f in back if f.is_valid],'lampR',True,.004)
    bm.to_mesh(o.data);bm.free()
    for q in parts[1:]:print(q.name,len(q.data.polygons),[tuple(round(f(v.co[i] for v in q.data.vertices),2) for f in(min,max)) for i in range(3)])
    for q in parts[1:]:slim(q,{'glass':900,'lid':2500}.get(q.name,350))
slim(o,TRIS)
if kind=='wagon': # a rough copy just under the skin: the dark inside, and what throws the shadow
    q=bpy.data.objects.new('lining',o.data.copy());bpy.context.collection.objects.link(q);slim(q,4000);parts.append(q)
    for v in q.data.vertices:v.co-=v.normal*.012
# pictures
P={('mr' if 'rough' in i.name.lower() or 'metal' in i.name.lower() else 'n' if 'normal' in i.name.lower() else 'c'):i for i in bpy.data.images if i.size[0]};print({k:(i.name,i.size[:]) for k,i in P.items()});base=os.path.splitext(out)[0]
def px(i):a=np.empty(i.size[0]*i.size[1]*4,'f4');i.pixels.foreach_get(a);return Image.fromarray((a.reshape(i.size[1],i.size[0],4)[::-1,:,:3]*255).clip(0,255).astype('u1'))
col=px(P['c']);ems=None
if kind!='wagon':
    a=np.asarray(col.resize((TEX,TEX),Image.LANCZOS)).astype(float);r,g,b=a[...,0],a[...,1],a[...,2]
    k=np.clip((np.minimum(g,b)-r-18)/60,0,1)*np.clip((b-80)/60,0,1) if kind=='rifle' else np.clip((r-1.9*np.maximum(g,b)-60)/60,0,1)
    if kind=='burnt': # only the lens: the scorch marks are red-brown too
        k*=(r>135)
    ems=Image.fromarray((a*k[...,None]).astype('u1')).resize((TEX//2,TEX//2),Image.LANCZOS)
mt=bpy.data.materials.new(kind);mt.use_nodes=True;nt=mt.node_tree;bs=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0];bs.inputs['Roughness'].default_value=.95 if kind=='burnt' else .5;mt.use_backface_culling=True
def tex(im,name,size,ql,cs):
    f=base+name+'.jpg';im.resize((size,size),Image.LANCZOS).save(f,quality=ql);t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f);t.image.colorspace_settings.name=cs;return t.outputs[0]
nt.links.new(tex(col,'.c',TEX,86,'sRGB'),bs.inputs['Base Color'])
nm=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(tex(px(P['n']),'.n',TEX if HD else TEX//2 if kind=='wagon' else TEX,84,'Non-Color'),nm.inputs['Color']);nt.links.new(nm.outputs[0],bs.inputs['Normal'])
if kind!='burnt':
    sp=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(tex(px(P['mr']),'.mr',TEX//2,80,'Non-Color'),sp.inputs[0]);nt.links.new(sp.outputs[1],bs.inputs['Roughness']);nt.links.new(sp.outputs[2],bs.inputs['Metallic'])
if ems:nt.links.new(tex(ems,'.e',TEX//2,84,'sRGB'),bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=1
for q in parts:q.data.materials.clear();q.data.materials.append(mt)
bpy.ops.object.select_all(action='DESELECT')
for q in parts:q.select_set(True)
bpy.ops.export_scene.gltf(filepath=out,use_selection=True,export_format='GLB',export_image_format='AUTO');print('tris',{q.name:len(q.data.polygons) for q in parts})
