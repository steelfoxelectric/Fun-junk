# Makes Fox's own bear, burnt, from the guard bear: no uniform, scorched down one side, half an ear gone. Only the top half: he is always sitting in the truck.
# Run: python build_burnt.py guard.raw.glb guard.c.png guard.n.png <out.raw.glb> [hd]   (needs bpy, numpy, pillow), then gltfpack -cc -kn -km
import bpy,sys,json,struct,io,numpy as np
from PIL import Image,ImageFilter
SRC,CF,NF,OUT=sys.argv[1:5];HD=sys.argv[5:]==['hd'];KX=2 if HD else 1;TX=1024*KX;TRIS=18000 if HD else 5600
rng=np.random.default_rng(7);GR=rng.random((32,32,32))
def noise(p):
    i=np.floor(p).astype(int);f=p-i;f=f*f*(3-2*f);r=0
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1):r=r+GR[(i[...,0]+dx)%32,(i[...,1]+dy)%32,(i[...,2]+dz)%32]*(f[...,0] if dx else 1-f[...,0])*(f[...,1] if dy else 1-f[...,1])*(f[...,2] if dz else 1-f[...,2])
    return r
fbm=lambda p:noise(p)*.5+noise(p*2.1+7)*.28+noise(p*4.3+3)*.15+noise(p*9+1)*.07
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=SRC)
o=[x for x in bpy.data.objects if x.type=='MESH' and not x.name.startswith('Ico')][0];me=o.data;me.calc_loop_triangles()
V=np.array([o.matrix_world@v.co for v in me.vertices]);LT=np.array([t.loops[:] for t in me.loop_triangles]);lv=np.array([l.vertex_index for l in me.loops]);UV=np.array([u.uv[:] for u in me.uv_layers[0].data])
C=np.asarray(Image.open(CF).convert('RGB').resize((TX,TX))).astype('f4');N=np.asarray(Image.open(NF).convert('RGB').resize((TX,TX))).astype('f4');F=lv[LT];P=np.column_stack([UV[:,0]*TX-.5,(1-UV[:,1])*TX-.5])
tri=np.full((TX,TX),-1);bc=np.zeros((TX,TX,3),'f4')
for i,t in enumerate(LT):
    a,b,c=P[t];d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    if abs(d)<1e-9:continue
    x0,y0=np.maximum(np.floor(np.min([a,b,c],0)-1).astype(int),0);x1,y1=np.minimum(np.ceil(np.max([a,b,c],0)+1).astype(int),TX-1);X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1))
    w1=((X-a[0])*(c[1]-a[1])-(Y-a[1])*(c[0]-a[0]))/d;w2=((b[0]-a[0])*(Y-a[1])-(b[1]-a[1])*(X-a[0]))/d;w=np.stack([1-w1-w2,w1,w2],-1);s=tri[y0:y1+1,x0:x1+1];m=(w>-.3).all(-1)&((s<0)|(w>=0).all(-1));s[m]=i;bc[y0:y1+1,x0:x1+1][m]=w[m]
