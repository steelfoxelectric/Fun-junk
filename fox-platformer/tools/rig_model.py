# Slims a sculpted .glb, gives it bones, and writes <out>.glb for the game (and <out>.fbx, no bones, for Mixamo).
# Run: python rig_model.py fox in.glb out [hd]   (needs bpy, numpy, pillow). hd = the sharp version for computers and strong phones (assets/hd): same bones, nearly all the triangles, pictures twice as big
import bpy,sys,json,struct,io,numpy as np
from PIL import Image
HD=sys.argv[-1]=='hd';who,src,out=(sys.argv[:-1] if HD else sys.argv)[-3:]
# joints: name:(parent,(x,y,z)) in the model's own space, x to its left, -y to the front, z up. mir: also make the other side
C={
'fox':dict(tris=15000,tex=1024,h=1.72,c=(-.052,-.065),J={'hips':(None,(0,.0,.47)),'spine':('hips',(0,.0,.53)),'chest':('spine',(0,.005,.66)),'head':('chest',(0,.0,.835)),
  'arm':('chest',(.135,.01,.775)),'fore':('arm',(.23,.005,.615)),'hand':('fore',(.29,-.035,.505)),'leg':('hips',(.066,.0,.475)),'shin':('leg',(.092,.0,.27)),'foot':('shin',(.105,.02,.075)),
  'tail1':('hips',(.03,.085,.465)),'tail2':('tail1',(.10,.17,.37)),'tail3':('tail2',(.18,.25,.27))},ends={'head':(0,-.01,1.03),'hand':(.315,-.055,.43),'foot':(.115,-.11,.02),'tail3':(.29,.33,.17)}),
'volt':dict(tris=20000,tex=1024,h=1.62,c=(0,-.03),J={'hips':(None,(0,.0,.565)),'spine':('hips',(0,-.005,.64)),'chest':('spine',(0,-.01,.745)),'head':('chest',(0,.0,.905)),
  'arm':('chest',(.098,.01,.845)),'fore':('arm',(.158,.01,.705)),'hand':('fore',(.205,-.012,.575)),'leg':('hips',(.058,.0,.555)),'shin':('leg',(.082,-.005,.345)),'foot':('shin',(.092,.025,.11)),
  'tail1':('hips',(.0,.075,.595)),'tail2':('tail1',(.0,.155,.45)),'tail3':('tail2',(.0,.195,.31))},ends={'head':(0,-.02,1.08),'hand':(.215,-.03,.49),'foot':(.095,-.09,.015),'tail3':(.0,.25,.13)}),
'bear':dict(tris=10000,tex=1024,h=1.98,c=(0,.045),J={'hips':(None,(0,0,.30)),'spine':('hips',(0,0,.38)),'chest':('spine',(0,0,.56)),'head':('chest',(0,0,.745)),
  'arm':('chest',(.25,.0,.665)),'fore':('arm',(.355,-.015,.52)),'hand':('fore',(.40,-.05,.42)),'leg':('hips',(.12,.0,.27)),'shin':('leg',(.125,.0,.15)),'foot':('shin',(.125,.01,.06))},ends={'head':(0,0,1.05),'hand':(.41,-.09,.35),'foot':(.125,-.12,.03)}),
'ryker':dict(tris=9000,tex=768,h=1.84,c=(-.0155,-.01),J={'hips':(None,(0,.02,.47)),'spine':('hips',(0,.02,.54)),'chest':('spine',(0,.015,.66)),'head':('chest',(0,.015,.825)),
  'arm':('chest',(.118,.015,.765)),'fore':('arm',(.225,.01,.62)),'hand':('fore',(.30,-.015,.50)),'leg':('hips',(.065,.02,.47)),'shin':('leg',(.08,.02,.26)),'foot':('shin',(.09,.035,.075)),
  'tail1':('hips',(.0,.09,.56)),'tail2':('tail1',(.04,.19,.40)),'tail3':('tail2',(.10,.24,.27))},ends={'head':(0,0,1.03),'hand':(.335,-.03,.44),'foot':(.095,-.08,.02),'tail3':(.2,.26,.15)}),
}
C['one']=C['guard']=C['bear'];K=C[who]
if HD:K.update(tex=2048,tris=30000 if who in('bear','guard') else 64000 if who=='volt' else 46000)
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
o=[x for x in bpy.data.objects if x.type=='MESH'][0]
bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM');bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
for i in [x for x in bpy.data.images]:i.name=i.name
imgs={('mr' if 'rough' in i.name else 'n' if 'normal' in i.name else 'c'):i for i in bpy.data.images if i.size[0]}
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-5);bpy.ops.mesh.customdata_custom_splitnormals_clear();bpy.ops.object.mode_set(mode='OBJECT')
n=len(o.data.polygons)
if who=='volt': # where on her body each dot of her picture is, for the cleaning up further down. Her face keeps more of its triangles than the rest
    Mv=np.empty(len(o.data.vertices)*3,'f4');o.data.vertices.foreach_get('co',Mv);Mv=Mv.reshape(-1,3);li=np.empty(len(o.data.loops),'i4');o.data.loops.foreach_get('vertex_index',li);U=np.empty(len(li)*2,'f4');o.data.uv_layers[0].data.foreach_get('uv',U);q3=Mv[li].reshape(-1,3,3);u3=U.reshape(-1,3,2)
    R=K['tex'];WH=np.full((R,R,3),np.nan,'f4')
    for w in([1,0,0],[0,1,0],[0,0,1],[.5,.5,0],[0,.5,.5],[.5,0,.5],[.34,.33,.33]):p=np.einsum('k,nkc->nc',w,q3);t=np.einsum('k,nkc->nc',w,u3);WH[np.clip(((1-t[:,1])*R).astype(int),0,R-1),np.clip((t[:,0]*R).astype(int),0,R-1)]=p
    for _ in range(6): # spread over the gaps
        for ax,d in((0,1),(0,-1),(1,1),(1,-1)):z=np.isnan(WH[:,:,0]);WH[z]=np.roll(WH,d,ax)[z]
    WH=np.nan_to_num(WH,nan=-9);del q3,u3,U
