# Makes the three sleepwalkers (Ryker, the rabbit, the beagle) from one sculpted .glb and two pictures.
# Run: python build_walkers.py ryker.glb rabbit.jpg beagle.jpg <out folder>   (needs bpy, numpy, pillow)
import bpy,sys,json,struct,io,numpy as np
from PIL import Image,ImageFilter
SRC,RAB,BEA,OUT=sys.argv[1:5];ONLY=sys.argv[5:] or ['ryker','rabbit','beagle'];TRIS=4600;TX=1024
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=SRC)
o=max((x for x in bpy.data.objects if x.type=='MESH'),key=lambda x:len(x.data.polygons));bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM');bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
def grab(tag):
    i=[i for i in bpy.data.images if i.size[0] and (('normal' in i.name) if tag=='n' else not('normal' in i.name or 'rough' in i.name))][0];a=np.empty(i.size[0]*i.size[1]*4,'f4');i.pixels.foreach_get(a);return np.asarray(Image.fromarray((a.reshape(i.size[1],i.size[0],4)[::-1,:,:3]*255+.5).astype('u1')).resize((TX,TX),Image.BOX)).astype('f4')
TC,TN=grab('c'),grab('n')
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-5);bpy.ops.mesh.customdata_custom_splitnormals_clear();bpy.ops.object.mode_set(mode='OBJECT');bpy.ops.object.shade_smooth()
me=o.data;me.calc_loop_triangles();V0=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',V0);V0=V0.reshape(-1,3);LT=np.array([t.loops[:] for t in me.loop_triangles]);lv=np.empty(len(me.loops),'i4');me.loops.foreach_get('vertex_index',lv);UV=np.empty(len(me.loops)*2,'f4');me.uv_layers[0].data.foreach_get('uv',UV);UV=UV.reshape(-1,2)
CX=-.0
# every picture dot -> which triangle, and where in it
def raster(T,uv):
    tri=np.full((TX,TX),-1,'i4');bc=np.zeros((TX,TX,3),'f4');P=np.column_stack([uv[:,0]*TX-.5,(1-uv[:,1])*TX-.5])
    for i,t in enumerate(T):
        a,b,c=P[t];d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(d)<1e-9:continue
        x0,y0=np.floor(np.minimum(np.minimum(a,b),c)-.6).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)+.6).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,TX-1),min(y1,TX-1)
        if x1<x0 or y1<y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));w1=((X-a[0])*(c[1]-a[1])-(Y-a[1])*(c[0]-a[0]))/d;w2=((b[0]-a[0])*(Y-a[1])-(b[1]-a[1])*(X-a[0]))/d;w0=1-w1-w2;m=(w0>-.35)&(w1>-.35)&(w2>-.35);s=tri[y0:y1+1,x0:x1+1];m&=(s<0)|((w0>=0)&(w1>=0)&(w2>=0));s[m]=i;bc[y0:y1+1,x0:x1+1][m]=np.stack([w0,w1,w2],-1)[m]
    return tri,bc
TRI,BC=raster(LT,UV);cov=TRI>=0;C3=lv[LT]
at=lambda A:(A[C3[TRI]]*BC[...,None]).sum(2)
# what each vertex is made of
vc=np.zeros((len(V0),3),'f4');cn=np.zeros(len(V0),'f4');ix=np.clip((UV*[TX,-TX]+[0,TX]).astype(int),0,TX-1);np.add.at(vc,lv,TC[ix[:,1],ix[:,0]]);np.add.at(cn,lv,1);vc/=cn[:,None];lum=vc.mean(1);X,Y,Z=V0.T
ed=np.unique(np.sort(np.vstack([C3[:,[0,1]],C3[:,[1,2]],C3[:,[2,0]]]),1),axis=0)
def vote(m,n=4,need=.5): # tidy a rough selection: go with the neighbours
    m=m.astype('f4')
    for _ in range(n):
        t=m.copy();c=np.ones(len(m));np.add.at(t,ed[:,0],m[ed[:,1]]);np.add.at(t,ed[:,1],m[ed[:,0]]);np.add.at(c,ed.ravel(),1);m=(t/c>need).astype('f4')
    return m>.5
