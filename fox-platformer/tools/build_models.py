# Sculpts the fox and the bear (low-poly, baked shading) and writes ../models.js.
# Run: pip install bpy numpy, then: python build_models.py
# Space matches the game: y up, +z forward. Each part is relative to the group it hangs from in index.html.
import bpy,math,base64,os,struct,sys
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
bpy.ops.wm.read_factory_settings(use_empty=True)
class Col(tuple):m=6 # a colour that remembers what it is made of
def rgb(h,m=6):c=Col(int(h[i:i+2],16) for i in(1,3,5));c.m=m;return c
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
        if getattr(c,'m',6)==0:c=Col(c) # loose bits of hair colour are laces and lids, not fur
        T=tris(v,f,c)
        if sum(a.dot(b.cross(d)) for a,b,d in((t[0]-v[0],t[1]-v[0],t[2]-v[0]) for t in T))<0:T=[(a,d,b,k) for a,b,d,k in T] # face outward
        o+=T
    return o
# paint(T, f): recolour each triangle by where it is; dent(T, f): push the surface in or out
def paint(T,f):return [(a,b,c,f((a+b+c)/3,k) or k) for a,b,c,k in T]
def dent(T,f):
    N={}
    for a,b,c,_ in T:
        n=(b-a).cross(c-a)
        for q in(a,b,c):
            k=tuple(round(x,5) for x in q);N[k]=N.get(k,V((0,0,0)))+n
    m=lambda q:q+N[tuple(round(x,5) for x in q)].normalized()*f(q)
    return [(m(a),m(b),m(c),k) for a,b,c,k in T]
def mixc(a,b,k):k=max(0,min(1,k));c=Col(round(x+(y-x)*k) for x,y in zip(a,b));c.m=getattr(a,'m',6);return c
from mathutils import noise as _n
def ns(p,f,o=0):return _n.noise(p*f+V((o,o*1.7,o*.3)))
class Skin: # finds points on a finished sculpt, so stitches and rivets sit right on it
    def __init__(s,T,c=(0,0,0)):s.b=BVHTree.FromPolygons([p for t in T for p in t[:3]],[(i*3,i*3+1,i*3+2) for i in range(len(T))]);s.c=V(c)
    def at(s,p,lift=.004,c=None):
        c=V(c) if c else s.c;d=(V(p)-c).normalized();h=s.b.ray_cast(c+d*3,-d)
        if h[0] is None:return V(p),d
        n=h[1] if h[1].dot(d)>0 else -h[1];return h[0]+n*lift,n
    def seam(s,ps,col,gap=.045,w=.035,r=.0055,line=True,c=None,lift=.004,cross=False):
        q=[s.at(p,lift,c) for p in cat(ps,24)];L=[0]
        for i in range(1,len(q)):L.append(L[-1]+(q[i][0]-q[i-1][0]).length)
        o=[(STI,tube([x[0]-x[1]*lift*.6 for x in q[::4]]+[q[-1][0]],r*.8,2,4))] if line else [];d=gap*.5
        while d<L[-1]:
            i=next(i for i,x in enumerate(L) if x>=d);p,n=q[i];t=(q[i][0]-q[i-1][0]).normalized();u=n.cross(t).normalized()
            for z in((.35,-.35) if cross else (.18,)):
                a=u*w/2+t*w*z;o.append((col,tube([p-a-n*.006,p-a*.6+n*.007,p+a*.6+n*.007,p+a-n*.006],r,1,4)))
            d+=gap
        return o
RUS,RUD,CRM,BLK,PNT,VST,VS2,STR,GLV,MET=map(rgb,('#d2601f','#a8430f','#f3e2c4','#17151a','#3b4048','#46533a','#5d6b4b','#23262b','#33302e','#8d979e'))
# what each colour is made of: 0 hair, 1 plush, 2 cloth, 3 leather/rubber, 4 metal, 5 camo cloth, 6 smooth paint
for q,m in((RUS,0),(RUD,0),(CRM,0),(PNT,5),(VST,2),(VS2,2),(STR,3),(GLV,3),(BLK,3),(MET,4)):q.m=m
INK=rgb('#1b181d',0);GLO=(255,0,255) # marker: goes in the glowing mesh
P={}
S=(1,-1)
# ---- fox head (group at 0,1.1,.02) ----
h=[(RUS,sph((0,.1,0),(.3,.265,.275),20,14)),(RUS,chain([(0,.05,.18),(0,.03,.4)],[.135,.062])),(CRM,chain([(0,-.055,.16),(0,-.035,.37)],[.13,.058])),(RUS,chain([(0,.32,.02),(.02,.45,.0)],[.08,.012])),(RUS,chain([(-.05,.3,.04),(-.08,.4,.03)],[.06,.012]))]
for s in S:
    h+=[(CRM,chain([(s*.17,-.04,.1),(s*.3,-.08,.03),(s*.41,-.07,-.07)],[.12,.085,.012])),(RUS,chain([(s*.24,.05,-.05),(s*.36,.02,-.14)],[.1,.012])),
        (RUS,chain([(s*.16,.27,-.02),(s*.235,.46,-.03),(s*.3,.68,-.07)],[.13,.09,.012],sq=(1,1,.6))),(INK,chain([(s*.277,.6,-.055),(s*.305,.71,-.075)],[.052,.012],sq=(1,1,.65)))]
    for a,b,r in(((.2,-.02,.08),(.4,.03,-.02),.075),((.18,-.1,.1),(.36,-.17,.0),.075),((.12,-.14,.12),(.22,-.25,.05),.06)):h.append((CRM,chain([(s*a[0],a[1],a[2]),(s*b[0],b[1],b[2])],[r,.01],7)))
    h+=[(CRM,chain([(s*.15,.3,.045),(s*.2,.42,.03)],[.04,.008],6)),(CRM,chain([(s*.19,.3,.04),(s*.245,.4,.02)],[.035,.008],6)),(RUD,chain([(s*.2,.12,-.12),(s*.3,.13,-.24)],[.08,.01],7)),(RUD,chain([(s*.12,-.02,-.2),(s*.18,-.09,-.31)],[.08,.01],7))]