def thin(t):m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,t/len(o.data.polygons));bpy.ops.object.modifier_apply(modifier='d')
if who=='volt': # her face gets a third of all the triangles
    thin(300000);c=np.empty(len(o.data.polygons)*3,'f4');o.data.polygons.foreach_get('center',c);c=c.reshape(-1,3);face=(c[:,2]>.90)&(c[:,1]<-.0)&(abs(c[:,0])<.1)
    for pick,t in((face,K['tris']*.36),(None,K['tris']*.64)):
        if pick is None:c=np.empty(len(o.data.polygons)*3,'f4');o.data.polygons.foreach_get('center',c);c=c.reshape(-1,3);pick=~((c[:,2]>.90)&(c[:,1]<-.0)&(abs(c[:,0])<.1))
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_mode(type='FACE');bpy.ops.mesh.select_all(action='DESELECT');bpy.ops.object.mode_set(mode='OBJECT');o.data.polygons.foreach_set('select',pick);o.data.update();bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.decimate(ratio=t/pick.sum());bpy.ops.object.mode_set(mode='OBJECT')
else:thin(K['tris'])
m=o.modifiers.new('t','TRIANGULATE');bpy.ops.object.modifier_apply(modifier='t');bpy.ops.object.shade_smooth()
cx,cy=K['c'];o.data.transform(__import__('mathutils').Matrix.Translation((-cx,-cy,0)));H=max(v.co.z for v in o.data.vertices);S=K['h']/H
bpy.ops.export_scene.fbx(filepath=out+'.fbx',use_selection=True,path_mode='COPY',embed_textures=False)
# 'guard' is the same bear without the earmuffs: they are pressed flat onto his head and painted as fur
soft=None
if who=='guard':
    from PIL import ImageDraw,ImageFilter
    T=1024;im=imgs['c'];a=np.empty(im.size[0]*im.size[1]*4,'f4');im.pixels.foreach_get(a);tx=np.asarray(Image.fromarray((a.reshape(im.size[1],im.size[0],4)[::-1,:,:3]*255).astype('u1')).resize((T,T),Image.BOX)).astype(int)
    uvl=o.data.uv_layers[0].data;soft=Image.new('L',(T,T));dr=ImageDraw.Draw(soft);hit=set()
    yel=lambda c:c[0]>110 and c[1]>.62*c[0] and c[2]<.5*c[1]
    for p in o.data.polygons:
        q=[uvl[l].uv for l in p.loop_indices];c=p.center
        if abs(c.x)<.17 or not .755<c.z<1.02:continue
        pts=[(u.x*T,(1-u.y)*T) for u in q];mid=[sum(t[i] for t in pts)/3 for i in(0,1)]
        smp=[tx[min(T-1,int(y)),min(T-1,int(x))] for x,y in [mid]+[((x+mid[0])/2,(y+mid[1])/2) for x,y in pts]]
        if sum(map(yel,smp))>=2 or abs(c.x)>.222:hit.update(p.vertices);dr.polygon(pts,fill=255,outline=255)
    soft=soft.filter(ImageFilter.MaxFilter(7));print('muff corners',len(hit))
    for i in hit:
        v=o.data.vertices[i].co;d=np.array([v.x/.2,(v.y-.0)/.19,(v.z-.91)/.2]);k=.97/max(.2,np.linalg.norm(d));v.x*=k;v.y*=k;v.z=.91+(v.z-.91)*k
    o.data.update()
