# Sculpts Volt, the hacker fox, and writes ../volt-model.js. Run: python build_volt.py  (needs bpy and numpy, like build_models.py)
# Built standing in world space, y up, facing +z, then each part is stored relative to the joint it turns on.
import os,random
here=os.path.dirname(os.path.abspath(__file__));exec(open(os.path.join(here,'build_models.py')).read().split('# ---- fox head')[0])
C=lambda h,m:rgb(h)+(m,)  # colour + surface: 0 fur, 1 cloth, 2 leather, 3 glossy suit, 4 metal, 5 glow, 6 glass
FUR,FUL,FUW,FUD,INE=C('#666a73',0),C('#878c95',0),C('#bdbcba',0),C('#2b2d34',0),C('#4a4248',0)
JAC,JAD,JAL,RIB=C('#24272e',2),C('#17191f',2),C('#343841',2),C('#1a1c22',1)
SUI,SU2=C('#14161c',3),C('#1f232b',3)
BLK,MET,GLO,GLA=C('#0b0c10',3),C('#767e8a',4),C('#3aa8ff',5),C('#4fb8ff',6)
R=random.Random(4);P={};J=dict(head=V((0,1.53,0)),body=V((0,.97,0)),armL=V((-.172,1.4,-.005)),armR=V((.172,1.4,-.005)),legL=V((-.08,.95,0)),legR=V((.08,.95,0)),tail=V((0,1.0,-.1)))
def bvh(T):
    v=[p for t in T for p in t[:3]];return BVHTree.FromPolygons(v,[(i*3,i*3+1,i*3+2) for i in range(len(T))])
def spike(p,d,r,c,seg=5): # flat pointed lock of fur
    p,d=V(p),V(d);n=d.normalized();a=n.cross(V((0,1,0)) if abs(n.y)<.9 else V((1,0,0))).normalized();b=n.cross(a);m=p+d*.4+V((0,-.02*d.length,0))
    q=[p+(a*math.cos(6.283*i/seg)+b*math.sin(6.283*i/seg)*.6)*r for i in range(seg)];u=[m+(a*math.cos(6.283*i/seg)+b*math.sin(6.283*i/seg)*.6)*r*.8 for i in range(seg)];e=p+d
    return [x for i in range(seg) for x in((q[i],q[(i+1)%seg],u[(i+1)%seg],c),(q[i],u[(i+1)%seg],u[i],c),(u[i],u[(i+1)%seg],e,c))]
def trace(tree,pts,d,r=.0035,c=GLO,lift=.002,n=5): # a line laid onto the surface, seen along direction d
    o=[];d=V(d).normalized();q=[]
    for a,b in zip(pts,pts[1:]):
        for i in range(n):q.append(V(a).lerp(V(b),i/n))
    q.append(V(pts[-1]))
    for p in q:
        h=tree.ray_cast(p-d*1.0,d,2)
        if h[0] is not None:o.append(h[0]+h[1]*lift if h[1].dot(d)<0 else h[0]-d*lift)
    v=[];f=[];s=4
    for i,p in enumerate(o):
        t=(o[min(i+1,len(o)-1)]-o[max(i-1,0)]);t=t.normalized() if t.length>1e-6 else V((0,1,0));M=t.to_track_quat('Z','Y').to_matrix();v+=[p+M@V((r*math.cos(1.571*j),r*math.sin(1.571*j),0)) for j in range(s)]
    for i in range(len(o)-1):f+=[(i*s+j,i*s+(j+1)%s,(i+1)*s+(j+1)%s,(i+1)*s+j) for j in range(s)]
    return tris(v,f,c) if len(o)>1 else []