dark=lum<112
ear=vote(dark&(Z>.972)&(abs(X)>.03)|(Z>1.075)&(abs(X)>.045)&dark,5)
for _ in range(2):g=ear.copy();g[ed[ear[ed[:,1]],0]]=1;g[ed[ear[ed[:,0]],1]]=1;ear=g&(Z>.96)
tail=vote((Y>.125)&(Z<.64)&(Z>.1)|dark&(Y>.045)&(Z<.62)&(Z>.14)&(X>-.09)&(X<.3),3)
for _ in range(2):g=tail.copy();g[ed[tail[ed[:,1]],0]]=1;g[ed[tail[ed[:,0]],1]]=1;tail=g&((lum<150)|(Y>.12))
dark=dark&((Z>.84)|(abs(X)>.24)|(Z<.09)|(Z>.70)&(Y<-.02)&(abs(X)<.008+(Z-.70)*.42)|(Z>.80)&(abs(X)<.085)&(Y<.0)&(lum<80))|tail
dark=vote(dark,1)
print('ear',ear.sum(),'tail',tail.sum(),'verts',len(V0))
S=1564;px=lambda x:749.5+(x+.015)*1555;py=lambda z:1907-z*S
def normals(P):
    t=C3;n=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]);r=np.zeros_like(P);[np.add.at(r,t[:,i],n) for i in range(3)];return r/np.maximum(np.linalg.norm(r,axis=1,keepdims=True),1e-9)
def pic(im,x,y):
    x=np.clip(x,0,im.shape[1]-1.01);y=np.clip(y,0,im.shape[0]-1.01);i,j=x.astype(int),y.astype(int);u,v=(x-i)[...,None],(y-j)[...,None];return (im[j,i]*(1-u)+im[j,i+1]*u)*(1-v)+(im[j+1,i]*(1-u)+im[j+1,i+1]*u)*v
def make(who):
    P=V0.copy();C=TC.copy();Nm=TN.copy();extra=None;x,y,z=P.T;face=smooth(.80,.86,z)*(1-smooth(.955,.985,z))*(abs(x)<.14)*(dark|(y<-.1));jaw=(z>.785)*(1-smooth(.955,.985,z))*(abs(x)<.14)
    if who!='ryker':
        # tail
        base=np.array([.0,.075,.585])
        if who=='rabbit':
            d=P[tail]-base;l=np.linalg.norm(d,axis=1,keepdims=True);pass
        k=face;m=.36 if who=='rabbit' else .8;yf=-.085;s=y<yf;print('front of collar',V0[(Z<.80)&(Z>.76)&(abs(X)<.1)][:,1].min());P[:,1]=np.where(s,yf+(y-yf)*(1-jaw*(1-m)),y);P[:,0]=x*(1+k*(.13 if who=='rabbit' else .06))
        if who=='rabbit':P[:,0]*=1+.55*k*smooth(-.1,-.2,y)
        sg=np.sign(X)
        if who=='rabbit': # longer ears, leaning out
            bx,bz=(672-749.5)/1555-.015,(1907-335)/S;bx=-bx-.03;q=smooth(.965,1.01,Z)*ear;r=np.radians(8);dx,dz=(X*sg-.05),Z-bz;L=1.3
            nx=.05+dx*np.cos(r)*1.02+dz*L*np.sin(r);nz=bz+dz*L*np.cos(r)-dx*np.sin(r);P[:,0]=np.where(ear,sg*(X*sg*(1-q)+nx*q),P[:,0]);P[:,2]=np.where(ear,Z*(1-q)+nz*q,P[:,2])
        else: # upright ears pressed into the hat; a copy of them hangs from the side of the head
            hc=np.array([0,-.005,.955]);hr=np.array([.083,.10,.105]);d=(V0-hc)/hr;l=np.linalg.norm(d,axis=1,keepdims=True);E2=ear|(lum<140)&(Z>.985);
            for _ in range(2):g=E2.copy();g[ed[E2[ed[:,1]],0]]=1;g[ed[E2[ed[:,0]],1]]=1;E2=g&(Z>.965)
            P[E2]=(hc+(V0-hc)/np.maximum(l,.2)*.86)[E2]
            extra=np.all(E2[C3],1)
    n=normals(P);W=at(P);Wn=at(n);fur=np.asarray(Image.fromarray(((at(dark.astype('f4')[:,None])[...,0]>.5)*255).astype('u1')).filter(ImageFilter.GaussianBlur(1))).astype('f4')/255
    L0=TC.mean(2);fr=at(np.stack([ear,tail,(abs(X)>.2)&dark,face>0],1).astype('f4'))
    z0=at(V0)
    if who!='ryker':
        im=np.asarray(Image.open(RAB if who=='rabbit' else BEA).convert('RGB').filter(ImageFilter.GaussianBlur(1.2))).astype('f4');off=0 if who=='rabbit' else -90
        base=np.array([150,136,120] if who=='rabbit' else [146,100,62],'f4');det=np.clip((L0+12)/52,.55,1.5)[...,None]**.55
        col=base*det
        if who=='beagle':
            col=np.where((z0[...,2:]<.30)&(fr[...,1:2]>.5),np.array([232,224,212])*det,col);k=fr[...,1:2]*smooth(.0,.5,(z0[...,2:]-.48)/.1)*.0;hd=smooth(.02,.06,z0[...,1:2])*(z0[...,2:]>.8);col=col*(1-hd)+np.array([112,72,44])*det*hd
        if who=='rabbit':
            t=fr[...,1:2]>.5;col=np.where(t,np.array([214,206,196])*det,col)
        F=pic(im,px(W[...,0]),py(W[...,2])+off);w=smooth(.12,.5,-Wn[...,1])
        head=((z0[...,2]>.80)&(abs(z0[...,0])<.16))|((z0[...,2]>.66)&(abs(z0[...,0])<.07)&(z0[...,1]<0));bgd=abs(F-im[30:60,30:60].mean((0,1))).sum(-1)<26;bgd&=abs(W[...,0])>.07
        w=w*(head&~(fr[...,1]>.5))*(1-bgd)
        if who=='beagle':w=w*(fr[...,0]<.5)
        if who=='rabbit':w=np.where((fr[...,0]>.5),smooth(.05,.3,-Wn[...,1])*(1-bgd),w)
        col=col*(1-w[...,None])+F*w[...,None]
        C=TC*(1-fur[...,None])+col*fur[...,None]
        fl=((fr[...,3]>.2)|(fr[...,0]>.5))[...,None]*fur[...,None]*.85;Nm=Nm*(1-fl)+np.array([128,128,255])*fl
    if who=='beagle': # no fur left on the hat
        h=(z0[...,2]>.975)&(fr[...,0]<.5)&(C.mean(2)<215)&((C[...,0]-C[...,2])>14);C[h]=(196,193,188)
    C=np.where(cov[...,None],C,0)
    # carry colours a little past the edges of each piece
    def spread(A,m):
        A=A.copy();m=m.copy()
        for _ in range(6):
            s=np.zeros_like(A);c=np.zeros(m.shape,'f4')
            for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):q=np.roll(m,(dy,dx),(0,1));s+=np.roll(A,(dy,dx),(0,1))*q[...,None];c+=q
            f=(~m)&(c>0);A[f]=s[f]/c[f][:,None];m|=f
        A[~m]=A[m].mean(0);return A
    return P,spread(C,cov),spread(np.where(cov[...,None],Nm,0),cov),extra