h+=[(CRM,chain([(0,-.1,.3),(0,-.17,.31)],[.05,.012],6)),(RUD,chain([(0,.15,.27),(0,.1,.42)],[.05,.03],8))]
for s in S:h+=[(RUD,chain([(s*.045,.148,.262),(s*.12,.186,.26),(s*.2,.198,.2)],[.026,.032,.018],6))]
P['head']=sculpt(h,4400,.0095,2)
def fur(p,k):
    if k not in(RUS,RUD,CRM):return
    k=k if k!=RUD else rgb('#8f370b',0)
    v=ns(p,9)*.5+ns(p,26,4)*.3
    if k==CRM:return mixc(CRM,(196,170,132),.25+v*.9)
    return mixc(k,(122,42,8) if v<0 else (246,138,48),abs(v)*1.1)
def face(p,k):
    c=fur(p,k) or k
    if k in(RUS,RUD):
        x=abs(p.x);z=p.z
        if z>.12 and p.y<.2:
            t=abs(x-(.05+max(0,.36-z)*.25)) # dark tear line from the eye down the muzzle
            if p.y<.1 and z<.4 and t<.017:c=mixc(c,(46,20,14),.85*(1-t/.017)+.1)
            if x<.032 and p.y>.04:c=mixc(c,(250,176,96),.5*(1-x/.032)) # lighter blaze down the nose
        if p.y>.2 and x>.1:c=mixc(c,(96,36,12),(p.y-.3)*1.1) # ears darken to the tip
        if z<-.1:c=mixc(c,(140,52,12),.35)
    return c
P['head']=paint(P['head'],face)
g=[(BLK,sph((0,.06,.462),(.05,.04,.036),10,6))]
for s in S:
    g+=[((90,38,24),([V((s*.115,.31,.062)),V((s*.255,.32,.05)),V((s*.272,.56,-.0))],[(0,1,2),(2,1,0)])),
        (BLK,tube([(s*.05,.13,.258),(s*.09,.166,.274),(s*.14,.17,.262),(s*.185,.135,.225)],.011,4,6)),(RUD,tube([(s*.06,.078,.262),(s*.115,.056,.262),(s*.17,.085,.235)],.012,4,6)),
        (STR,cyl((s*.12,.318,.213),.1,.12,(s*.18,.62,1),20)),(MET,cyl((s*.132,.355,.273),.096,.024,(s*.18,.62,1),20)),(BLK,cyl((s*.1345,.3605,.2815),.082,.012,(s*.18,.62,1),20)),(GLO,cyl((s*.136,.364,.287),.07,.012,(s*.18,.62,1),20)),(MET,box((s*.235,.3,.17),(.03,.05,.06),(0,s*.7,0))),(STR,box((s*.262,.268,-.1),(.02,.095,.05),(0,s*.3,0),.004)),
        ((255,250,240),cyl((s*.055,-.045,.4),.014,.05,(0,-1,.1),5,.002))]
for s in S:
    for k in(-1,0,1):g.append((BLK,tube([(s*.075,-.005+k*.014,.37),(s*.17,.01+k*.035,.38),(s*.27,.0+k*.06,.34)],.0028,3,4)))
g+=[(BLK,tube([(0,.03,.468),(0,-.01,.455),(s*0+.05,-.045,.43),(.11,-.04,.35)],.006,3,5)),(BLK,tube([(0,-.01,.455),(-.05,-.035,.43),(-.12,-.01,.34)],.006,3,5)),
    (CRM,tube([(-.2,.21,.215),(-.215,.12,.225),(-.2,.03,.235)],.007,3,5)),(CRM,tube([(-.235,.15,.2),(-.185,.13,.245)],.005,2,5))]