D={}
def decal(tree,name,part,x0,x1,y0,y1,d,nx,ny,lift=.0022): # curved patch for painted detail
    d=V(d).normalized();rt=V((0,1,0)).cross(d*-1).normalized();g=[]
    for j in range(ny+1):
        for i in range(nx+1):
            p=rt*(x0+(x1-x0)*i/nx)+V((0,y0+(y1-y0)*j/ny,0));h=tree.ray_cast(p-d,d,2);g.append(h[0]-d*lift+h[1]*lift*.5 if h[0] is not None else None)
    o=[]
    for j in range(ny):
        for i in range(nx):
            k=j*(nx+1)+i;q=[g[k],g[k+1],g[k+nx+2],g[k+nx+1]]
            if any(x is None for x in q) or max((q[a]-q[b]).length for a in range(4) for b in range(4))>.09:continue
            uv=[(i/nx,j/ny),((i+1)/nx,j/ny),((i+1)/nx,(j+1)/ny),(i/nx,(j+1)/ny)]
            for t in((0,1,2),(0,2,3)):o+=[tuple(round(c,4) for c in(*(q[a]-J[part]),*uv[a])) for a in t]
    D[name]=[part,o]
# ---- head ----
H=V((0,1.66,.015));hp=lambda *p:[tuple(H+V(a)) for a in p]
h=[(FUR,sph(hp((0,.01,0))[0],(.118,.112,.12),22,16)),(FUL,chain(hp((0,-.004,.07),(0,-.024,.15),(0,-.038,.222)),[.066,.047,.029],8,(1,.86,1))),(FUW,chain(hp((0,-.05,.05),(0,-.062,.13),(0,-.064,.2)),[.06,.04,.022],8,(1,.72,1))),(FUR,chain(hp((0,.03,.09),(0,.008,.16)),[.034,.022],6)),(FUR,chain([(0,1.4,-.012),(0,1.6,-.01)],[.066,.074],8))]
for s in S:
    h+=[(FUR,chain(hp((s*.062,.075,-.012),(s*.104,.175,-.02),(s*.136,.3,-.036)),[.062,.052,.006],9,(1,1,.5))),(FUW,chain(hp((s*.05,-.038,.06),(s*.1,-.05,.012),(s*.146,-.046,-.045)),[.05,.036,.006],8)),(FUR,chain(hp((s*.09,0,-.01),(s*.142,-.004,-.06)),[.056,.01],7))]
P['head']=sculpt(h,3600,.0062,2);T=bvh(P['head'])
decal(T,'face','head',-.112,.112,H.y-.028,H.y+.1,(0,0,-1),34,20)
g=[(BLK,sph(hp((0,-.024,.246))[0],(.019,.0155,.014),14,10))]
for s in S:
    e=[V(x) for x in hp((s*.044,.09,.02),(s*.114,.088,.01),(s*.131,.255,-.019),(s*.082,.175,.008))];g+=[(INE,(e,[(0,1,2),(0,2,3)]))]
P['head']+=hard(g)
P['head']=[t if t[3]!=FUR or (t[0]-H).y<.255 else t[:3]+(FUD,) for t in P['head']]
for s in S: # dark ear backs, pale edge locks, cheek and jaw fur
    for i in range(9):u=i/8;P['head']+=spike(H+V((s*(.052+.04*u),.09+.13*u,.02-.028*u)),V((s*(.016+.01*R.random()),.05,.012)),.0085,FUW if i%2 else FUL)
    for i in range(44):
        u=R.random();a=R.random();b=H+V((s*(.075+.05*u),.02-.105*a,.035-.075*u));P['head']+=spike(b,V((s*(.05+.035*u),-.02-.03*a,-.05)),.0145,(FUW if a>.45 else FUL if R.random()<.5 else FUR))
    for i in range(9):P['head']+=spike(H+V((s*(.02+.055*R.random()),-.085,.03+.03*R.random())),V((s*.018,-.05,-.012)),.013,FUW)