# bones on both sides
J,E={},{};one=('hips','spine','chest','head','tail1','tail2','tail3')
for k,(p,at) in K['J'].items():
    for sd,sg in ([('',1)] if k in one else [('L',-1),('R',1)]):
        J[k+sd]=(p if p is None or p in one else p+sd,np.array([at[0]*sg,at[1],at[2]]))
        if k in K['ends']:e=K['ends'][k];E[k+sd]=np.array([e[0]*sg,e[1],e[2]])
nxt={'hips':'spine','spine':'chest','chest':'head','tail1':'tail2','tail2':'tail3',**{a+s:b+s for a,b in(('arm','fore'),('fore','hand'),('leg','shin'),('shin','foot')) for s in 'LR'}}
arm=bpy.data.armatures.new('a');A=bpy.data.objects.new('a',arm);bpy.context.collection.objects.link(A);bpy.context.view_layer.objects.active=A;bpy.ops.object.mode_set(mode='EDIT')
for k,(p,at) in J.items():
    b=arm.edit_bones.new(k);b.head=at;b.tail=E[k] if k in E else J[nxt[k]][1]
    if p:b.parent=arm.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT')
stand=o
if who=='volt': # her fur is many loose layers, which the automatic weights cannot follow: they are worked out on a smooth, closed copy and taken from the nearest spot
    stand=o.copy();stand.data=o.data.copy();bpy.context.collection.objects.link(stand);bpy.context.view_layer.objects.active=stand;m=stand.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=.007;bpy.ops.object.modifier_apply(modifier='r')
bpy.ops.object.select_all(action='DESELECT');stand.select_set(True);A.select_set(True);bpy.context.view_layer.objects.active=A;print(bpy.ops.object.parent_set(type='ARMATURE_AUTO'))
names=list(J);me=o.data;N=len(me.vertices);W=np.zeros((N,len(names)));gi={g.index:names.index(g.name) for g in stand.vertex_groups};P=np.array([v.co for v in me.vertices]);sW=np.zeros((len(stand.data.vertices),len(names)))
for v in stand.data.vertices:
    for g in v.groups:sW[v.index,gi[g.group]]=g.weight
if stand is o:W=sW
else:from scipy.spatial import cKDTree;W=sW[cKDTree(np.array([v.co for v in stand.data.vertices])).query(P)[1]]
bare=W.sum(1)<1e-3;
print('no weight',bare.sum(),'of',N)
seg={k:(J[k][1],E[k] if k in E else J[nxt[k]][1]) for k in names}
def dist(p,a,b):d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-t[:,None]*d,axis=1)
D=np.stack([dist(P,*seg[k]) for k in names],1)
if bare.any():W[bare]=np.eye(len(names))[D[bare].argmin(1)]
# the head and the tail stay whole; arms and legs never pull each other
if who=='ryker':W[P[:,2]>.85]=np.eye(len(names))[names.index('head')] # the cap's bobble hangs by his shoulder: it goes with the head
if who=='volt':
    hi=names.index('head');k=np.clip((P[:,2]-.905)/.02,0,1)*((np.hypot(P[:,0],P[:,1]+.0)>.078)|(P[:,2]>.925)|(P[:,1]<-.045));k=k[:,None];W=W*(1-k)+np.eye(len(names))[hi]*k # all her hair and her jaw go with the head, the collar does not
    ti=[names.index(q) for q in('tail1','tail2','tail3')];T=(abs(P[:,0])<.105)&(P[:,2]<.615)&(P[:,1]>np.interp(P[:,2],[.1,.18,.22,.26,.30,.34,.38,.42,.46,.50,.54,.57,.60],[.12,.120,.103,.092,.078,.064,.058,.057,.058,.060,.066,.073,.071]));W[np.ix_(~T,ti)]=0
    sm=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1));z=P[:,2];lo=sm(.37,.25,z);md=sm(.52,.38,z)*(1-lo);hi_=sm(.565,.61,z)*sm(.13,.08,P[:,1]);X=np.zeros_like(W);X[:,ti[2]]=lo;X[:,ti[1]]=md;X[:,ti[0]]=(1-lo-md)*(1-hi_);X[:,names.index('hips')]=(1-lo-md)*hi_;W[T]=X[T] # the tail bends along its own length and never pulls on a leg
    z=W.sum(1)<1e-4;W[z]=np.eye(len(names))[D[z].argmin(1)]