g+=[(STR,box((0,.32,.24),(.07,.04,.05))),(STR,ring(.292,.268,.27,.075,.022,20,0,.05)),(MET,box((0,.225,-.29),(.1,.09,.03)))]
P['head']+=hard(g)
# ---- fox torso (group body) ----
P['body']=sculpt([(PNT,sph((0,.45,0),(.245,.13,.2))),(RUS,chain([(0,.5,0),(0,.95,.0)],[.2,.16])),(CRM,sph((0,.95,.09),(.13,.1,.12))),(VST,chain([(0,.56,0),(0,.72,.0),(0,.87,0)],[.245,.262,.215],sq=(1.05,.75,.9)))]+[(CRM,chain([(x,1.0,.12),(x*1.5,.88-abs(x)*.3,.235)],[.065,.01],7)) for x in(-.11,-.055,0,.055,.11)]+[(RUS,chain([(x,1.0,-.08),(x*1.5,.93,-.2)],[.07,.01],7)) for x in(-.1,0,.1)],2100,.0105,2)
P['body']=paint(P['body'],fur)
g=[(VS2,box((0,.79,.235),(.3,.15,.05),(-.1,0,0))),(STR,ring(.248,.205,.5,.07,.025)),(MET,box((0,.5,.235),(.1,.075,.03))),((214,98,34),box((.1,.81,.265),(.075,.06,.02),(-.1,0,0),.004)),
   (VS2,box((0,.74,-.27),(.34,.33,.15),(.05,0,0),.03)),(STR,box((0,.88,-.275),(.36,.09,.17),(.05,0,0),.02)),(MET,box((0,.62,-.355),(.2,.11,.03),(.05,0,0))),(GLO,box((-.115,.75,-.352),(.03,.17,.02),(.05,0,0),0)),(GLO,box((.115,.75,-.352),(.03,.17,.02),(.05,0,0),0)),(STR,cyl((.15,1.06,-.27),.009,.34,(0.05,1,-.12),6)),(GLO,sph((.158,1.235,-.29),.018,6,4))]
for x in(-.15,0,.15):g+=[(VS2,box((x,.625,.245-abs(x)*.25),(.115,.12,.075),(0,x*1.7,0))),(STR,box((x,.67,.257-abs(x)*.25),(.12,.045,.075),(0,x*1.7,0),.008))]
for s in S:g+=[(STR,tube([(s*.14,.8,.225),(s*.155,.95,.14),(s*.155,.98,-.02),(s*.14,.9,-.2)],.03)),(PNT,box((s*.27,.42,0),(.06,.14,.15),(0,0,s*-.1)))]
T0=[(.2,.93,.12),(.1,.82,.252),(-.05,.68,.278),(-.2,.56,.18)]
g+=[(STR,tube(T0,.026,5,6)),(STR,tube([(.2,.93,.12),(.17,.9,-.12),(0,.75,-.24),(-.2,.56,-.1)],.024,4,6))]
for i,(x,y,z) in enumerate(((.125,.86,.24),(.055,.79,.29),(-.02,.715,.305),(-.1,.645,.28))):
    if i:continue
for x,y,z in((.14,.865,.235),(.185,.79,.205),(-.2,.7,.19)):
    g+=[((196,150,32),sph((x,y,z),(.034,.042,.034),8,7)),((62,122,48),cyl((x,y+.052,z),.022,.035,(0,1,0),6,.004)),((120,86,16),ring(.03,.03,y,.006,.006,8,z)) if x==99 else (MET,box((x+.02,y+.045,z+.01),(.012,.025,.008),(0,0,.4),0))]
for x in(-.15,0,.15):g+=[(MET,cyl((x,.655,.323-abs(x)*.26),.009,.012,(x*1.7,0,1),8))]
for x in(-.06,.06):g+=[(STR,box((x-.0,.79,.266),(.012,.13,.01),(-.1,0,0),0))]
g+=[(MET,tube([(-.07,1.0,.2),(-.035,.93,.265),(0,.905,.275),(.035,.93,.265),(.07,1.0,.2)],.005,4,5)),(MET,box((-.008,.878,.283),(.035,.05,.007),(-.1,0,.15),.003)),(MET,box((.016,.872,.279),(.035,.05,.007),(-.1,0,-.2),.003)),
    (STR,box((0,.5,.256),(.07,.045,.012),(0,0,0),.004)),(MET,cyl((.2,.5,.13),.02,.02,(1,0,.8),8)),(RUD,box((-.06,.505,.225),(.02,.085,.02),(0,0,0),0))]