for i in range(34):a=R.random()*6.283;y=1.5+.07*R.random();P['head']+=spike((.066*math.cos(a),y,-.01+.066*math.sin(a)),(.025*math.cos(a),-.055,.025*math.sin(a)),.016,FUR if math.sin(a)<.2 else FUL)
for i in range(30):a=(R.random()-.5)*2.6;u=R.random();P['head']+=spike(H+V((.1*math.sin(a),.03-.1*u,-.095*math.cos(a)-.004)),V((.02*math.sin(a),-.05,-.03)),.016,FUR if i%3 else FUD)
for i,(x,z,l,q) in enumerate(((-.062,.03,.1,-.7),(.05,.05,.09,.7),(-.04,.09,.085,-.7),(.002,.095,.11,-.25),(-.05,.06,.075,-.5),(-.03,.075,.098,-.35),(-.008,.082,.112,-.1),(.014,.078,.104,.2),(.034,.066,.086,.45),(-.02,.045,.1,-.3),(.008,.04,.11,.1),(.03,.03,.085,.4),(-.012,.01,.08,-.2),(.018,.0,.075,.3))):
    P['head']+=spike(H+V((x,.093-abs(x)*.25,z-.02)),V((q*.085+.024,l*.72,-.02-l*.3)),.021,FUL if i%2 else FUR)
def mouth(s): # smirk: higher on her left
    k=.012 if s>0 else 0;return hp((0,-.056,.236),(s*.016,-.07,.215),(s*.03,-.07,.18),(s*.04,-.062+k,.14),(s*.052,-.048+k*1.5,.112))
for s in S:P['head']+=hard([(BLK,tube([V(p)+V((s*.0065,.003,.002)) for p in mouth(s)],.0024,5,5))])
for i in range(5):b=H+V((.026+.0065*i,-.0655+i*.0032,.198-.0135*i));P['head']+=spike(b,V((.001,-.0095 if i else -.014,0)),.0034,C('#eef0f2',4),4)
# wraparound visor: glass band, bright rims, side pods, strap
def band(y,z0=.147,x0=.137):return [H+V((x0*math.sin(a),y+.0*a,.012+(z0-.012)*math.cos(a)**.8 if math.cos(a)>0 else .012)) for a in[(-1+2*i/20)*1.48 for i in range(21)]]
top,bot=band(.066),band(.004);bot=[p+V((0,.02*max(0,1-abs(p.x)/.045),.004)) for p in bot]
P['head']+=tris(top+bot,[(i,i+21,i+22,i+1) for i in range(20)],GLA)
P['head']+=hard([(GLO,tube(top[::2],.0018,1,4)),(GLO,tube(bot[::1],.0018,1,4))])
for s in S:P['head']+=hard([(JAD,box(H+V((s*.137,.035,.0)),(.018,.07,.055),(0,s*.12,0),.005)),(MET,box(H+V((s*.147,.035,.004)),(.006,.03,.03),(0,s*.12,0),.002)),(GLO,box(H+V((s*.151,.035,.008)),(.003,.022,.004),(0,s*.12,0),0))])
P['head']+=hard([(JAD,tube([H+V(x) for x in((-.137,.035,-.02),(-.1,.032,-.095),(0,.03,-.128),(.1,.032,-.095),(.137,.035,-.02))],.011,5,6))])
# head a touch larger than life, with a shorter snout
def hs(p):
    q=p-J['head']-V((0,0,.015));z=q.z;q.z=z if z<.09 else .09+(z-.09)*.74;return J['head']+V((0,0,.01))+q*1.2
