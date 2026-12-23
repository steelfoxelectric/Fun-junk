# Sculpts the fox and the bear (low-poly, baked shading) and writes ../models.js.
# Run: pip install bpy numpy, then: python build_models.py
# Space matches the game: y up, +z forward. Each part is relative to the group it hangs from in index.html.
import bpy,math,base64,os,struct,sys
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
bpy.ops.wm.read_factory_settings(use_empty=True)
def rgb(h):return tuple(int(h[i:i+2],16) for i in(1,3,5))
def sph(c,r,s=16,n=10):
    r=r if hasattr(r,'__len__') else (r,)*3;v=[];f=[]
    for i in range(n+1):
        a=math.pi*i/n;q=max(math.sin(a),1e-3)
        for j in range(s):
            b=2*math.pi*j/s;v.append(V((c[0]+r[0]*q*math.cos(b),c[1]+r[1]*math.cos(a),c[2]-r[2]*q*math.sin(b))))
    for i in range(n):
        for j in range(s):f.append((i*s+j,(i+1)*s+j,(i+1)*s+(j+1)%s,i*s+(j+1)%s))
    f+= [tuple(range(s)),tuple(reversed(range(n*s,n*s+s)))]
    return v,f
def cat(ps,n):
    P=[V(ps[0])]+[V(p) for p in ps]+[V(ps[-1])];o=[]
    for i in range(1,len(P)-2):
        for k in range(n):
            t=k/n;a,b,c,d=P[i-1:i+3];o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return o+[P[-1]]
def chain(ps,rs,n=8,sq=(1,1,1)):
    v=[];f=[]
    for p,r in zip(cat(ps,n),[x.x for x in cat([(r,0,0) for r in rs],n)]):
        r=max(r,.012);a,b=sph(p,(r*sq[0],r*sq[1],r*sq[2]),12,8);k=len(v);v+=a;f+=[tuple(i+k for i in q) for q in b]
    return v,f
def tube(ps,r,n=3,seg=5):
    q=cat(ps,n);v=[];f=[]
    for i,p in enumerate(q):
        d=(q[min(i+1,len(q)-1)]-q[max(i-1,0)]).normalized();R=d.to_track_quat('Z','Y').to_matrix()
        v+=[p+R@V((r*math.cos(2*math.pi*j/seg),r*math.sin(2*math.pi*j/seg),0)) for j in range(seg)]
    for i in range(len(q)-1):f+=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for j in range(seg)]
    return v,f