for y in(.7,.74,.78):g+=[(BLK,box((0,y,-.353),(.13,.014,.012),(.05,0,0),0))]
for x in(-.13,.13):g+=[(STR,box((x*1.0,.6,-.348),(.025,.1,.02),(.05,0,0),.003)),(MET,box((x,.655,-.352),(.035,.025,.015),(.05,0,0),.003))]
g+=[((210,60,40),tube([(.16,.84,-.3),(.23,.78,-.28),(.22,.66,-.27),(.16,.63,-.3)],.01,3,5)),((40,170,215),tube([(.16,.8,-.31),(.25,.74,-.27),(.2,.62,-.28)],.008,3,5))]
P['body']+=hard(g)
for n,s in(('armL',-1),('armR',1)):
    P[n]=sculpt([(RUS,chain([(s*-.1,.03,0),(s*.02,-.03,0),(s*.06,-.2,-.01),(s*.05,-.34,.05)],[.1,.1,.08,.065])),(GLV,chain([(s*.05,-.33,.05),(s*.045,-.42,.075)],[.075,.088])),(GLV,chain([(s*-.01,-.4,.1),(s*-.03,-.45,.14)],[.035,.028]))]+[(GLV,chain([(s*(.045+k),-.44,.08),(s*(.04+k),-.5,.105)],[.038,.026])) for k in(-.045,0,.045)]+[(RUS,chain([(s*.05,-.2,-.04),(s*.075,-.265,-.13)],[.06,.008],6)),(RUD,chain([(s*.08,-.14,-.03),(s*.13,-.21,-.09)],[.05,.008],6))],1150,.0085,2)+hard([(STR,ring(.074,.074,-.3,.05,.018,16,.04)),(MET,ring(.09,.09,-.318,.008,.005,16,.04)),(VS2,sph((s*.015,.02,0),(.118,.08,.118),14,10)),(STR,ring(.105,.105,.02,.018,.012,16)),(MET,sph((s*.045,.095,.0),.012,6,5))]+[(MET,box((s*(.045+k),-.415,.135),(.03,.022,.02),(.5,0,0),.005)) for k in(-.042,0,.042)]+([(BLK,box((s*.11,-.3,.075),(.06,.075,.1),(0,s*.5,0),.008)),(GLO,box((s*.135,-.3,.09),(.02,.05,.07),(0,s*.5,0),0))] if s<0 else [(CRM,(lambda r:([v+V((s*.057,0,0)) for v in r[0]],r[1]))(ring(.079,.079,-.225,.05,.007,14,-.005)))]))
    P[n]=paint(P[n],fur)
for n,s in(('legL',-1),('legR',1)):
    P[n]=sculpt([(PNT,chain([(0,.08,0),(s*.02,-.1,.01),(s*.01,-.25,0)],[.135,.12,.095])),(BLK,chain([(0,-.24,0),(0,-.31,0)],[.095,.09])),(BLK,chain([(0,-.335,-.01),(0,-.335,.14)],[.082,.088],sq=(1,.8,1)))],900,.0095,2)+hard([(STR,ring(.1,.1,-.235,.045,.015,10)),(VS2,box((s*.125,-.05,0),(.05,.13,.12))),(STR,box((s*.128,-.0,0),(.055,.035,.125),(0,0,0),.006)),(MET,box((s*.157,-.01,0),(.008,.02,.03),(0,0,0),0)),(VS2,sph((s*.012,-.19,.075),(.07,.07,.05),12,8)),(STR,ring(.105,.105,-.19,.018,.012,16)),(BLK,box((0,-.388,.055),(.165,.03,.33),(0,0,0),.012)),(MET,box((0,-.34,.232),(.09,.03,.02),(-.3,0,0),.006))]+[(CRM,tube([(-.04,-.275-k*.028,.098+k*.03),(0,-.272-k*.028,.108+k*.03),(.04,-.275-k*.028,.098+k*.03)],.006,2,5)) for k in(0,1,2)])
t=[(RUS,chain([(0,-.02,.02),(0,-.1,-.2),(0,.02,-.48),(0,.3,-.66),(0,.5,-.68)],[.07,.13,.205,.2,.15],10)),(CRM,chain([(0,.46,-.69),(0,.66,-.66),(0,.86,-.54)],[.165,.12,.012],8))]
for a,b,r,c in(((.1,.1,-.6),(.23,.32,-.72),.1,RUS),((-.1,.0,-.52),(-.25,.2,-.66),.1,RUS),((0,.2,-.72),(.03,.42,-.95),.1,RUS),((.06,.5,-.7),(.19,.7,-.76),.08,CRM),((-.06,.52,-.7),(-.17,.74,-.68),.08,CRM)):t.append((c,chain([a,b],[r,.012],6)))
import random as _r;_r.seed(11)
for i in range(26):
    u=i/26;c=cat([(0,-.02,.02),(0,-.1,-.2),(0,.02,-.48),(0,.3,-.66),(0,.55,-.69)],26)[min(103,int(18+u*84))];q=i*2.4
    n=V((math.cos(q),.25*math.sin(q),math.sin(q)*.8));r=.13+.05*math.sin(u*3);d=V((0,.05+.13*u,-.13*(1-u)))
    t.append((RUD if i%3==0 and u<.7 else CRM if u>.86 else RUS,chain([c+n*r*.75,c+n*(r+.055)+d],[.075,.008],6)))
P['tail']=paint(sculpt(t,2600,.0105,2),lambda p,k:mixc(fur(p,k),(120,44,10),.45*max(0,1-(p.y+.1)*2)) if k!=CRM else fur(p,k))
# ---- bear: recalled smart toy (group gg, head group at 0,1.5,.04) ----
FUR,FU2,FLT,GRN,GRD,STI=map(rgb,('#a06a42','#c59a63','#e0bd8a','#4c6e35','#2e4322','#1a1210'))
RED,CYA,YEL=(214,52,44),(40,170,215),(236,196,44)
JKT,JKD,STF,THR,DRK,CHR,BRS=map(rgb,('#4f6b34','#33482a','#ece3cf','#e8d9a8','#2a2d33','#a9b3bb','#c69a3a'))
for q,m in((FUR,1),(FLT,1),(FU2,1),(STF,1),(GRN,5),(GRD,2),(STI,3),(JKT,5),(JKD,2),(THR,6),(DRK,4),(CHR,4),(BRS,4)):q.m=m
def plush(p,k):
    v=ns(p,5,2)*.6+ns(p,17,6)*.35
    if k==FUR:return mixc(FUR,(96,58,32) if v<0 else (196,142,92),abs(v)*1.2)
    if k==FLT:return mixc(FLT,(176,138,92),.2+v*.8)
    if k==GRN:return mixc(JKT,JKD,.35+v)