def new(name,P,F,uv):
    m=bpy.data.meshes.new(name);m.from_pydata(P.tolist(),[],F.tolist());l=m.uv_layers.new(name='UVMap');l.data.foreach_set('uv',uv.ravel());q=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(q);return q
for who in ONLY:
    P,C,Nm,extra=make(who);F=C3.copy();uv=UV[LT].copy()
    if who=='rabbit': # a round tail in place of the long one
        k=~np.all(tail[C3],1);F=F[k];uv=uv[k];a,b=8,12;th=np.linspace(0,np.pi,a+1);G=np.array([[np.sin(t)*np.cos(f),np.sin(t)*np.sin(f),np.cos(t)] for t in th for f in np.linspace(0,2*np.pi,b+1)]);b0=len(P);P=np.vstack([P,G*[.062,.055,.06]*(1+.05*np.sin(G[:,:1]*23)*np.cos(G[:,2:]*19))+[0.01,.118,.425]])
        T_=np.array([q for i in range(a) for j in range(b) for q in([i*(b+1)+j,(i+1)*(b+1)+j,i*(b+1)+j+1],[i*(b+1)+j+1,(i+1)*(b+1)+j,(i+1)*(b+1)+j+1])]);F=np.vstack([F,T_+b0]);m=np.argwhere(np.isin(TRI,np.where(~k)[0]));c=m[len(m)//2];C[max(0,c[0]-3):c[0]+4,max(0,c[1]-3):c[1]+4]=(222,214,204);Nm[max(0,c[0]-3):c[0]+4,max(0,c[1]-3):c[1]+4]=(128,128,255);uv=np.vstack([uv,np.tile([(c[1]+.5)/TX,1-(c[0]+.5)/TX],(len(T_),3,1))])
    if who=='beagle':
        # hanging ears: the upright ones, upside down. Their corner of the picture is painted from the beagle's own ears
        E=np.where(extra)[0];hat=np.where((~dark)&(~ear)&(lum>150)&(Z>.975)&(Z<1.04)&(Y<.06)&(abs(X)<.09))[0];vu=np.zeros((len(V0),2),'f4');vu[lv]=UV
        cen=V0[C3[E]].mean(1);near=np.array([hat[((V0[hat]-c)**2*[1,.4,1]).sum(1).argmin()] for c in cen]);uv[E]=vu[near][:,None,:]
        im=np.asarray(Image.open(BEA).convert('RGB').filter(ImageFilter.GaussianBlur(1))).astype('f4')
        # a free corner of the picture for them
        free=~np.asarray(Image.fromarray(((cov&~np.isin(TRI,E))*255).astype('u1')).filter(ImageFilter.MaxFilter(5))).astype(bool);I2=np.pad(np.cumsum(np.cumsum(free,0),1),((1,0),(1,0)));best=None
        for h in(200,176,160,144,128,112,96,84,72,64,56,48,40):
            wd=int(h*.42);a=I2[h:,wd:]-I2[:-h,wd:]-I2[h:,:-wd]+I2[:-h,:-wd];q_=np.argwhere(a==h*wd)
            if len(q_):best=(q_[0][1],q_[0][0],wd,h);break
        print('ear patch',best);ux,uy,wd,h=best;gx,gy=np.meshgrid(np.linspace(556,652,wd),np.linspace(296,514,h));pt=pic(im,gx,gy);bg=im[30:60,30:60].mean((0,1));bad=abs(pt-bg).sum(-1)<60
        for y_ in range(h):
            g_=np.where(~bad[y_])[0]
            if len(g_)>3:g0,g1=g_[0]+2,g_[-1];pt[y_,:g0]=pt[y_,g0+1];pt[y_,g1:]=pt[y_,g1-1]
            elif y_:pt[y_]=pt[y_-1]
        C[uy:uy+h,ux:ux+wd]=pt;Nm[uy:uy+h,ux:ux+wd]=(128,128,255)
        NU,NV=9,10
        for sg in(-1,1):
            G=[];Gu=[]
            for a in range(NV+1):
                t=a/NV;half=.012+.034*np.sin(min(1,.18+t*1.02)*np.pi*.62)**1.1*(1 if t<.8 else np.sqrt(max(0,1-((t-.8)/.2)**2))*.96+.04);cx=.079+.026*np.sin(t*2.2);cz=.985-.142*t;cy=-.018+.012*t
                for b in range(NU+1):
                    th=2*np.pi*b/NU;c_,s_=np.cos(th),np.sin(th);w_=c_*half;d_=s_*(.0085+.004*np.sin(t*3));f=.62 # broad side faces out and a little forward
                    G.append([sg*(cx+w_*f*.55+d_*.83),cy+w_*.83-d_*.55,cz]);u_=(.5+.46*c_);Gu.append([(ux+2+(wd-4)*(1-u_ if 0 else u_))/TX,1-(uy+2+(h-4)*t)/TX])
            b0=len(P);P=np.vstack([P,G]);T_=[]
            for a in range(NV):
                for b in range(NU):
                    p0=a*(NU+1)+b;p1=p0+1;p2=p0+NU+1;p3=p2+1;T_+=[[p0,p1,p2],[p1,p3,p2]] if sg<0 else [[p0,p2,p1],[p1,p2,p3]]
            T_=np.array(T_);F=np.vstack([F,T_+b0]);uv=np.vstack([uv,np.array(Gu)[T_]])
    q=new(who,P,F,uv);bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=q;q.select_set(True)
    m=q.modifiers.new('d','DECIMATE');m.ratio=TRIS/len(F);vg=q.vertex_groups.new(name='d');[vg.add([v.index],.3 if v.co.z>.84 else .25 if who=='rabbit' and v.co.y>.1 and v.co.z<.55 else .45 if abs(v.co.x)>.26 or v.co.z<.08 else 1,'REPLACE') for v in q.data.vertices];m.vertex_group='d';m.vertex_group_factor=1;bpy.ops.object.modifier_apply(modifier='d');bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    if who!='beagle':bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT');bpy.ops.object.shade_smooth()
    Image.fromarray(C.clip(0,255).astype('u1')).save(f'{OUT}/{who}.c.png');Image.fromarray(Nm.clip(0,255).astype('u1')).save(f'{OUT}/{who}.n.png')
    # bones, only to bend him into the sleepwalk; the legs keep soft weights for the walk itself
    J={'root':(None,(0,0,.47),(0,0,.80)),'head':('root',(0,0,.80),(0,-.02,1.0)),**{k+n:((p+n if p in('arm','leg','shin') else p),(a[0]*g,a[1],a[2]),(b[0]*g,b[1],b[2])) for n,g in(('L',-1),('R',1)) for k,p,a,b in(('arm','root',(.115,.005,.755),(.225,.0,.615)),('fore','arm',(.225,.0,.615),(.335,-.03,.45)),('leg','root',(.06,0,.46),(.08,0,.25)),('shin','leg',(.08,0,.25),(.09,.01,.02)))}}
    ar=bpy.data.armatures.new('a');A=bpy.data.objects.new('a',ar);bpy.context.collection.objects.link(A);bpy.context.view_layer.objects.active=A;bpy.ops.object.mode_set(mode='EDIT')
    for k,(p,a,b) in J.items():
        e=ar.edit_bones.new(k);e.head=a;e.tail=b
        if p:e.parent=ar.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT');q.vertex_groups.clear();bpy.ops.object.select_all(action='DESELECT');q.select_set(True);A.select_set(True);bpy.context.view_layer.objects.active=A;bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    nm=list(J);m=q.data;Nn=len(m.vertices);co=np.array([v.co for v in m.vertices]);w=np.zeros((Nn,len(nm)));gi={g.index:nm.index(g.name) for g in q.vertex_groups}
    for v in m.vertices:
        for g in v.groups:w[v.index,gi[g.group]]=g.weight
    seg=np.stack([np.linalg.norm(co-(np.array(a)+np.clip(((co-a)@np.subtract(b,a))/np.dot(np.subtract(b,a),np.subtract(b,a)),0,1)[:,None]*np.subtract(b,a)),axis=1) for _,a,b in J.values()],1);bare=w.sum(1)<1e-3;w[bare]=np.eye(len(nm))[seg[bare].argmin(1)];print('loose',bare.sum())
    ix={k:i for i,k in enumerate(nm)};tl=(co[:,1]>.085)&(co[:,2]<.62)&(co[:,2]>.1);
    if who!='rabbit':w[tl]=np.eye(len(nm))[ix['root']]
    up=co[:,2]>.835;w[up]=np.eye(len(nm))[ix['head']];w/=w.sum(1,keepdims=True)
    eg=np.array([e.vertices[:] for e in m.edges])
    for _ in range(2):
        T=w.copy();c=np.ones(Nn);np.add.at(T,eg[:,0],w[eg[:,1]]);np.add.at(T,eg[:,1],w[eg[:,0]]);np.add.at(c,eg.ravel(),1);w=T/c[:,None]
    from mathutils import Vector,Matrix
    M={k:np.eye(4) for k in nm}
    def aim(k,to,fr=None):
        p,a,b=J[k];pm=M[p];d=Vector((pm[:3,:3]@np.subtract(b,a)));R=np.array(d.rotation_difference(Vector(to)).to_matrix());a2=(pm@np.append(a,1))[:3];L=np.eye(4);L[:3,:3]=R@pm[:3,:3];L[:3,3]=a2-L[:3,:3]@np.array(a);M[k]=L
    for n,g in(('L',-1),('R',1)):aim('arm'+n,(g*.20,-1,-.22 if g>0 else -.30));aim('fore'+n,(-g*.10,-1,-.06 if g>0 else -.16));M['fore'+n]=M['fore'+n]
    hp=np.eye(4);t=np.radians(9);hp[:3,:3]=[[1,0,0],[0,np.cos(t),-np.sin(t)],[0,np.sin(t),np.cos(t)]];c=np.array([0,0,.80]);hp[:3,3]=c-hp[:3,:3]@c;M['head']=hp
    h=np.column_stack([co,np.ones(Nn)]);pp=sum(w[:,i:i+1]*(h@M[k].T)[:,:3] for i,k in enumerate(nm));m.vertices.foreach_set('co',pp.astype('f4').ravel());m.update()
    # leg weights and "is it pajamas" go along as a colour
    lg=lambda n:w[:,ix['leg'+n]]+w[:,ix['shin'+n]];uvq=np.zeros((Nn,3));cq=np.zeros(Nn);Li=np.array([l.vertex_index for l in m.loops]);Lu=np.array([u.uv[:] for u in m.uv_layers[0].data]);px_=np.clip((Lu*[TX,-TX]+[0,TX]).astype(int),0,TX-1);np.add.at(uvq,Li,C[px_[:,1],px_[:,0]]);np.add.at(cq,Li,1);uvq/=cq[:,None];Lm=uvq.mean(1);pj=((Lm>118)&(uvq.max(1)-uvq.min(1)<34)&(co[:,2]>.075)).astype('f4')
    if who!='ryker':pj*=~((co[:,2]>.82)&(co[:,2]<.95)&(co[:,1]<-.0)&(abs(co[:,0])<.10))
    pj*=~((abs(co[:,0])>.265)|(co[:,1]>.09)&(co[:,2]<.62)&(co[:,2]>.05)&(np.ones(Nn,bool)))
    pom=(co[:,0]>.095)&(co[:,2]>.84)&(co[:,2]<.915);pj*=~pom
    W4=np.stack([lg('L'),lg('R'),w[:,ix['shinL']]+w[:,ix['shinR']],pj],1).clip(0,1)
    H=1.78/1.124;m.calc_loop_triangles();tl_=np.array([t.loops[:] for t in m.loop_triangles]);nr=np.array([v.normal for v in m.vertices])
    key=np.column_stack([Li,np.round(Lu*16384).astype('i4')]);_,ix2,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);v=Li[ix2];f=lambda a:np.column_stack([a[:,0],a[:,2],-a[:,1]]).astype('f4');tu=Lu[ix2].astype('f4').copy();tu[:,1]=1-tu[:,1]
    buf=bytearray();vw=[];ac=[]
    def add(a,ct,ty,tg,**k):
        while len(buf)%4:buf.append(0)
        b=a.tobytes();vw.append(dict(buffer=0,byteOffset=len(buf),byteLength=len(b),target=tg));buf.extend(b);ac.append(dict(bufferView=len(vw)-1,componentType=ct,count=len(a),type=ty,**k));return len(ac)-1
    # game x faces the other way round than Blender's front: turn him to look along +z
    pos=f(pp*H)[v];at_={'POSITION':add(pos,5126,'VEC3',34962,min=pos.min(0).tolist(),max=pos.max(0).tolist()),'NORMAL':add(f(nr)[v],5126,'VEC3',34962),'TEXCOORD_0':add(tu,5126,'VEC2',34962),'COLOR_0':add((W4[v]*255+.5).astype('u1'),5121,'VEC4',34962,normalized=True)};ii=add(inv.ravel()[tl_].astype('u4').ravel(),5125,'SCALAR',34963);ims=[]
    for a,ql,sz in((C,86,768),(Nm,82,512)):
        b=io.BytesIO();Image.fromarray(a.clip(0,255).astype('u1')).resize((sz,sz),Image.LANCZOS).save(b,'JPEG',quality=ql)
        while len(buf)%4:buf.append(0)
        vw.append(dict(buffer=0,byteOffset=len(buf),byteLength=b.tell()));buf.extend(b.getvalue());ims.append(dict(bufferView=len(vw)-1,mimeType='image/jpeg'))
    while len(buf)%4:buf.append(0)
    js=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(name=who,mesh=0)],meshes=[dict(primitives=[dict(attributes=at_,indices=ii,material=0)])],materials=[dict(name=who,pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=.9),normalTexture=dict(index=1))],textures=[dict(source=0),dict(source=1)],images=ims,accessors=ac,bufferViews=vw,buffers=[dict(byteLength=len(buf))])
    t=json.dumps(js).encode();t+=b' '*(-len(t)%4);open(f'{OUT}/{who}.raw.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(t)+len(buf))+struct.pack('<I4s',len(t),b'JSON')+t+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
    print(who,'corners',len(v));bpy.ops.object.select_all(action='DESELECT');q.parent=None;q.modifiers.clear();q.select_set(True)
    # preview copy for looking at
    mt=bpy.data.materials.new(who);mt.use_nodes=True;tn=mt.node_tree.nodes.new('ShaderNodeTexImage');tn.image=bpy.data.images.load(f'{OUT}/{who}.c.png');bs=[n for n in mt.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0];mt.node_tree.links.new(tn.outputs[0],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.9;q.data.materials.append(mt)
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{who}.view.glb',use_selection=True);print(who,len(q.data.polygons))