def box(c,s,rot=(0,0,0),bev=.012):
    from mathutils import Euler
    x,y,z=[a/2 for a in s];m=bpy.data.meshes.new('b');m.from_pydata([(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)],[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
    o=bpy.data.objects.new('b',m);bpy.context.scene.collection.objects.link(o)
    if bev:q=o.modifiers.new('b','BEVEL');q.width=min(bev,min(s)*.4);q.segments=1
    return finish(o,lambda p:p,Euler(rot).to_matrix(),V(c))
def cyl(c,r,h,axis,seg=10,r2=None):
    r2=r if r2 is None else r2;R=V(axis).to_track_quat('Z','Y').to_matrix();c=V(c)
    v=[c+R@V((a*math.cos(2*math.pi*(i+.5)/seg),a*math.sin(2*math.pi*(i+.5)/seg),z)) for a,z in((r,-h/2),(r2,h/2)) for i in range(seg)]
    return v,[(i,(i+1)%seg,(i+1)%seg+seg,i+seg) for i in range(seg)]+[tuple(reversed(range(seg))),tuple(range(seg,2*seg))]
def ring(rx,rz,y,h,t,seg=18,cz=0,tilt=0):
    v=[];f=[]
    for i in range(seg):
        a=2*math.pi*i/seg
        for k,(d,e) in enumerate(((0,-h/2),(t,-h/2),(t,h/2),(0,h/2))):v.append(V(((rx+d)*math.cos(a),y+e+tilt*math.sin(a),cz+(rz+d)*math.sin(a))))
    for i in range(seg):
        for k in range(4):f.append((i*4+k,i*4+(k+1)%4,((i+1)%seg)*4+(k+1)%4,((i+1)%seg)*4+k))
    return v,f
def finish(o,_,R=None,c=None):
    dg=bpy.context.evaluated_depsgraph_get();dg.update();m=bpy.data.meshes.new_from_object(o.evaluated_get(dg));v=[(R@x.co+c) if R else x.co.copy() for x in m.vertices];f=[tuple(p.vertices) for p in m.polygons];bpy.data.objects.remove(o);return v,f
def tris(v,f,color):
    o=[]
    for q in f:
        for i in range(1,len(q)-1):o.append((v[q[0]],v[q[i]],v[q[i+1]],color))
    return o
def sculpt(parts,goal,vox=.016,smooth=3):
    av=[];af=[];own=[]
    for c,(v,f) in parts:
        k=len(av);av+=v;af+=[tuple(i+k for i in q) for q in f];own+=[c]*len(f)
    m=bpy.data.meshes.new('s');m.from_pydata([tuple(x) for x in av],[],af);o=bpy.data.objects.new('s',m);bpy.context.scene.collection.objects.link(o)
    bv=BVHTree.FromPolygons(av,af)
    for t,k in(('REMESH',dict(mode='VOXEL',voxel_size=vox)),('SMOOTH',dict(factor=.5,iterations=smooth)),('DECIMATE',None)):
        if t=='DECIMATE':
            dg=bpy.context.evaluated_depsgraph_get();dg.update();e=o.evaluated_get(dg);k=dict(ratio=min(1,goal/(2*len(e.data.polygons))))
        q=o.modifiers.new('m',t)
        for a,b in k.items():setattr(q,a,b)
    v,f=finish(o,None);out=[]
    for a,b,c,_ in tris(v,f,0):out.append((a,b,c,own[bv.find_nearest((a+b+c)/3)[2]]))
    return out
def hard(l):
    o=[]
    for c,(v,f) in l:
        T=tris(v,f,c)
        if sum(a.dot(b.cross(d)) for a,b,d in((t[0]-v[0],t[1]-v[0],t[2]-v[0]) for t in T))<0:T=[(a,d,b,k) for a,b,d,k in T] # face outward
        o+=T
    return o
RUS,RUD,CRM,BLK,PNT,VST,VS2,STR,GLV,MET=map(rgb,('#d2601f','#a8430f','#f3e2c4','#17151a','#3b4048','#46533a','#5d6b4b','#23262b','#33302e','#8d979e'))
GLO=(255,0,255) # marker: goes in the glowing mesh
P={}
S=(1,-1)
# ---- fox head (group at 0,1.1,.02) ----
h=[(RUS,sph((0,.1,0),(.3,.265,.275),20,14)),(RUS,chain([(0,.05,.18),(0,.03,.4)],[.135,.062])),(CRM,chain([(0,-.055,.16),(0,-.035,.37)],[.13,.058])),(RUS,chain([(0,.32,.02),(.02,.45,.0)],[.08,.012])),(RUS,chain([(-.05,.3,.04),(-.08,.4,.03)],[.06,.012]))]
for s in S:
    h+=[(CRM,chain([(s*.17,-.04,.1),(s*.3,-.08,.03),(s*.41,-.07,-.07)],[.12,.085,.012])),(RUS,chain([(s*.24,.05,-.05),(s*.36,.02,-.14)],[.1,.012])),
        (RUS,chain([(s*.16,.27,-.02),(s*.235,.46,-.03),(s*.3,.68,-.07)],[.13,.09,.012],sq=(1,1,.6))),(BLK,chain([(s*.277,.6,-.055),(s*.305,.71,-.075)],[.052,.012],sq=(1,1,.65)))]
P['head']=sculpt(h,900)
g=[(BLK,sph((0,.06,.462),(.05,.04,.036),10,6))]
for s in S:
    g+=[((90,38,24),([V((s*.115,.31,.062)),V((s*.255,.32,.05)),V((s*.272,.56,-.0))],[(0,1,2),(2,1,0)])),
        ((250,246,235),sph((s*.115,.115,.225),(.072,.062,.045),12,8)),((40,150,150),sph((s*.106,.108,.262),(.036,.042,.016),10,6)),(BLK,sph((s*.104,.106,.275),(.02,.03,.01),8,6)),
        (RUD,box((s*.12,.178,.25),(.17,.045,.07),(.1,0,s*.36),.01)),
        (STR,cyl((s*.118,.31,.2),.1,.09,(s*.18,.62,1),10)),(MET,cyl((s*.127,.337,.244),.092,.022,(s*.18,.62,1),10)),(GLO,cyl((s*.13,.344,.254),.075,.016,(s*.18,.62,1),10)),
        ((255,250,240),cyl((s*.055,-.045,.4),.014,.05,(0,-1,.1),5,.002))]
g+=[(STR,box((0,.32,.24),(.07,.04,.05))),(STR,ring(.292,.268,.27,.075,.022,20,0,.05)),(MET,box((0,.225,-.29),(.1,.09,.03)))]
P['head']+=hard(g)
# ---- fox torso (group body) ----
P['body']=sculpt([(PNT,sph((0,.45,0),(.245,.13,.2))),(RUS,chain([(0,.5,0),(0,.95,.0)],[.2,.16])),(CRM,sph((0,.95,.09),(.13,.1,.12))),(VST,chain([(0,.56,0),(0,.72,.0),(0,.87,0)],[.245,.262,.215],sq=(1.05,.75,.9)))],420)
g=[(VS2,box((0,.79,.235),(.3,.15,.05),(-.1,0,0))),(STR,ring(.248,.205,.5,.07,.025)),(MET,box((0,.5,.235),(.1,.075,.03))),((214,98,34),box((.1,.81,.265),(.075,.06,.02),(-.1,0,0),.004)),
   (VS2,box((0,.74,-.27),(.34,.33,.15),(.05,0,0),.03)),(STR,box((0,.88,-.275),(.36,.09,.17),(.05,0,0),.02)),(MET,box((0,.62,-.355),(.2,.11,.03),(.05,0,0))),(GLO,box((-.115,.75,-.352),(.03,.17,.02),(.05,0,0),0)),(GLO,box((.115,.75,-.352),(.03,.17,.02),(.05,0,0),0)),(STR,cyl((.15,1.06,-.27),.009,.34,(0.05,1,-.12),6)),(GLO,sph((.158,1.235,-.29),.018,6,4))]
for x in(-.15,0,.15):g+=[(VS2,box((x,.625,.245-abs(x)*.25),(.115,.12,.075),(0,x*1.7,0))),(STR,box((x,.67,.257-abs(x)*.25),(.12,.045,.075),(0,x*1.7,0),.008))]
for s in S:g+=[(STR,tube([(s*.14,.8,.225),(s*.155,.95,.14),(s*.155,.98,-.02),(s*.14,.9,-.2)],.03)),(PNT,box((s*.27,.42,0),(.06,.14,.15),(0,0,s*-.1)))]
P['body']+=hard(g)
for n,s in(('armL',-1),('armR',1)):
    P[n]=sculpt([(RUS,chain([(s*-.1,.03,0),(s*.02,-.03,0),(s*.06,-.2,-.01),(s*.05,-.34,.05)],[.1,.1,.08,.065])),(GLV,chain([(s*.05,-.33,.05),(s*.045,-.42,.075)],[.075,.088])),(GLV,chain([(s*-.01,-.4,.1),(s*-.03,-.45,.14)],[.035,.028]))]+[(GLV,chain([(s*(.045+k),-.44,.08),(s*(.04+k),-.5,.105)],[.038,.026])) for k in(-.045,0,.045)],300,.013)+hard([(STR,ring(.074,.074,-.3,.05,.018,10,.04))])
    P[n]=[(a+V((0,0,0)),b,c,d) for a,b,c,d in P[n]]
for n,s in(('legL',-1),('legR',1)):
    P[n]=sculpt([(PNT,chain([(0,.08,0),(s*.02,-.1,.01),(s*.01,-.25,0)],[.135,.12,.095])),(BLK,chain([(0,-.24,0),(0,-.31,0)],[.095,.09])),(BLK,chain([(0,-.335,-.01),(0,-.335,.14)],[.082,.088],sq=(1,.8,1)))],200,.014)+hard([(STR,ring(.1,.1,-.235,.045,.015,10)),(VS2,box((s*.125,-.05,0),(.05,.13,.12)))])
t=[(RUS,chain([(0,-.02,.02),(0,-.1,-.2),(0,.02,-.48),(0,.3,-.66),(0,.5,-.68)],[.07,.13,.205,.2,.15],10)),(CRM,chain([(0,.46,-.69),(0,.66,-.66),(0,.86,-.54)],[.165,.12,.012],8))]
for a,b,r,c in(((.1,.1,-.6),(.23,.32,-.72),.1,RUS),((-.1,.0,-.52),(-.25,.2,-.66),.1,RUS),((0,.2,-.72),(.03,.42,-.95),.1,RUS),((.06,.5,-.7),(.19,.7,-.76),.08,CRM),((-.06,.52,-.7),(-.17,.74,-.68),.08,CRM)):t.append((c,chain([a,b],[r,.012],6)))
P['tail']=sculpt(t,520)
# ---- bear: recalled smart toy (group gg, head group at 0,1.5,.04) ----
FUR,FU2,FLT,GRN,GRD,STI=map(rgb,('#a06a42','#c59a63','#e0bd8a','#4c6e35','#2e4322','#1a1210'))
RED,CYA,YEL=(214,52,44),(40,170,215),(236,196,44)
P['bbody']=sculpt([(FUR,sph((0,.78,0),(.5,.5,.45),20,14)),(FLT,sph((0,.66,.2),(.34,.33,.28))),(GRN,chain([(0,.86,0),(0,1.12,0)],[.52,.36],sq=(1,.6,.92)))],560,.024)
g=[(STI,ring(.5,.455,.62,.1,.03,20)),(MET,box((0,.62,.49),(.16,.13,.04))),(YEL,box((.24,1.0,.41),(.16,.13,.05),(-.5,0,-.1))),(GRD,box((-.22,.95,.43),(.2,.17,.07),(-.4,0,.1))),(FU2,box((-.17,.42,.4),(.19,.19,.04),(.35,-.2,.2))),(MET,box((0,.86,-.47),(.34,.3,.08),(.1,0,0))),(GLO,box((-.07,.9,-.517),(.06,.06,.02),(.1,0,0),0)),
   (RED,tube([(.1,.8,-.5),(.3,.68,-.52),(.42,.86,-.36)],.018)),(CYA,tube([(.05,.78,-.5),(.2,.56,-.54),(.44,.7,-.32)],.018)),(YEL,tube([(-.1,.8,-.5),(-.28,.6,-.52),(-.42,.8,-.34)],.018))]
P['bbody']+=hard(g)
h=[(FUR,sph((0,.02,0),(.42,.36,.37),20,14)),(FLT,sph((0,-.09,.29),(.2,.145,.17)))]
for s in S:h+=[(FUR,sph((s*.33,.29,-.02),(.155,.155,.09))),(FLT,sph((s*.33,.29,.045),(.09,.09,.05)))]
P['bhead']=sculpt(h,620,.022)
g=[(STI,sph((0,-.03,.455),(.065,.045,.04),10,6)),(STI,tube([(0,-.08,.45),(0,-.14,.435),(.08,-.18,.4)],.011)),(STI,tube([(0,-.14,.435),(-.08,-.17,.405)],.011)),
   (STI,cyl((.155,.08,.33),.115,.05,(.3,.1,1),12)),(STI,cyl((-.155,.08,.34),.085,.04,(-.3,.1,1),10)),(FLT,box((-.165,.08,.365),(.11,.022,.02),(0,.3,.7),0)),(FLT,box((-.165,.08,.365),(.11,.022,.02),(0,.3,-.7),0)),
   (FU2,box((-.1,.255,.27),(.2,.15,.05),(-.75,0,.1))),(GRN,cyl((0,.35,-.03),.31,.12,(0,1,-.08),14,.25)),(GRD,box((0,.275,.3),(.4,.035,.24),(.3,0,0))),(YEL,box((0,.345,.268),(.08,.07,.03))),
   (RED,tube([(.3,.1,-.2),(.45,.2,-.24),(.4,.38,-.2)],.017)),(CYA,tube([(-.28,.05,-.24),(-.42,-.1,-.27),(-.34,-.22,-.2)],.017))]
P['bhead']+=hard(g)
for n,s in(('barmL',-1),('barmR',1)):P[n]=sculpt([(GRN,sph((0,0,0),(.17,.16,.17))),(FUR,chain([(0,-.05,0),(s*.05,-.26,.02),(s*.02,-.44,.07)],[.135,.13,.125])),(FLT,sph((s*.02,-.47,.13),(.075,.075,.06)))],180,.02)
for n,s in(('blegL',-1),('blegR',1)):P[n]=sculpt([(FUR,chain([(0,0,0),(0,-.3,0)],[.19,.17])),(FUR,chain([(0,-.38,-.02),(0,-.385,.13)],[.14,.15],sq=(1,.78,1))),(FLT,sph((0,-.37,.255),(.09,.075,.035)))],180,.02)
# ---- bake: soft occlusion per part + slight underside darkening, write ----
import random;random.seed(3)
dirs=[]
while len(dirs)<40:
    d=V((random.uniform(-1,1),random.uniform(-1,1),random.uniform(-1,1)))
    if .1<d.length<1:dirs.append(d.normalized())
SC=8000;out={}
tot=0
for n,T in P.items():
    vs=[p for t in T for p in t[:3]];bv=BVHTree.FromPolygons(vs,[(i*3,i*3+1,i*3+2) for i in range(len(T))])
    A={0:[bytearray(),bytearray()],1:[bytearray(),bytearray()]}
    for a,b,c,col in T:
        nn=(b-a).cross(c-a)
        if nn.length<1e-9:continue
        nn.normalize();m=(a+b+c)/3+nn*.006;glow=col==GLO;hit=tot_=0
        if not glow:
            for d in dirs:
                w=d.dot(nn)
                if w<=.05:continue
                tot_+=w;r=bv.ray_cast(m,d,.35)
                if r[0] is not None:hit+=w*(1-r[3]/.35)
        k=1 if glow else (1-.75*hit/max(tot_,1e-6))*(.9+.1*nn.y);col=(255,255,255) if glow else tuple(max(0,min(255,int(x*k+random.uniform(-4,4)))) for x in col)
        P_,C_=A[1 if glow else 0]
        for p in(a,b,c):P_+=struct.pack('<3h',*[max(-32767,min(32767,round(x*SC))) for x in p])
        C_+=bytes(col)
    out[n]=[[len(C)//3]+[base64.b64encode(bytes(x)).decode() for x in(Q,C)] if C else 0 for Q,C in(A[0],A[1])];tot+=len(T);print(n,len(T))
print('total',tot)
js='// Generated by tools/build_models.py - do not edit by hand.\n// part: [solid, glow], each [triangles, base64 int16 positions x%d, base64 rgb per triangle]\nexport const SCALE=%d;\nexport const PARTS={\n'%(SC,SC)+',\n'.join(n+':'+str(v).replace("'",'"') for n,v in out.items())+'\n};\n'
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','models.js');open(p,'w').write(js);print(len(js)//1024,'KB')