def cl(x):return max(0,min(1,x))
def tear(T,c,r,depth,col=DRK,seed=0): # a ragged hole with the works showing
    c=V(c);R=lambda p:r*(1+.32*ns(p,14,seed)+.16*ns(p,33,seed))
    f=lambda p:cl(((R(p)-(p-c).length)/r)*4.5)
    T=[(a,b,d,(col if f((a+b+d)/3)>.12 else k)) for a,b,d,k in T];return dent(T,lambda p:-depth*f(p)+.012*math.exp(-(((p-c).length-R(p))/.018)**2))
def fluff(sk,c,r,n,col,seed,ln=.05,cc=None): # bits of stuffing and torn edge around a hole
    o=[];c=V(c);u=(c-(V(cc) if cc else sk.c)).normalized();a=u.orthogonal().normalized();b=u.cross(a)
    for i in range(n):
        q=6.283*i/n+ns(V((i,seed,0)),.7);e=a*math.cos(q)+b*math.sin(q);p,m=sk.at(c+e*r*(1+.2*ns(V((i,seed,3)),.9)),-.006,cc)
        o.append((col,tuft(p,p-e*ln*.35+m*ln*.45,p-e*ln*.2+m*ln*(.8+.4*ns(V((i,9,seed)),1.3)))))
    return o
def tuft(a,b,c,r=.017):
    d=(c-a).normalized();R_=d.to_track_quat('Z','Y').to_matrix();v=[p+R_@V((r*k*math.cos(1.257*j),r*k*math.sin(1.257*j),0)) for p,k in((a,1),(b,.75)) for j in range(5)]+[c]
    return v,[(j,(j+1)%5,(j+1)%5+5,j+5) for j in range(5)]+[(j+5,(j+1)%5+5,10) for j in range(5)]
def rivet(sk,p,r=.012,col=CHR,c=None):q,n=sk.at(p,.002,c);return (col,sph(q,(r,r,r),8,6))
def up(n): # turn something to face along n and stay the right way up
    from mathutils import Matrix
    x=V((0,1,0)).cross(n).normalized();y=n.cross(x);return Matrix((x,y,n)).transposed().to_euler()
# body
B=[(FUR,sph((0,.78,0),(.5,.5,.45),28,20)),(FLT,sph((0,.62,.17),(.35,.31,.31),24,16)),(GRN,chain([(0,.87,0),(0,1.0,0),(0,1.13,0)],[.525,.47,.35],sq=(1,.55,.93))),(FUR,sph((0,.62,-.44),(.1,.1,.1)))]
for x in S:B+=[(GRN,chain([(x*.06,1.2,.27),(x*.17,1.1,.36),(x*.2,.98,.42)],[.05,.075,.045],sq=(1,1,.5))),(GRN,chain([(x*.42,1.02,0),(x*.3,1.14,0)],[.13,.1]))]
T=sculpt(B,4300,.0145,3);T=tear(T,(-.3,.5,.36),.105,.045,seed=3);T=paint(T,plush)
T=dent(T,lambda p:.009*ns(p,7,1)*cl((p.y-.8)*6));sk=Skin(T,(0,.75,0))
g=[(STI,ring(.505,.462,.665,.1,.03,32)),(DRK,ring(.533,.49,.7,.012,.006,32)),(DRK,ring(.533,.49,.63,.012,.006,32)),(BRS,box((0,.665,.5),(.17,.135,.035),bev=.02)),(DRK,box((0,.665,.514),(.105,.075,.02),bev=.01)),(BRS,box((.02,.665,.527),(.09,.018,.012)))]
for a in(-1.05,-.62,.62,1.05):g.append((STI,box((.53*math.sin(a),.655,.487*math.cos(a)),(.12,.17,.07),(0,a,0),.02)));g.append((JKD,box((.545*math.sin(a),.715,.502*math.cos(a)),(.128,.05,.075),(0,a,0),.012)));g.append((BRS,sph((.585*math.sin(a),.7,.54*math.cos(a)),.011,8,6)))
g+=sk.seam([(0,.55,.6),(0,.45,.5),(0,.36,.4)],THR,.045,.045,cross=True)
g+=sk.seam([(0,1.12,.5),(0,.95,.6),(0,.74,.6)],JKD,.2,.01)+[(BRS,(lambda q:sph(q[0],(.02,.02,.014),10,8))(sk.at((.03,y,.6),.004,(0,y,0)))) for y in(1.05,.93,.81)]
for x in S: # chest pockets, collar tabs, shoulder straps
    p,n=sk.at((x*.235,.9,.5),.004,(0,.9,0));e=up(n);g+=[(JKT,box(p,(.17,.14,.03),e,.012)),(JKD,box(p+V((0,.05,.012)),(.18,.05,.03),e,.01)),(BRS,sph(p+n*.03+V((0,.045,0)),.011,8,6))]
    g+=[(JKD,box((x*.36,1.155,0),(.2,.025,.12),(0,0,x*-.62),.01)),(BRS,sph((x*.29,1.21,0),.014,8,6))]