P['head']=[(hs(a),hs(b),hs(c),k) for a,b,c,k in P['head']]
D['face'][1]=[(*(round(x,4) for x in hs(V(t[:3])+J['head'])-J['head']),t[3],t[4]) for t in D['face'][1]]
# ---- torso: glossy suit, cropped leather jacket ----
suit=sculpt([(SUI,chain([(0,.965,-.004),(0,1.05,0),(0,1.14,.004),(0,1.24,.004)],[.128,.112,.092,.108],9,(1.06,.8,.82))),(SUI,sph((0,.955,-.012),(.142,.09,.108)))],1100,.0095,3)
jk=[(JAC,chain([(0,1.215,0),(0,1.3,.004),(0,1.375,-.004),(0,1.435,-.01)],[.132,.147,.142,.085],9,(1.06,.8,.78)))]+[(JAC,sph((s*.152,1.4,-.006),(.062,.052,.06))) for s in S]
for i in range(16):a=i*2.4;y=1.23+.012*i;jk.append((JAC,chain([(.137*math.cos(a),y,.105*math.sin(a)),(.146*math.cos(a+.5),y+.03,.112*math.sin(a+.5)),(.137*math.cos(a+1),y+.012,.106*math.sin(a+1))],[.005,.011,.005],6)))
jac=sculpt(jk,2300,.0075,2);TS,TJ=bvh(suit),bvh(jac);P['body']=suit+jac
g=[(RIB,ring(.137,.107,1.204,.034,.011,40))]+[(JAD,box((.146*math.cos(a),1.204,.116*math.sin(a)),(.006,.03,.006),(0,-a,0),0)) for a in[6.283*i/34 for i in range(34)]]
def collar(r0,r1,y0,h,t,c,gap=.5):
    v=[];f=[];n=26
    for i in range(n+1):
        a=math.pi/2+gap+(6.283-2*gap)*i/n;b=.5-.5*math.sin(a);H1=h*(.72+.42*b)
        for q,(rr,yy) in enumerate(((r0,0),(r1,H1),(r1-t,H1),(r0-t,0))):v.append(V((rr*math.cos(a),y0+yy,-.012+rr*.92*math.sin(a)-.012*b*(yy>0))))
    for i in range(n):f+=[(i*4+k,i*4+(k+1)%4,i*4+4+(k+1)%4,i*4+4+k) for k in range(4)]
    f+=[(0,3,2,1),(n*4,n*4+1,n*4+2,n*4+3)];return v,f
g+=[(JAC,collar(.083,.113,1.435,.1,.012,JAC)),(JAL,collar(.0845,.0875,1.437,.016,.004,JAL)),(GLO,tube([V(x) for x in collar(.1145,.1145,1.52,.0,.001,GLO)[0][4:-4:8]],.0016,2,4))]
for x,y,rr in((-.0,1.33,0),):g+=[(MET,box((0,1.325,.121),(.007,.2,.006),(-.04,0,0),0)),(MET,box((.004,1.41,.125),(.012,.022,.006),(0,0,.1),.002))]
for s in S:
    g+=[(JAL,box((s*.082,1.3,.112),(.072,.058,.01),(-.05,s*.42,0),.004)),(JAD,box((s*.082,1.324,.1165),(.074,.017,.01),(-.05,s*.42,0),.003)),(MET,cyl((s*.084,1.322,.123),.004,.004,(s*.4,0,1),8)),(JAL,box((s*.142,1.452,-.008),(.075,.008,.034),(0,0,s*-.42),.003))]
g+=[(BLK,ring(.129,.1,1.02,.028,.009,36)),(MET,box((0,1.02,.106),(.042,.032,.012),(0,0,0),.004)),(GLO,box((0,1.02,.1125),(.022,.004,.003),(0,0,0),0))]
for i,(x,z) in enumerate(((.095,.07),(.128,.03),(-.095,.07))):g+=[(SU2,box((x,1.0,z),(.034,.052,.024),(0,math.atan2(x,z),0),.005)),(GLO,box((x*1.09,1.0,z*1.17+.003),(.004,.03,.003),(0,math.atan2(x,z),0),0))]
P['body']+=hard(g)
F,Bk=(0,0,-1),(0,0,1) # seen from front / from behind
for s in S:
    P['body']+=trace(TJ,[(s*.118,1.405,0),(s*.098,1.37,0),(s*.098,1.345,0)],Bk)+trace(TJ,[(s*.092,1.3,0),(s*.079,1.28,0),(s*.084,1.25,0),(s*.078,1.226,0)],Bk)
    P['body']+=trace(TJ,[(s*.12,1.4,0),(s*.09,1.375,0),(s*.052,1.375,0)],F)+trace(TJ,[(s*.03,1.35,0),(s*.03,1.28,0),(s*.045,1.262,0),(s*.045,1.226,0)],F,.0026)
    P['body']+=trace(TS,[(s*.062,1.19,0),(s*.066,1.14,0),(s*.05,1.105,0),(s*.075,1.04,0)],Bk,.0026)+trace(TS,[(s*.05,1.185,0),(s*.06,1.13,0),(s*.045,1.09,0),(s*.07,1.04,0)],F,.0026)