ed=np.array([e.vertices[:] for e in me.edges])
for _ in range(3): # soften the joints a little
    T=W.copy();c=np.ones(N);np.add.at(T,ed[:,0],W[ed[:,1]]);np.add.at(T,ed[:,1],W[ed[:,0]]);np.add.at(c,ed.ravel(),1);W=T/c[:,None]
W/=W.sum(1,keepdims=True);top=np.argsort(-W,1)[:,:4];w4=np.take_along_axis(W,top,1);w4[w4<.02]=0;w4/=w4.sum(1,keepdims=True)
# corners -> game vertices
me.calc_loop_triangles();uv=np.empty(len(me.loops)*2,'f4');me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2);vi=np.empty(len(me.loops),'i4');me.loops.foreach_get('vertex_index',vi);tl=np.array([t.loops[:] for t in me.loop_triangles])
nr=np.array([v.normal for v in me.vertices]);key=np.column_stack([vi,np.round(uv*16384).astype('i4')]);_,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
f=lambda a:np.column_stack([a[:,0],a[:,2],-a[:,1]]).astype('f4');v=vi[ix];pos=f(P*S)[v];nor=f(nr)[v];tuv=uv[ix].copy();tuv[:,1]=1-tuv[:,1];idx=inv[tl].astype('u4').ravel()
print('TRIS',len(tl),'VERTS',len(v))
buf=bytearray();views=[];acc=[]
def add(a,ct,ty,tg=None,**k):
    while len(buf)%4:buf.append(0)
    b=a.tobytes();views.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(b),**({'target':tg} if tg else {})});buf.extend(b);acc.append({'bufferView':len(views)-1,'componentType':ct,'count':len(a),'type':ty,**k});return len(acc)-1