p,n=sk.at((.235,1.02,.5),.006,(0,1.0,0));e=up(n);g+=[(c,box(p+V((k*.042,0,0))+n*.004,(.036,.03,.014),e,.004)) for k,c in((-1,RED),(0,YEL),(1,CYA))]+[(DRK,box(p,(.14,.045,.012),e,.004))] # medal ribbons
p,n=sk.at((-.235,1.02,.5),.006,(0,1.0,0));e=up(n);g+=[(rgb('#ece3cf'),box(p,(.15,.05,.012),e,.004)),(RED,box(p+n*.005+V((0,.012,0)),(.13,.014,.01),e,0)),(DRK,box(p+n*.005-V((0,.012,0)),(.11,.008,.01),e,0))] # name tape
P2,n2=sk.at((.17,.47,.5),.006,(0,.62,0));e=up(n2);g+=[(rgb('#8a3b34'),box(P2,(.16,.15,.016),e,.006))] # sewn-on patch
R3=e.to_matrix()
for k in range(5):
    for ax in S:
        t=(k-2)*.033;g+=[(THR,box(P2+R3@V((t,ax*.075,.006)),(.007,.03,.01),e,.002)),(THR,box(P2+R3@V((ax*.08,t,.006)),(.03,.007,.01),e,.002))]
# the torn hip: ribs, a cog and wires
c=V((-.3,.5,.36));d=(c-V((0,.62,0))).normalized();E=d.to_track_quat('Z','Y').to_matrix();q=lambda x,y,z:c+E@V((x,y,z-.012))
g+=[(CHR,cyl(q(.015,.02,0),.05,.02,d,12)),(DRK,cyl(q(.015,.02,.012),.022,.02,d,10))]+[(CHR,box(q(.015+.056*math.cos(a),.02+.056*math.sin(a),0),(.022,.022,.018),(E@__import__('mathutils').Matrix.Rotation(a,3,'Z')).to_euler(),.002)) for a in[k*.785 for k in range(8)]]
g+=[(RED,tube([q(-.09,-.05,-.01),q(-.04,-.07,.035),q(.03,-.055,.03),q(.08,-.07,-.01)],.009,4,6)),(CYA,tube([q(-.09,-.03,-.01),q(-.05,-.045,.04),q(.02,-.075,.035),q(.07,-.04,-.01)],.008,4,6))]
g+=fluff(sk,c,.1,15,STF,3,.05,(0,.62,0))
# back: battery hatch with the cover hanging loose
g+=[(DRK,box((0,.88,-.455),(.38,.34,.09),(.1,0,0),.03)),(CHR,box((0,.88,-.478),(.33,.29,.08),(.1,0,0),.02)),(GLO,box((-.09,.96,-.522),(.05,.05,.02),(.1,0,0),0)),(YEL,box((0,.79,-.51),(.26,.05,.02),(.1,0,0),.004))]
for k in range(3):g+=[(rgb('#1f6d53'),cyl((.0+(k-.6)*.082,.89,-.513),.033,.15,(0,1,.1),12)),(CHR,cyl((.0+(k-.6)*.082,.972,-.505),.014,.02,(0,1,.1),8))]
for k in range(5):g.append((DRK,box((-.104+k*.052,.79,-.523),(.02,.052,.006),(.1,0,.5),0)))
for x in S:
    for y in(.75,1.01):g.append((CHR,sph((x*.15,y,-.515-(y-.88)*-.1),.012,8,6)))