cov=tri>=0;W=(V[F[tri]]*bc[...,None]).sum(2);x,y,z=W[...,0],W[...,1],W[...,2]
r,g,b=C[...,0],C[...,1],C[...,2];fur=(r>g*1.12)&(g>b*1.05)&(r-b>28);L=C.mean(2);soft=lambda A,k:np.asarray(Image.fromarray((A*255).clip(0,255).astype('u1')).filter(ImageFilter.GaussianBlur(k*KX))).astype('f4')/255
# the uniform becomes fur
body=(z<1.31)&((g>r*.98)|(L<62)|~fur)&~((abs(x)>.47)&fur);body=soft(np.asarray(Image.fromarray((body*255).astype('u1')).filter(ImageFilter.MaxFilter(8*KX+1)))/255.,2)*(z<1.36);furc=np.array([150,98,58])*(.72+.5*fbm(W*22))[...,None]*(.9+.2*fbm(W*5))[...,None]
belly=sm(.30,.12,abs(x))*sm(-.12,-.24,y)*sm(1.16,1.0,z);furc=furc*(1-belly[...,None])+np.array([188,158,118])*(.75+.45*fbm(W*22))[...,None]*belly[...,None]
C=C*(1-body[...,None])+furc*body[...,None];N=N*(1-body[...,None])+np.array([128,128,255])*body[...,None]
# burns: worst on the side of the metal eye
q=fbm(W*[4.5,4.5,4.5]+11)+.19*sm(-.1,.5,x)-.13*sm(.05,-.5,x)+.03*sm(1.2,1.75,z)
eye=((b>r*1.25)&(b>70)&(z>1.4))|((r>150)&(g<95)&(z>1.45)&(y<-.2));metal=(abs(r-b)<26)&(L>70)&(z>1.4)&(x>0)&(y<-.05);keep=soft(eye*1.,2)
ch=sm(.555,.62,q)*(1-keep)*(1-.55*metal);ed=sm(.47,.565,q)*(1-keep)*(1-.6*metal)
C=C*(1-.75*ed[...,None])+np.array([74,38,18])*(.6+.8*fbm(W*30))[...,None]*.75*ed[...,None];ash=sm(.60,.72,fbm(W*34+5))*.8;crack=sm(.05,.0,abs(fbm(W*13+2)-.5))
cc=np.array([19,16,16])*(.6+.9*fbm(W*26))[...,None];cc=cc*(1-ash[...,None])+np.array([74,70,68])*ash[...,None];C=C*(1-ch[...,None])+cc*ch[...,None];C*=(1-.55*crack*ch)[...,None]
C1,N1=C,N;C[~cov]=(60,40,28);N[~cov]=(128,128,255)
# what to leave out: legs, hat, half an ear
px=np.clip(P[LT].mean(1).round().astype(int),0,TX-1);C0=np.asarray(Image.open(CF).convert('RGB').resize((TX,TX)).filter(ImageFilter.GaussianBlur(KX))).astype('f4')[px[:,1],px[:,0]];R,G_,B_=C0.T;c=V[F].mean(1);furT=(R>G_*1.12)&(G_>B_*1.05)&(R-B_>28)
hat=(c[:,2]>1.66)&(abs(c[:,0])<.30)|(c[:,2]>1.60)&~furT&(c[:,1]<.35)&(abs(c[:,0])<.34)&((G_>=R*.95)|(C0.mean(1)<70))&(c[:,2]>1.655)
red=(R>110)&(G_<70)&(abs(c[:,0])>.33)&(c[:,2]>1.55)
d=np.hypot(c[:,0]-.27,c[:,2]-1.68);torn=(c[:,0]>.27)&(c[:,2]>1.66)&(d>.085+.07*np.sin(np.arctan2(c[:,2]-1.68,c[:,0]-.27)*5+1))
k=(c[:,2]>.45)&~hat&~red&~((c[:,2]>1.64)&(abs(c[:,0])>.24))&~((c[:,2]<1.29)&(abs(c[:,0])<.40))&~((c[:,2]<.90)&(abs(c[:,0])<.52));V=V.copy();ar=(V[:,2]<1.29)&(abs(V[:,0])>.37);V[ar,0]-=np.sign(V[ar,0])*.10;F2=F[k];U2=UV[LT][k];print('kept',k.sum(),'hat',hat.sum(),'torn',torn.sum())
# new ears, painted in a part of the picture nothing uses any more
used=np.isin(tri,np.where(k)[0]);I2=np.pad(np.cumsum(np.cumsum(used,0),1),((1,0),(1,0)));H_=72*KX;a_=I2[H_:,2*H_:]-I2[:-H_,2*H_:]-I2[H_:,:-2*H_]+I2[:-H_,:-2*H_]
while not (a_==0).any():H_-=4*KX;a_=I2[H_:,2*H_:]-I2[:-H_,2*H_:]-I2[H_:,:-2*H_]+I2[:-H_,:-2*H_]
uy,ux=np.argwhere(a_==0)[0];print('ear patch',ux,uy,H_);gy,gx=np.mgrid[0:H_,0:H_];rr=np.hypot(gx-H_/2+.5,gy-H_/2+.5)/(H_/2);p3=np.stack([gx/H_*3,gy/H_*3,gx*0+1.5],-1)
for e,sg in enumerate((-1,1)):
    inn=sm(.72,.58,rr)[...,None];T_=np.array([150,98,58])*(.75+.5*fbm(p3*4))[...,None]*(1-inn)+np.array([196,166,126])*(.75+.45*fbm(p3*4))[...,None]*inn;q2=fbm(p3*1.6+20*e)+(.16 if e else -.09);h_=sm(.54,.60,q2)[...,None];e_=sm(.44,.55,q2)[...,None];T_=T_*(1-.75*e_)+np.array([74,38,18])*.75*e_;T_=T_*(1-h_)+np.array([20,17,17])*(.6+.9*fbm(p3*5))[...,None]*h_
    C[uy:uy+H_,ux+e*H_:ux+(e+1)*H_]=T_;N[uy:uy+H_,ux+e*H_:ux+(e+1)*H_]=(128,128,255)
    a,b=9,18;th=np.linspace(0,np.pi,a+1);ph_=np.linspace(0,2*np.pi,b+1);S=np.array([[np.sin(t)*np.cos(f),-np.cos(t),np.sin(t)*np.sin(f)] for t in th for f in ph_]);S2=S.copy();S2[:,1]=np.where(S[:,1]<0,S[:,1]*(-.15+1.15*np.clip(np.hypot(S[:,0],S[:,2])*1.0,0,1)**2),S[:,1]) # a dish at the front
    pos=S2*[.135,.07,.145]+[sg*.335,.03,1.715];rad=np.hypot(S[:,0],S[:,2]);dirn=np.column_stack([S[:,0],S[:,2]])/np.maximum(rad,1e-6)[:,None];ru=np.where(S[:,1]>.0,.86,np.minimum(rad,.96));uvp=np.column_stack([(ux+e*H_+H_/2+dirn[:,0]*ru*H_/2)/TX,1-(uy+H_/2-dirn[:,1]*ru*H_/2)/TX])
    T3=np.array([q for i in range(a) for j in range(b) for q in([i*(b+1)+j,(i+1)*(b+1)+j,i*(b+1)+j+1],[i*(b+1)+j+1,(i+1)*(b+1)+j,(i+1)*(b+1)+j+1])])
    if e: # the torn one: a ragged bite out of the top
        cut=lambda X,Z:Z-(.05-.45*X+.13*np.sin(X*17+1)+.08*np.sin(X*41));over=cut(S[:,0],S[:,2]);lim=over>0;pos[lim]-=np.array([.30,0,.95])*(over[lim]*.145*.95)[:,None]*[1,0,1];pos[lim,1]=.03+(pos[lim,1]-.03)*.35;uvp[lim]=[(ux+H_+H_*.5)/TX,1-(uy+3*KX)/TX];C[uy:uy+7*KX,ux+int(H_*1.4):ux+int(H_*1.6)]=(17,14,14)
    b0=len(V);V=np.vstack([V,pos]);F2=np.vstack([F2,T3+b0]);U2=np.vstack([U2,uvp[T3]])