at={'POSITION':add(pos,5126,'VEC3',34962,min=pos.min(0).tolist(),max=pos.max(0).tolist()),'NORMAL':add(nor,5126,'VEC3',34962),'TEXCOORD_0':add(tuv.astype('f4'),5126,'VEC2',34962),'JOINTS_0':add(top[v].astype('u1'),5121,'VEC4',34962),'WEIGHTS_0':add(w4[v].astype('f4'),5126,'VEC4',34962)}
ii=add(idx,5125,'SCALAR',34963);jp={k:f((J[k][1]*S)[None])[0] for k in names};ib=np.tile(np.eye(4,dtype='f4'),(len(names),1,1))
for i,k in enumerate(names):ib[i,3,:3]=-jp[k]
ibm=add(ib,5126,'MAT4')
images=[]
for k,q in(('c',90),('n',90),('mr',85)):
    im=imgs[k];a=np.empty(im.size[0]*im.size[1]*4,'f4');im.pixels.foreach_get(a);a=(a.reshape(im.size[1],im.size[0],4)[::-1,:,:3]*255+.5).astype('u1');T=K['tex']//(2 if k=='mr' else 1)
    r=Image.fromarray(a).resize((T,T),Image.BOX if k!='c' else Image.LANCZOS);
    if soft:
        g=soft.resize((T,T)).filter(ImageFilter.GaussianBlur(2));px=np.asarray(r).astype(float)
        if k=='c':l=px.mean(2,keepdims=True)/max(1,px[np.asarray(g)>200].mean());rng=np.random.default_rng(1);px=np.array([168,112,66])*(.9+.1*l)*(1+rng.normal(0,.05,(T,T,1)))
        else:px=np.zeros_like(px)+([128,128,255] if k=='n' else [0,225,0])
        r=Image.composite(Image.fromarray(px.clip(0,255).astype('u1')),r,g)
    if who=='volt' and k=='c': # the model maker cannot spell: wipe its letters off chest and back (cast.js writes the real name), and calm the blue smears on the forearms
        px=np.asarray(r).astype(float);x,y,z=WH[:,:,0],WH[:,:,1],WH[:,:,2];mx=px.max(2);mn=px.min(2)
        from scipy import ndimage as nd
        t=((z>.79)&(z<.865)&(abs(x)<.085)&(mn>45)&(mx-mn<70));t=nd.binary_dilation(t,iterations=max(2,T//400))|(((abs(x)<.06)&(y>.02)&(z>.795)&(z<.85)|(abs(x)>.032)&(abs(x)<.076)&(y<-.02)&(z>.824)&(z<.849))&(px[:,:,2]-px[:,:,0]<60));base=np.median(px[(z>.72)&(z<.79)&(abs(x)<.05)&(mx<60)],0);px[t]=base
        r=Image.fromarray(px.clip(0,255).astype('u1'))
    if who=='volt' and k=='n': # the letters were pressed in as well
        from scipy import ndimage as nd
        px=np.asarray(r).astype(float);W2=WH if T==R else WH[::R//T,::R//T];x,y,z=W2[:,:,0],W2[:,:,1],W2[:,:,2];t=((abs(x)<.06)&(y>.02)&(z>.795)&(z<.85))|((abs(x)>.03)&(abs(x)<.082)&(y<-.02)&(z>.822)&(z<.852));t=nd.gaussian_filter(t.astype(float),3)[:,:,None];r=Image.fromarray((px*(1-t)+np.array([128,128,255])*t).clip(0,255).astype('u1'))
    r.save(f'{out}.{k}.png')
    b=io.BytesIO();r.save(b,'JPEG',quality=q-6*HD,subsampling=0 if k=='n' else 2)
    while len(buf)%4:buf.append(0)
    views.append({'buffer':0,'byteOffset':len(buf),'byteLength':b.tell()});buf.extend(b.getvalue());images.append({'bufferView':len(views)-1,'mimeType':'image/jpeg'});print(k,b.tell())
if who=='volt': # her suit lines, eyes and tail tip glow
    e=np.asarray(Image.open(f'{out}.c.png').convert('RGB').resize((K['tex']//2,)*2,Image.BOX)).astype(float);g=np.clip((e[:,:,2]-e[:,:,0]-85)/70,0,1);w2=WH[::2,::2];g=np.where(w2[:,:,2]>.9,0,np.where((w2[:,:,1]>.1)&(w2[:,:,2]<.4),g*.3,g))[:,:,None];b=io.BytesIO();Image.fromarray((e*g).astype('u1')).save(b,'JPEG',quality=85)
    while len(buf)%4:buf.append(0)
    views.append({'buffer':0,'byteOffset':len(buf),'byteLength':b.tell()});buf.extend(b.getvalue());images.append({'bufferView':len(views)-1,'mimeType':'image/jpeg'})
nodes=[{'name':k,'translation':(jp[k]-(jp[J[k][0]] if J[k][0] else 0)).tolist()} for k in names]
for i,k in enumerate(names):
    c=[j for j,q in enumerate(names) if J[q][0]==k]
    if c:nodes[i]['children']=c
nodes.append({'name':'skin','mesh':0,'skin':0})
while len(buf)%4:buf.append(0)
js={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0,len(nodes)-1]}],'nodes':nodes,'skins':[{'joints':list(range(len(names))),'inverseBindMatrices':ibm,'skeleton':0}],'meshes':[{'primitives':[{'attributes':at,'indices':ii,'material':0}]}],
 'materials':[{'name':who,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicRoughnessTexture':{'index':2}},'normalTexture':{'index':1},**({'emissiveTexture':{'index':3},'emissiveFactor':[1,1,1]} if len(images)>3 else {})}],'textures':[{'source':i} for i in range(len(images))],'images':images,'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':len(buf)}]}
t=json.dumps(js).encode();t+=b' '*(-len(t)%4);open(out+'.raw.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(t)+len(buf))+struct.pack('<I4s',len(t),b'JSON')+t+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