decal(TJ,'back','body',-.088,.088,1.262,1.392,Bk,14,10)
# ---- arms ----
for n,s in(('armL',-1),('armR',1)):
    p=lambda x,y,z:(s*x,y,z);q=[p(.168,1.402,-.006),p(.212,1.29,-.014),p(.243,1.17,-.016),p(.262,1.06,.012),p(.272,.965,.036)]
    a=[(JAC,chain(q,[.056,.055,.05,.048,.043],9))]
    c=cat(q,20)
    for i in range(15):
        u=10+int(R.random()*64);w=R.random()*6.283;r=.047-.006*u/80;o=c[u];a.append((JAC,chain([o+V((r*math.cos(w),-.016,r*math.sin(w))),o+V((r*1.13*math.cos(w+.9),.004,r*1.13*math.sin(w+.9))),o+V((r*math.cos(w+1.8),.02,r*math.sin(w+1.8)))],[.004,.0085+.004*R.random(),.004],6)))
    sl=sculpt(a,1500,.0068,2);TA=bvh(sl)
    hd=[(BLK,chain([p(.272,.955,.038),p(.278,.9,.052)],[.027,.031],6,(.72,1,1)))]
    for k,(z,l) in enumerate(((.077,.078),(.061,.09),(.044,.086),(.029,.07))):hd+=[(BLK,chain([p(.279,.892,z),p(.281,.892-l*.42,z+.003)],[.0125,.0115],5)),(FUD,chain([p(.281,.892-l*.42,z+.003),p(.275,.892-l,z+.006)],[.0105,.006],5))]
    hd+=[(BLK,chain([p(.268,.93,.066),p(.262,.898,.09)],[.0135,.0115],5)),(FUD,chain([p(.262,.898,.09),p(.262,.87,.099)],[.0105,.006],5))]
    P[n]=sl+sculpt(hd,800,.0052,1)
    def rg(c0,r,h,t,col,seg=20):v,f=ring(r,r,0,h,t,seg);return col,([V(c0)+(V((s*.1,-1,.26)).normalized().to_track_quat('Y','Z').to_matrix()@x) for x in v],f)
    P[n]+=hard([rg(p(.27,.978,.033),.04,.03,.011,RIB),rg(p(.2745,.945,.041),.029,.014,.006,SU2,16),rg(p(.2745,.937,.042),.031,.003,.004,GLO,16),(JAL,box(p(.262,1.315,-.014),(.012,.082,.062),(0,0,s*.33),.005)),(JAD,box(p(.2795,1.128,.0),(.01,.06,.05),(0,0,s*.12),.004))])
    P[n]+=hard([(GLO,tube([V(p(.2705+.33*-dy,1.315+dy,-.014+dz)) for dy,dz in((.03,-.021),(.03,.021),(-.03,.021),(-.03,-.021),(.03,-.021))],.0017,1,4)),(GLO,tube([V(p(.2705-.33*dy,1.315+dy,-.014+dz)) for dy,dz in((.012,-.01),(.012,.01),(-.004,.01),(-.012,0),(-.004,-.01),(.012,-.01))],.0014,1,4))])
    if s<0:P[n]+=hard([(BLK,box(p(.302,1.03,.026),(.014,.085,.062),(.22,0,s*.1),.004)),(GLO,box(p(.3095,1.045,.024),(.003,.034,.046),(.22,0,s*.1),0))]+[(MET,box(p(.309,1.013-.011*j,.008+.012*k+j*.003),(.004,.0075,.008),(.22,0,s*.1),0)) for j in range(3) for k in range(4)])
    P[n]+=trace(TA,[(0,1.27,-.03),(0,1.2,-.03),(0,1.18,-.01),(0,1.09,.0)],(-s,0,0),.0026)