# a plain round belly where the uniform was, painted on a strip added under the picture
SH=512*KX;f_=np.linspace(0,2*np.pi,TX);t_=np.linspace(0,np.pi,SH);TT,FF=np.meshgrid(t_,f_,indexing='ij');shape=lambda t,f:np.stack([np.sin(t)*np.sin(f)*.45,.0+np.sin(t)*np.cos(f)*.37,.86+np.cos(t)*.50],-1)
Q=shape(TT,FF);C2=np.array([150,98,58])*(.72+.5*fbm(Q*22))[...,None]*(.9+.2*fbm(Q*5))[...,None];be=(sm(1.0,.86,np.hypot(Q[...,0]/.26,(Q[...,2]-.84)/.34))*(Q[...,1]<0))[...,None];C2=C2*(1-be)+np.array([188,158,118])*(.75+.45*fbm(Q*22))[...,None]*be
seam=(np.exp(-(Q[...,0]/.006)**2)*(Q[...,1]<0))[...,None];st=(np.exp(-(((Q[...,2]*22)%1-.5)/.13)**2)*(abs(Q[...,0])<.03)*(Q[...,1]<0))[...,None];C2=C2*(1-.6*seam);C2=C2*(1-.8*st)+np.array([30,24,22])*.8*st
q2=fbm(Q*4.5+11)+.19*sm(-.1,.5,Q[...,0])-.13*sm(.05,-.5,Q[...,0]);h_=sm(.555,.62,q2)[...,None];e_=sm(.47,.565,q2)[...,None];C2=C2*(1-.75*e_)+np.array([74,38,18])*(.6+.8*fbm(Q*30))[...,None]*.75*e_;as_=(sm(.60,.72,fbm(Q*34+5))*.8)[...,None];cc=np.array([19,16,16])*(.6+.9*fbm(Q*26))[...,None]*(1-as_)+np.array([74,70,68])*as_;C2=C2*(1-h_)+cc*h_
C=np.vstack([C,C2]);N=np.vstack([N,np.full((SH,TX,3),(128,128,255.))]);U2=U2.copy();U2[...,1]=1-(1-U2[...,1])*TX/(TX+SH)
a,b=16,26;tg=np.linspace(0,np.pi,a+1);fg=np.linspace(0,2*np.pi,b+1);G1,G2=np.meshgrid(tg,fg,indexing='ij');pos=shape(G1,G2).reshape(-1,3);uvp=np.column_stack([G2.ravel()/(2*np.pi),1-(TX+KX+G1.ravel()/np.pi*(SH-2*KX))/(TX+SH)]);T3=np.array([q for i in range(a) for j in range(b) for q in([i*(b+1)+j,i*(b+1)+j+1,(i+1)*(b+1)+j],[i*(b+1)+j+1,(i+1)*(b+1)+j+1,(i+1)*(b+1)+j])]);b0=len(V);V=np.vstack([V,pos]);F2=np.vstack([F2,T3+b0]);U2=np.vstack([U2,uvp[T3]])
m=bpy.data.meshes.new('burnt');m.from_pydata(V.tolist(),[],F2.tolist());m.uv_layers.new(name='UVMap').data.foreach_set('uv',U2.ravel());q_=bpy.data.objects.new('burnt',m);bpy.context.collection.objects.link(q_);bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=q_;q_.select_set(True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.delete_loose();bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-5);bpy.ops.object.mode_set(mode='OBJECT')
if len(F2)>TRIS:q_.modifiers.new('d','DECIMATE').ratio=TRIS/len(F2);bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.object.shade_smooth();mt=bpy.data.materials.new('burnt');mt.use_nodes=True;nt=mt.node_tree;bs=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0];bs.inputs['Roughness'].default_value=.95;mt.use_backface_culling=False
def img(A,name,ql,cs):
    f=OUT+name;Image.fromarray(A.clip(0,255).astype('u1')).resize((768*KX,1152*KX) if name=='.c.jpg' else (512*KX,768*KX),Image.LANCZOS).save(f,quality=ql);t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f);t.image.colorspace_settings.name=cs;return t
nt.links.new(img(C,'.c.jpg',88,'sRGB').outputs[0],bs.inputs['Base Color']);nm=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(img(N,'.n.jpg',84,'Non-Color').outputs[0],nm.inputs['Color']);nt.links.new(nm.outputs[0],bs.inputs['Normal']);m.materials.append(mt)
bpy.ops.export_scene.gltf(filepath=OUT,use_selection=True,export_format='GLB',export_image_format='AUTO');print('tris',len(m.polygons),[round(float(a),3) for a in V[F2.ravel()].min(0)],[round(float(a),3) for a in V[F2.ravel()].max(0)])