g+=[(RED,tube([(.1,.8,-.5),(.24,.66,-.58),(.4,.72,-.5),(.46,.88,-.3)],.016,5,6)),(CYA,tube([(.05,.76,-.5),(.16,.54,-.58),(.36,.56,-.46),(.47,.7,-.28)],.016,5,6)),(YEL,tube([(-.1,.78,-.5),(-.24,.58,-.57),(-.4,.66,-.45),(-.46,.84,-.28)],.016,5,6)),(BLK,tube([(-.05,.75,-.5),(-.15,.5,-.58),(-.33,.52,-.45)],.013,5,6)),(CHR,cyl((-.335,.52,-.445),.017,.035,(-.6,.1,.4),8))]
P['bbody']=T+hard(g)
# head: one stitched button eye, the other torn open around the red lens
h=[(FUR,sph((0,.02,0),(.42,.36,.37),30,22)),(FLT,sph((0,-.095,.27),(.205,.15,.19),22,16)),(FUR,chain([(-.26,.2,.24),(-.12,.17,.33)],[.05,.045])),(FUR,sph((-.24,-.09,.2),(.13,.12,.12))),(FUR,sph((.24,-.09,.2),(.13,.12,.12)))]
for x in S:h+=[(FUR,sph((x*.33,.29,-.02),(.16,.16,.085),20,14)),(FLT,sph((x*.335,.295,.05),(.1,.1,.045),16,12))]
T=sculpt(h,4300,.0125,3);tc=(.225,.065,.31);T=tear(T,tc,.135,.03,seed=8);T=paint(T,plush);T=dent(T,lambda p:-.016*math.exp(-(p.x/.012)**2)*cl(p.z*6)*cl((.03-p.y)*20));sk=Skin(T)
g=[(BLK,sph((0,-.025,.452),(.072,.05,.045),16,10)),(rgb('#4a4448'),sph((-.022,-.004,.482),(.02,.01,.008),8,6))]
g+=sk.seam([(0,-.07,.6),(0,-.14,.5)],STI,.5,.01,.009,c=(0,-.09,.1))
g+=sk.seam([(-.17,-.1,.4),(-.1,-.16,.45),(0,-.145,.5),(.1,-.16,.45),(.17,-.1,.4)],STI,.036,.05,.0075,c=(0,-.09,.1))
g+=sk.seam([(0,.12,.4),(0,.22,.35),(0,.3,.22)],THR,.05,.03)+sk.seam([(-.06,.4,-.2),(-.05,.2,-.4),(0,0,-.4),(0,-.2,-.3)],THR,.06,.05,cross=True)
# button eye
b,n=sk.at((-.165,.075,.34),.012);g+=[(rgb('#1b1c22'),cyl(b,.088,.03,n,22,.08)),(rgb('#3a3d47'),(lambda v:v)(cyl(b+n*.016,.066,.008,n,22)))]
u=n.orthogonal().normalized();w=n.cross(u);u,w=(u+w).normalized(),(w-u).normalized()
g+=[(THR,tube([b+u*k*.052+n*.012,b+u*k*.02+n*.034,b-u*k*.02+n*.034,b-u*k*.052+n*.012],.0085,3,6)) for k in(1,)]+[(THR,tube([b+w*.052+n*.012,b+w*.02+n*.036,b-w*.02+n*.036,b-w*.052+n*.012],.0085,3,6))]
g+=[(FUR,sph(b+V((-.01,.075,.0)),(.105,.034,.045),14,8))] # grumpy lid
# lens housing, rivets, cheek plate, jaw piston
L=V((.165,.083,.33));z=V((.3,.1,1)).normalized();g+=[(DRK,cyl(L,.108,.06,z,24)),(CHR,ring(.092,.092,0,.012,.014,24)) if 0 else (CHR,cyl(L+z*.022,.1,.03,z,24,.092)),(DRK,cyl(L+z*.036,.08,.01,z,24))]
E=z.to_track_quat('Z','Y').to_matrix()
for k in range(6):a=k*1.047+.3;g.append((DRK,sph(L+z*.038+E@V((.091*math.cos(a),.091*math.sin(a),0)),.0085,6,5)))
g+=[rivet(sk,x,.011) for x in((.32,.03,.24),(.3,-.03,.27),(.33,.11,.2),(.24,-.045,.32))]
a,_=sk.at((.3,.02,.26),.008);b2,_=sk.at((.2,-.07,.34),.012);g+=[(CHR,tube([a,(a+b2)/2+V((.004,0,.006)),b2],.011,3,8)),(DRK,tube([a,a*.55+b2*.45+V((.002,0,.004))],.017,2,8))]
g+=[(RED,tube([(.335,.1,.18),(.36,.03,.23),(.3,-.06,.3)],.007,5,5))]
g+=fluff(sk,tc,.138,20,STF,5,.045)
# peaked cap with a badge
cp=lambda y,r,h,c,r2=None:(c,cyl((0,y,-.03),r,h,(0,1,-.08),30,r2))
g+=[cp(.325,.315,.085,JKD),cp(.4,.33,.075,JKT,.35),cp(.455,.35,.04,JKT,.27),(STI,(lambda q:([V((p.x,p.y+.0,p.z)) for p in q[0]],q[1]))(ring(.318,.318,.3,.022,.006,30,-.03,-.025))),(STI,box((0,.288,.315),(.4,.022,.2),(.38,0,0),.012)),(STI,box((0,.262,.4),(.31,.02,.06),(.45,0,0),.01)),
    (BRS,cyl((0,.372,.315),.05,.02,(0,.05,1),6)),(RED,cyl((0,.372,.328),.028,.012,(0,.05,1),16)),(BRS,cyl((0,.48,-.03),.022,.02,(0,1,0),12))]