# ---- legs: panelled suit, knee pads, tall boots ----
for n,s in(('legL',-1),('legR',1)):
    p=lambda x,y,z:(s*x,y,z)
    L=sculpt([(SUI,chain([p(.075,.945,-.006),p(.085,.8,.004),p(.09,.64,.012),p(.091,.515,.012),p(.093,.4,-.006)],[.092,.083,.067,.057,.056],10))],900,.0085,3)
    B_=sculpt([(JAD,chain([p(.092,.43,-.004),p(.094,.32,-.012),p(.096,.18,-.006),p(.097,.075,0)],[.062,.062,.05,.043],10)),(JAD,chain([p(.097,.05,-.02),p(.1,.045,.06),p(.102,.038,.115)],[.045,.043,.032],8,(1,.88,1)))],900,.0085,2)
    TL,TB=bvh(L),bvh(B_);P[n]=L+B_
    P[n]+=hard([(BLK,box(p(.1,.01,.04),(.088,.02,.2),(0,0,0),.006)),(JAL,ring(.063,.063,.432,.026,.007,24)),(SU2,sph(p(.091,.53,.05),(.045,.06,.03),14,10)),(BLK,ring(.0665,.0665,.61,.012,.004,24)),(MET,box(p(.158,.39,-.006),(.006,.02,.026),(0,0,0),.002)),(MET,box(p(.146,.17,-.004),(.006,.018,.024),(0,0,0),.002)),(RIB,ring(.0625,.0625,.375,.016,.006,24)),(RIB,ring(.052,.052,.17,.015,.006,24))])
    P[n]=[t if t[3]!=BLK or True else t for t in P[n]]
    v=[];
    P[n]=[(a+V((0,0,0)),b,c,d) for a,b,c,d in P[n]]
    P[n]+=trace(TL,[(0,.9,.03),(0,.83,.012),(0,.79,.03),(0,.7,.02),(0,.66,.0),(0,.5,.004)],(-s,0,0),.003)+trace(TB,[(0,.35,-.01),(0,.27,-.014),(0,.24,.004),(0,.12,.0)],(-s,0,0),.0028)
    P[n]+=trace(TL,[(s*.075,.88,0),(s*.11,.8,0),(s*.1,.66,0)],F,.0022,BLK)+trace(TL,[(s*.05,.7,0),(s*.09,.665,0),(s*.13,.7,0)],F,.0022,BLK)+trace(TL,[(s*.05,.7,0),(s*.09,.665,0),(s*.13,.7,0)],Bk,.0022,BLK)
for n,s in(('legL',-1),('legR',1)): # rings were made round the origin: move them out to the leg
    P[n]=[tuple(x+V((s*.092,0,0)) if col in(JAL,RIB) or (col==BLK and a.y>.58 and max(abs(k.x) for k in(a,b,c))<.0712) else x for x in(a,b,c))+(col,) for a,b,c,col in P[n]]
# ---- tail: a full brush of layered locks with a lightning bolt ----
tq=[(0,1.0,-.1),(.05,.96,-.25),(.13,.83,-.4),(.2,.62,-.48),(.25,.4,-.5),(.29,.2,-.46),(.32,.06,-.38)];tr=[.035,.07,.115,.14,.135,.1,.03]
P['tail']=sculpt([(FUR,chain(tq,tr,9))],1000,.014,2);TT=bvh(P['tail'])
c=cat(tq,40);rr=[x.x for x in cat([(r,0,0) for r in tr],40)];N=len(c)
bolt=[(0,.0),(.16,.42),(.2,.02),(.5,.3),(.52,-.12),(.8,.06),(1,-.02)]
for i in range(620):
    u=.05+.93*(i/620);k=int(u*(N-1));d=(c[min(k+3,N-1)]-c[max(k-3,0)]).normalized();a=d.cross(V((0,0,1))).normalized();b=d.cross(a);w=i*2.399;o=a*math.cos(w)+b*math.sin(w);l=.075+.055*R.random()
    col=FUL if R.random()<.3 else FUD if R.random()<.14 else FUW if u>.9 and R.random()<.5 else FUR
    P['tail']+=spike(c[k]+o*rr[k]*.86,d*l+o*l*(.36 if u<.85 else .15),.021+.007*R.random(),col,4)
# bolt sits on her outer side and is seen from behind and the side
side=V((.75,.12,-.65)).normalized();v=[];f=[]
def on(u,off):
    k=int((.3+.52*u)*(N-1));d=(c[k+3]-c[k-3]).normalized();x=d.cross(side).normalized();q=(side-d*side.dot(d)).normalized();a=off*1.5;return c[k]+(q*math.cos(a)+x*math.sin(a))*(rr[k]*1.0+.034)
def streak(path,m=6):
    v=[];f=[]
    for i in range(len(path)-1):
        (u0,o0,w0),(u1,o1,w1)=path[i],path[i+1]
        for j in range(m+(i==len(path)-2)):
            t=j/m;u=u0+(u1-u0)*t;o=o0+(o1-o0)*t;w=w0+(w1-w0)*t;v+=[on(u,o-w),on(u,o),on(u,o+w)]
    for i in range(len(v)//3-1):f+=[(i*3,i*3+3,i*3+4,i*3+1),(i*3+1,i*3+4,i*3+5,i*3+2)]
    P['tail']+=tris(v,f,GLO)
streak([(0,-.12,.0),(.16,.0,.045),(.34,-.02,.06),(.36,.12,.05),(.55,.02,.07),(.68,.0,.065),(.7,.13,.045),(.86,.05,.045),(1,.0,.0)])
for u,o,e in((.2,.02,.2),(.37,.12,.32),(.56,.0,-.2),(.71,.13,.3)):streak([(u,o,.03),(u+.07,o+(e-o)*.5,.02),(u+.15,e,.0)],4)
# ---- bake soft occlusion against the whole body, write ----
R=random.Random(3);dirs=[]
while len(dirs)<36:
    d=V((R.uniform(-1,1),R.uniform(-1,1),R.uniform(-1,1)))
    if .1<d.length<1:dirs.append(d.normalized())
allT=[t for T in P.values() for t in T if t[3][3]!=6];tree=bvh(allT);SC=12000;out={};tot=0
for n,T in P.items():
    grp={'s':[bytearray(),bytearray(),bytearray()],'g':[bytearray()],'v':[bytearray()]}
    for a,b,c_,col in T:
        nn=(b-a).cross(c_-a)
        if nn.length<1e-10:continue
        nn.normalize();m=col[3];key='g' if m==5 else 'v' if m==6 else 's';pos=b''.join(struct.pack('<3h',*[max(-32767,min(32767,round(x*SC))) for x in(p-J[n])]) for p in(a,b,c_));grp[key][0]+=pos
        if key=='s':
            q=(a+b+c_)/3+nn*.004;hit=0;w_=0
            for d in dirs:
                w=d.dot(nn)
                if w>.05:
                    w_+=w;r=tree.ray_cast(q,d,.22)
                    if r[0] is not None:hit+=w*(1-r[3]/.22)
            k=(1-.7*hit/max(w_,1e-6))*(.9+.1*nn.y);grp[key][1]+=bytes(max(0,min(255,int(x*k+R.uniform(-3,3)))) for x in col[:3]);grp[key][2]+=bytes([m])
    e=lambda x:base64.b64encode(bytes(x)).decode();out[n]=dict(at=[round(x,4) for x in J[n]],n=len(grp['s'][2]),p=e(grp['s'][0]),c=e(grp['s'][1]),m=e(grp['s'][2]),g=e(grp['g'][0]),v=e(grp['v'][0]));tot+=len(T);print(n,len(T))
import json
js='// Generated by tools/build_volt.py - do not edit by hand.\nexport const SCALE=%d;\nexport const PARTS=%s;\nexport const DECALS=%s;\n'%(SC,json.dumps(out,separators=(',',':')),json.dumps(D,separators=(',',':')))
open(os.path.join(here,'..','volt-model.js'),'w').write(js);print('total',tot,len(js)//1024,'KB')