g+=[(rgb('#ece3cf'),box((-.475,.3,-.01),(.075,.055,.006),(0,.3,.2),0)),(RED,box((-.476,.3,-.005),(.05,.014,.008),(0,.3,.2),0))] # shop tag on the ear
g+=[(RED,tube([(.3,.1,-.2),(.43,.16,-.26),(.47,.3,-.24),(.38,.4,-.17)],.015,5,6)),(CYA,tube([(-.28,.05,-.24),(-.42,-.04,-.3),(-.43,-.18,-.27),(-.3,-.24,-.17)],.015,5,6)),(YEL,tube([(.32,.06,-.2),(.46,.08,-.22),(.44,.2,-.26)],.01,5,6))]
P['bhead']=T+hard(g)
for n,s in(('barmL',-1),('barmR',1)):
    L=[(GRN,sph((0,0,0),(.175,.165,.175),18,14)),(GRN,chain([(s*.005,-.06,0),(s*.03,-.17,.01)],[.155,.148])),(FUR,chain([(s*.03,-.14,0),(s*.05,-.27,.02),(s*.02,-.44,.07)],[.13,.128,.13])),(FLT,sph((s*.02,-.485,.12),(.08,.078,.075)))]+[(FUR,sph((s*.02+k,-.52,.17),(.036,.045,.04))) for k in(-.06,0,.06)]
    T=sculpt(L,1500,.0125,2)
    if s>0:T=tear(T,(.165,-.31,.06),.06,.03,seed=2)
    T=paint(T,plush);sk=Skin(T,(s*.03,-.25,.02));g=[(JKD,ring(.15,.15,-.185,.035,.012,22,.01))]+sk.seam([(s*.03,-.22,-.3),(s*.03,-.35,-.3),(s*.02,-.47,-.2)],THR,.045,.04,c=(s*.03,-.35,.03))
    if s>0:c=V((.165,-.31,.06));g+=[(CHR,tube([(.13,-.245,.05),(.14,-.375,.07)],.022,2,10)),(DRK,tube([(.135,-.265,.052),(.135,-.3,.057)],.029,2,10)),(RED,tube([(.12,-.24,.085),(.15,-.31,.095),(.12,-.37,.1)],.006,4,5))]+fluff(sk,c,.058,10,STF,7,.034,(.03,-.31,.04))
    else:
        p,m=sk.at((-.3,-.04,0),.004,(0,-.04,0));e=up(m);E=e.to_matrix();g+=[(YEL,box(p+E@V((x,y-.0,.004)),(.05,.014,.012),(E@__import__('mathutils').Matrix.Rotation(z,3,'Z')).to_euler(),.003)) for y in(.03,0,-.03) for x,z in((-.018,.6),(.018,-.6))] # sergeant stripes
    P[n]=T+hard(g)
for n,s in(('blegL',-1),('blegR',1)):
    T=sculpt([(FUR,chain([(0,0,0),(0,-.3,0)],[.195,.172])),(FUR,chain([(0,-.38,-.02),(0,-.385,.13)],[.14,.155],sq=(1,.78,1))),(FLT,sph((0,-.37,.262),(.095,.082,.035),18,12))]+[(FUR,sph((k,-.33,.235),(.045,.045,.05))) for k in(-.085,0,.085)],1300,.0125,2)
    T=paint(T,lambda p,k:mixc(plush(p,k) or k,(52,42,38),.75*cl((-.33-p.y)*7+ns(p,11)*.6)));sk=Skin(T,(0,-.2,0))
    g=sk.seam([(s*.3,-.08,0),(s*.3,-.2,0),(s*.3,-.3,.03)],THR,.045,.045,cross=True)
    if s<0:g+=[(STF,box((-.02,-.12,.185),(.0,.0,.0),(0,0,0),0))][:0]+sk.seam([(-.09,-.1,.3),(.06,-.17,.3)],STI,.035,.05,.006)
    P[n]=T+hard(g)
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
    A={0:[{},[],bytearray(),bytearray()],1:[{},[],bytearray(),bytearray()]}
    for a,b,c,col in T:
        nn=(b-a).cross(c-a)
        if nn.length<1e-9:continue
        nn.normalize();m=(a+b+c)/3+nn*.006;glow=col==GLO;mat=getattr(col,'m',6);hit=tot_=0
        if not glow:
            for d in dirs:
                w=d.dot(nn)
                if w<=.05:continue
                tot_+=w;r=bv.ray_cast(m,d,.35)
                if r[0] is not None:hit+=w*(1-r[3]/.35)
        k=1 if glow else (1-.75*hit/max(tot_,1e-6))*(.9+.1*nn.y);col=(255,255,255) if glow else tuple(max(0,min(255,int(x*k+random.uniform(-3,3)))) for x in col)
        U,I,C_,M_=A[1 if glow else 0];I+=[U.setdefault(tuple(max(-32767,min(32767,round(x*SC))) for x in p),len(U)) for p in(a,b,c)];C_+=bytes(col);M_.append(mat)
    b64=lambda x:base64.b64encode(bytes(x)).decode()
    out[n]=[[len(I)//3,b64(b''.join(struct.pack('<H',i) for i in I)),b64(b''.join(struct.pack('<3h',*p) for p in U)),b64(C),b64(M)] if I else 0 for U,I,C,M in(A[0],A[1])]
    assert all(len(A[q][0])<65536 for q in A);tot+=len(T);print(n,len(T))
print('total',tot)
js='// Generated by tools/build_models.py - do not edit by hand.\n// part: [solid, glow], each [triangles, base64 uint16 corner indices, int16 positions x%d, rgb per triangle, material per triangle]\nexport const SCALE=%d;\nexport const PARTS={\n'%(SC,SC)+',\n'.join(n+':'+str(v).replace("'",'"') for n,v in out.items())+'\n};\n'
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','models.js');open(p,'w').write(js);print(len(js)//1024,'KB')
