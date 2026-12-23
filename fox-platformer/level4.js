// CYBERFOX Chapter 4: the control room, top of Fuzz Tech Tower. The room, the drowsy song, the three switches and Number One, the first bear.
// Movement, camera, rifle and the ordinary bears are in squad.js; everything special to this chapter is here.
const N=Math.PI,E=Math.PI/2,S_=0,W=-Math.PI/2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const ID=4,TITLE='THE CONTROL ROOM',BLURB='Chapter 4. Whatever you do, stay awake.',CALL=['g1','g2','g3','g4'],GOAL='Stopped the lullaby',INTRO=['o1','o2'],CHIPS=3;
export const START={x:-17.4,z:0},CASE=null,SPARE=[-17.6,2.7,10.2];
export const BARRELS=[[18.9,-10.6],[5.6,9]];
export const LOCKS=[{x:0,z:-10.9},{x:17.9,z:5.4},{x:0,z:10.9}]; // the switches, in order
const BOOTHS=[[-9.5,-1],[9.5,-1],[-9.5,1],[9.5,1]];
export const SQUAD=[ // all in earmuffs: the song does nothing to them
  {boss:true,round:[[5,0,E,1.6],[5,-5],[-5,-5,W,1.4],[-5,5],[5,5,S_,1.2]]},
  {round:[[14.8,-5,N,1.6],[14.8,4.6,S_,1.8]]},
  {round:[[-5.4,7.4,W,1.6],[5,7.4,E,1.6]]}];
export const POOLS=[[0,0,9,'255,60,170',.6],[-15,0,8,'60,150,255',.35],[0,-9,6,'60,220,255',.4],[0,9,6,'60,220,255',.4],[16,4,7,'60,220,255',.4],[-9.5,-8,5,'90,255,190',.4],[9.5,-8,5,'90,255,190',.4],[-9.5,8,5,'90,255,190',.4],[9.5,8,5,'90,255,190',.4]];
export const HOLOS=[['corp',0x0090ff,4.6,1.75,-20.05,6.6,0,E,.8]];
export const LIGHTS=[[0xff4fb0,0,5,0],[0x3fb4ff,12,4.2,3]];
// how the song and the boss are tuned
export const SONG=10,QUIET=8,SLEEPY=5.5,FLIP=2.4,NOD=2.4,HITS=3;
const M=2.2,R=1.35; // half the music box, and how wide Number One is

export function build({THREE,scene,mat,neonMat,mesh,bx,cyl,sph,solid,board,T,face,sign,metal,crateM,crateTop,cyanN,BOXG}){
  const pinkN=neonMat(0xff3fae,1.7),cue=neonMat(0xff3fae,2.2),dark=mat(0x1a1f2b),steel=mat(0x39424f),brass=mat(0xb5862c),brassD=mat(0x7a5718),wood=mat(0x5a2c22);
  for(const s of[-1,1])bx(40,.1,.1,cyanN,0,6.9,s*11.93);bx(.1,.1,24,pinkN,-20.15,5.6,0);bx(.12,.12,24,pinkN,19.7,5.6,0);
  // the city through tall windows
  let k=11;const r=()=>(k=(k*16807)%2147483647)/2147483647;
  const city=(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0b1840');g.addColorStop(.55,'#2a58a8');g.addColorStop(1,'#a04fb0');x.fillStyle=g;x.fillRect(0,0,w,h);
    for(let L=0;L<3;L++)for(let i=0;i<w;){const bw=26+r()*52,bh=h*(.22+r()*.4)*(1-L*.16);x.fillStyle=['#1a3468','#11224a','#0a142e'][L];x.fillRect(i,h-bh,bw,bh);for(let a=i+5;a<i+bw-6;a+=8)for(let b=h-bh+8;b<h;b+=11)if(r()<.33){x.fillStyle=['#ffcf7a','#7fe0ff','#ff8fd0'][r()*3|0];x.globalAlpha=.35+r()*.6;x.fillRect(a,b,4,6);}x.globalAlpha=1;i+=bw+2;}
    x.strokeStyle='rgba(190,220,255,.16)';for(let i=0;i<130;i++){const a=r()*w,b=r()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a-5,b+22+r()*30);x.stroke();}
    x.fillStyle='#10151f';for(let i=0;i<=4;i++)x.fillRect(i*(w-10)/4,0,10,h);x.fillRect(0,0,w,10);x.fillRect(0,h-10,w,10);x.fillRect(0,h*.68,w,6);};
  for(const s of[-1,1])for(const x of[-14.6,14.6])board(8.6,4.3,x,3.9,s*11.85,s<0?0:N,city,1024);
  for(const s of[-1,1])board(7,4.3,-20,3.4,s*7,E,city,1024);
  // wall of sleeping customers: what the song is for
  for(const s of[-1,1])board(5.8,2.35,0,4.5,s*11.2,s<0?0:N,(x,w,h)=>{x.fillStyle='#04101f';x.fillRect(0,0,w,h);T(x,'CITY SLEEP STATUS',w/2,42,'bold 34px sans-serif','#8fe6ff');for(let i=0;i<8;i++)for(let j=0;j<3;j++){const X=70+i*(w-140)/7,Y=88+j*62;x.fillStyle='#0d2a4c';x.fillRect(X-36,Y-26,72,50);x.fillStyle=(i*3+j)%7?'#5cc0ff':'#ffd070';x.beginPath();x.arc(X-10,Y+2,12,0,7);x.fill();T(x,'z',X+14,Y-2,'bold 20px sans-serif','#cfeaff');}T(x,'99.2% OBEDIENT',w/2,h-14,'bold 28px sans-serif','#ff8fd0');},700);
  // control desks along the walls
  const desk=(x,z,w,ry)=>{const s=Math.abs(ry)===E;solid(x,z,s?1:w,s?w:1,.9,dark);for(let i=0;i<w/1.1-1;i++){const o=(i+.5)*1.1-w/2+.3;bx(s?.06:.7,.4,s?.7:.06,neonMat([0x35d6ff,0xff3fae,0x40ff90][i%3],1.1),s?x:x+o,1.15,s?z+o:z);}};
  desk(-4.6,-11.2,4,0);desk(4.6,-11.2,4,0);desk(-4.6,11.2,3.4,0);desk(18.9,-5.4,5,E);
  // quiet booths: open toward the middle of the room
  const glass=new THREE.MeshBasicMaterial({color:0x6fffd0,transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide}),mint=neonMat(0x40ffb0,1.8),foam=mat(0x2b4a48);
  for(const[x,s]of BOOTHS){for(const m of[-1,1]){solid(x+m*1.4,s*9.8,.16,3.4,2.6,foam,false);bx(.06,2.3,3.3,glass,x+m*1.4,1.35,s*9.8);bx(.16,.24,3.4,foam,x+m*1.4,.12,s*9.8);bx(.2,2.7,.2,foam,x+m*1.4,1.35,s*8.1);bx(.05,2.6,.05,mint,x+m*1.4,1.35,s*7.98);}
    bx(2.7,2.6,.12,foam,x,1.3,s*11.5);for(let i=0;i<4;i++)for(let j=0;j<4;j++)bx(.5,.5,.1,i+j&1?dark:foam,x-.95+i*.63,.45+j*.62,s*11.42);bx(3.1,.16,3.7,dark,x,2.7,s*9.75);bx(2.5,.04,3,mat(0x1d5a4c),x,.03,s*9.8);
    sign('QUIET BOOTH','#7dffd0',2.6,.5,x,3.1,s*7.95,s<0?0:N);}
  // stacked crates: a way up to the spare chip
  solid(-17.6,8.2,1.7,1.7,1,crateM);bx(1.76,.06,1.76,crateTop,-17.6,1,8.2);solid(-17.6,10.2,1.9,1.9,2,crateM);bx(1.96,.06,1.96,crateTop,-17.6,2,10.2);
  // the switches: big levers, each under a column of light when it is next
  const sw=LOCKS.map((L,i)=>{solid(L.x,L.z,1,.8,1,steel);const g=new THREE.Group();g.position.set(L.x,1,L.z);g.rotation.y=[0,W,N][i];scene.add(g);const m=new THREE.MeshBasicMaterial({color:0xff4058,toneMapped:false});bx(.7,.08,.5,dark,0,.04,0,g);const a=new THREE.Group();a.position.y=.08;g.add(a);bx(.09,.75,.09,brass,0,.36,0,a);const b=mesh(new THREE.SphereGeometry(.15,12,9),m,0,.78,0,a);
    const col=mesh(new THREE.CylinderGeometry(.75,.75,7,20,1,true),new THREE.MeshBasicMaterial({color:0x35d6ff,transparent:true,opacity:.14,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),L.x,3.5,L.z);return{m,a,col};});
  // the giant music box
  solid(0,0,M*2,M*2,3.3,wood,false);
  const box=new THREE.Group();scene.add(box);bx(M*2,1.1,M*2,wood,0,.55,0,box);bx(M*2+.24,.14,M*2+.24,brass,0,1.12,0,box);bx(M*2+.3,.2,M*2+.3,brassD,0,.1,0,box);for(const a of[-1,1])for(const b of[-1,1]){sph(.26,.26,.26,brass,a*M,.2,b*M,box);bx(.16,2.3,.16,brass,a*(M-.1),2.2,b*(M-.1),box);}
  for(const s of[-1,1]){bx(M*1.7,.07,.07,cue,0,.6,s*(M+.05),box);bx(.07,.07,M*1.7,cue,s*(M+.05),.6,0,box);}
  const works=new THREE.Group();works.rotation.y=E;box.add(works);const drum=new THREE.Group();drum.position.set(0,2.15,0);works.add(drum);const d=mesh(new THREE.CylinderGeometry(.92,.92,3.5,28),brass,0,0,0,drum);d.rotation.z=E;for(const s of[-1,1]){const q=mesh(new THREE.CylinderGeometry(1.12,1.12,.16,28),brassD,s*1.75,0,0,drum);q.rotation.z=E;}
  {const n=150,q=new THREE.InstancedMesh(BOXG,mat(0xffe0a0),n),X=new THREE.Matrix4(),e=new THREE.Euler(),Q=new THREE.Quaternion(),P=new THREE.Vector3(),Z=new THREE.Vector3(.07,.13,.05);for(let i=0;i<n;i++){const a=r()*6.283;e.set(a,0,0);P.set(-1.55+Math.floor(r()*18)*.182,Math.cos(a)*.97,Math.sin(a)*.97);X.compose(P,Q.setFromEuler(e),Z);q.setMatrixAt(i,X);}q.frustumCulled=false;drum.add(q);}
  const comb=new THREE.Group();comb.position.set(0,2.15,1.25);works.add(comb);for(let i=0;i<14;i++)bx(.16,.05,.9-.03*i,steel,-1.5+i*.23,0,.1,comb);
  const lid=new THREE.Group();lid.position.set(0,3.35,0);box.add(lid);bx(M*2+.1,.18,M*2+.1,wood,0,0,0,lid);bx(M*2+.24,.08,M*2+.24,brass,0,-.1,0,lid);const horns=[];
  for(let i=0;i<4;i++){const h=new THREE.Group();h.rotation.y=i*E;lid.add(h);const c=mesh(new THREE.CylinderGeometry(.95,.16,1.5,18,1,true),new THREE.MeshLambertMaterial({color:0xb5862c,side:THREE.DoubleSide}),0,.75,1.15,h);c.rotation.x=1.05;mesh(new THREE.TorusGeometry(.95,.05,6,22),cue,0,1.12,1.8,h).rotation.x=1.05-E;horns.push(h);}
  const dancer=new THREE.Group();dancer.position.y=.1;lid.add(dancer);sph(.3,.32,.27,brass,0,.75,0,dancer);sph(.23,.21,.2,brass,0,1.2,0,dancer);for(const s of[-1,1])sph(.09,.09,.06,brass,s*.17,1.38,0,dancer);cyl(.5,.05,.5,cue,0,.6,0,dancer);cyl(.05,.5,.05,brass,0,.25,0,dancer);
  const crackM=new THREE.MeshBasicMaterial({color:0xffd27a,toneMapped:false}),cracks=[0,1,2].map(i=>{const g=new THREE.Group();box.add(g);for(let j=0;j<4;j++)for(let q=0;q<5;q++){const s=j%2?1:-1,ax=j<2,t=(q-2)*.4+(i-1)*1.1,y=.3+q*.17,z=s*(M+.03),b=bx(ax?.3:.03,.035,ax?.03:.3,crackM,ax?t:z,y,ax?z:t,g);b.rotation[ax?'z':'x']=(q%2?.9:-.5)*(ax?1:-1);}return g;});
  sign('NO EXIT','#ff6a7a',2.4,.6,19.7,4.4,0,W);
  return {box,animate(t,o){const v=o.v||{};const on=v.song,b=v.broken;
    drum.rotation.x=on?t*1.1:drum.rotation.x;dancer.rotation.y=on?t*1.6:dancer.rotation.y;cue.emissive.setHex(b?0x201018:on?(v.left<2.4&&Math.sin(t*14)>0?0x35d6ff:0xff3fae):0x35d6ff);
    const w=(v.boss?.03:0)+(v.hit||0)*.12;box.rotation.z=b?.09:Math.sin(t*31)*w;box.rotation.x=b?-.06:Math.sin(t*27+1)*w;box.position.y=b?-.25:0;lid.rotation.z=b?.5:(v.cracks||0)*.07;lid.position.y=b?2.2:3.35;lid.position.x=b?.9:0;drum.position.y=b?1.5:2.15;
    horns.forEach((h,i)=>{h.visible=i>=(v.cracks||0);h.scale.setScalar(on?1+.035*Math.sin(t*8+i):1);});dancer.visible=!b;cracks.forEach((c,i)=>c.visible=i<(v.cracks||0));crackM.color.setHex(Math.sin(t*9)>0?0xffd27a:0xff7a3a);
    sw.forEach((s,i)=>{const done=i<v.step,cur=i===v.step&&!v.boss;s.m.color.setHex(done?0x40ff90:cur?0xffe45e:0x5a2030);s.a.rotation.x=done?.9:cur?-.7+1.6*(v.flip||0):-.7;s.col.visible=cur&&!v.flip;s.col.material.opacity=.13+.05*Math.sin(t*4);});}};
}

// The rules of this chapter. `a` is what squad.js lends it: the fox, the bears, sounds, messages and a few actions
export function play(a){
  const{fox,bears,big,sfx,lullaby,toast,chat,say,setObj,fluff,boom,hurtFox,pop,gone,release,fx,win,THREE,mesh,bx,sph,cyl,mat,doze:el,sprite}=a;
  const V={song:true,left:0,step:0,flip:0,cracks:0,boss:false,broken:false,hit:0};let t=-3,doze=0,nod=0,flipping=false,endT=0,bossT=0,hud='',warned=false,ever=false;
  const zz=sprite('Z','#ffd0f0',1);
  // Number One's looks: a wind-up key, a bow tie and a medal
  const key=new THREE.Group();
  a.dress(()=>{const gold=mat(0xd9a53a),red=mat(0xa52438),h=big.parts.head,r=big.root;key.position.set(0,.95,-.5);r.add(key);const s=mesh(new THREE.CylinderGeometry(.05,.05,.4,8),gold,0,0,-.18,key);s.rotation.x=E;for(const m of[-1,1]){const q=mesh(new THREE.TorusGeometry(.17,.055,8,16),gold,m*.2,0,-.42,key);q.scale.y=.8;}
    for(const m of[-1,1]){const q=mesh(new THREE.ConeGeometry(.15,.26,8),red,m*.15,1.2,.5,r);q.rotation.z=m*E;}sph(.07,.07,.07,gold,0,1.2,.54,r);const md=mesh(new THREE.CylinderGeometry(.15,.15,.04,18),gold,.27,.92,.53,r);md.rotation.x=E;bx(.035,.16,.03,mat(0x3a2408),.27,.92,.56,r);
    const b=mat(0xb8d8e8),st=mat(0x24303a);const e=mesh(new THREE.CylinderGeometry(.11,.11,.05,16),b,.18,.09,.4,h);e.rotation.x=E;for(const x of[-1,1])for(const y of[-1,1])sph(.018,.018,.02,st,.18+x*.035,.09+y*.035,.43,h);big.baton&&(big.baton.visible=false);});
  const inBooth=()=>BOOTHS.some(([x,s])=>Math.abs(fox.x-x)<1.35&&fox.z*s>8.2);
  const B={st:'off',tm:0,cd:0,v:0,run:0,drop:0,dir:1};
  const speed=()=>1-.5*doze;
  const show=y=>{big.root.visible=big.sh.visible=y;};
  function begin(from){V.boss=true;V.step=3;B.st='wait';B.tm=from?1.2:6.5;show(false);}
  function wind(){B.st='wind';B.tm=[1.15,1,.85][V.cracks]||.85;sfx('creak');sfx('squeak');}
  const through=()=>{let x0=big.x,z0=big.z,dx=fox.x-x0,dz=fox.z-z0,t0=0,t1=1;for(const[p,q]of[[x0,dx],[z0,dz]]){if(Math.abs(q)<1e-6){if(Math.abs(p)>M)return false;}else{let u=(-M-p)/q,w=(M-p)/q;if(u>w)[u,w]=[w,u];t0=Math.max(t0,u);t1=Math.min(t1,w);}}return t0<t1;};
  // what his round body runs into at a spot: 'box' the music box, 'wall' anything else
  function bump(x,z){const c=(x0,x1,z0,z1)=>{const px=clamp(x,x0,x1),pz=clamp(z,z0,z1);return Math.hypot(x-px,z-pz)<R;};if(c(-M,M,-M,M))return'box';if(Math.abs(x)>19.3-R||Math.abs(z)>11.3-R)return'wall';for(const s of a.solids)if(s.top>.6&&!(s.x0===-M&&s.z0===-M)&&c(s.x0,s.x1,s.z0,s.z1))return'wall';return'';}
  function move(vx,vz,dt){let ok=false;if(!bump(big.x+vx*dt,big.z)){big.x+=vx*dt;ok=true;}if(!bump(big.x,big.z+vz*dt)){big.z+=vz*dt;ok=true;}return ok;}
  const turn=(to,w,dt)=>{let d=(to-big.h)%(2*N);if(d>N)d-=2*N;if(d<-N)d+=2*N;big.h+=d*Math.min(1,w*dt);};
  function hug(){B.st='gloat';B.tm=1.9;B.cd=1.4;hurtFox(big.x,big.z,'big');sfx('squeak');say(big,'bighug',2);}
  function crack(){V.cracks++;V.hit=1;B.st='hugbox';B.tm=2.3;fx({shake:1,stop:.09,kick:1,x:0,y:1.6,z:0});sfx('clang');sfx('boom',.55);for(let i=0;i<4;i++)fluff(big.x*.6,1+i*.5,big.z*.6);a.sparks(big.x*.55,1.8,big.z*.55,26);lullaby(0);
    if(V.cracks>=HITS){finish();return;}t=SONG+3.5;toast(V.cracks===1?'CRACK! Two more':'CRACK! One more');chat(V.cracks===1?'h1':'h2');say(big,'bigbox',2.2);}
  function finish(){V.broken=true;a.endChat();a.hud(hud='');endT=3.6;B.st='gone';fox.inv=99;boom(0,1.4,0,1.5);boom(big.x*.7,1.2,big.z*.7,1.1);sfx('boom');sfx('pop');sfx('down');fx({shake:1.15,stop:.12,slow:1.3,kick:1.2,x:0,y:1.6,z:0});for(let i=0;i<9;i++)fluff(big.x+(Math.random()-.5)*2,.8+Math.random()*2.4,big.z+(Math.random()-.5)*2);show(false);toast('THE SONG HAS STOPPED');
    for(const g of bears)if(!gone(g)){release(g);g.state='sleep';g.timer=1e9;g.chip=0;g.hunt=false;g.vx=g.vz=0;}}
  function updBig(dt){B.cd-=dt;B.tm-=dt;const dx=fox.x-big.x,dz=fox.z-big.z,d=Math.hypot(dx,dz)||.01,to=Math.atan2(dx,dz);big.t+=dt;let pose='alert',sp=0;
    if(B.st==='wait'){if(B.tm<=0){B.st='drop';B.drop=10;B.v=0;big.x=fox.x>0?-8.5:8.5;big.z=0;big.h=fox.x>0?E:W;big.motion.reset();show(true);sfx('alarm');}return;}
    if(B.st==='off'||B.st==='gone')return;
    if(B.st==='drop'){B.v+=26*dt;B.drop=Math.max(0,B.drop-B.v*dt);if(!B.drop){B.st='roar';B.tm=1.9;fx({shake:1.15,kick:.8,stop:.05,x:big.x,y:.4,z:big.z});sfx('thud');sfx('boom',.5);for(let i=0;i<4;i++)fluff(big.x,.4,big.z);say(big,'big',2.6);chat('b1','b2');for(const g of bears)if(!gone(g)&&Math.hypot(g.x-big.x,g.z-big.z)<2){release(g);pop(g);}}}
    else if(B.st==='roar'){turn(to,3,dt);if(B.tm<=0){B.st='walk';B.cd=1.2;}}
    else if(B.st==='walk'){pose='patrol';turn(to,4,dt);const v=[2.6,3,3.4][V.cracks]||3.4,hid=through(),md=Math.hypot(big.x,big.z);
      if(hid&&V.cracks){ // he has learned: he comes round the music box after you, so you have to keep it between you
        const q=Math.max(.01,md),v2=v*1.15,k=clamp((6.3-md)*1.2,-1,1);if(move((-big.z/q*B.dir+big.x/q*k)*v2,(big.x/q*B.dir+big.z/q*k)*v2,dt))sp=v2;else B.dir*=-1;}
      else if(!hid&&d>1.6){if(move(dx/d*v,dz/d*v,dt))sp=v;}else if(hid&&md<7.2){const q=Math.max(.01,md);if(move(big.x/q*v,big.z/q*v,dt))sp=v;} // the music box is in the way: he backs up for a run at it
      if(B.cd<=0&&(!hid||md>(V.cracks?5.4:6.6)||B.cd<-1.6)&&(d<17||B.cd<-2.5))wind();}
    else if(B.st==='wind'){pose='wind';if(B.tm>.32)turn(to,9,dt);if(B.tm<=0){B.st='charge';B.tm=2;B.run=0;big.cx=Math.sin(big.h);big.cz=Math.cos(big.h);sfx('alert');say(big,'bigrun',1.2);}}
    else if(B.st==='charge'){pose='chase';const v=Math.min(12.5,5+B.run*3);sp=v;const n=Math.ceil(v*dt/.12);let hit='';for(let i=0;i<n&&!hit;i++){const s=v*dt/n,x=big.x+big.cx*s,z=big.z+big.cz*s;hit=bump(x,z);if(!hit){big.x=x;big.z=z;B.run+=s;}}
      for(const g of bears)if(!gone(g)&&Math.hypot(g.x-big.x,g.z-big.z)<1.9){release(g);const m=g.mate;if(m&&m.mate===g&&!gone(m))pop(m);pop(g);toast('Number One hugged his own guard');}
      if(hit==='box'){if(B.run>2.5)crack();else{B.st='daze';B.tm=1;sfx('thud');toast('Too close. He needs a run-up');}}
      else if(hit||B.tm<=0){B.st='daze';B.tm=1.5;if(hit){fx({shake:.7,x:big.x,y:1,z:big.z});sfx('thud');fluff(big.x+big.cx,1.6,big.z+big.cz);say(big,'bigwall',1.8);}}}
    else if(B.st==='hugbox'){pose='hug';if(B.tm<=0){B.st='daze';B.tm=1.2;}}
    else if(B.st==='daze'){pose='cower';if(B.tm<=0){B.st='walk';B.cd=[1.6,3.6,4.6][V.cracks]||4;B.dir=Math.random()<.5?1:-1;}}
    else if(B.st==='gloat'){pose='alert';if(B.tm<=0){B.st='walk';B.cd=1.2;}}
    if((B.st==='charge'&&d<2.1||B.st==='walk'&&d<1.75)&&fox.y<3&&fox.inv<=0&&!inBooth())hug();
    const f0=Math.floor(big.anim/N);big.anim+=a.stride(sp,true)*dt*.72;if(sp&&Math.floor(big.anim/N)!==f0){const q=clamp(1.3-d/16,.25,1);sfx('stomp',q);fx({shake:.34*q});}
    big.pose=pose;big.sp=sp;
  }
  function pose(dt){if(!big.root.visible)return;const p=big.P||(big.P=Object.create(big)),st=big.pose||'alert';p.state=st==='wind'?'alert':st==='cower'?'flee':st;p.phase='cower';p.timer=1;big.motion.bearPose(dt,p,{wakeLeft:1});
    big.root.scale.multiplyScalar(2.35);big.root.position.y=big.root.position.y*2.2+B.drop;if(st==='wind'){big.root.rotation.x-=.22;big.root.position.x+=Math.sin(big.t*60)*.05;}big.root.updateMatrixWorld();
    key.rotation.z=big.t*(B.st==='wind'?14:B.st==='charge'?9:1.5);big.sh.position.set(big.x,.03,big.z);big.sh.scale.setScalar(3*(1-B.drop*.06));big.eyeM.color.setHex(B.st==='daze'||B.st==='hugbox'?0xffc040:0xff3020);}
  return {V,B,get doze(){return doze},set doze(v){doze=v},get nod(){return nod},get t(){return t},set t(v){t=v},begin,inBooth,crack,
    reset(keep){const s=V.step,c=V.cracks,b=V.boss;Object.assign(V,{step:0,flip:0,cracks:0,boss:false,broken:false,hit:0});doze=nod=endT=0;flipping=false;hud='';B.st='off';B.drop=0;big.x=0;big.z=40;big.anim=0;show(false);t=keep?4:-3;zz.visible=false;if(keep){V.step=s;if(b){V.cracks=c;begin(true);}}else warned=ever=false;},
    speed,frozen:()=>nod>0||V.broken,
    update(dt){
      if(V.broken){lullaby(0);V.song=false;V.flip=0;doze=Math.max(0,doze-dt);fox.inv=9;if(endT>0&&(endT-=dt)<=0)win();return;}
      const L=SONG+QUIET;t+=dt;if(t>=L)t-=L;const on=t<SONG&&t>=0,was=V.song;V.song=on;V.left=on?SONG-t:t<0?-t:L-t;V.hit=Math.max(0,V.hit-dt*1.4);if(was&&!on)sfx('chime');
      const booth=inBooth();lullaby(on?(t>SONG-2.6?2:1):0,booth?.22:1);
      if(nod>0){nod-=dt;if(nod<=0){doze=.4;sfx('squeak');toast('Wake up!');}}
      else{doze=clamp(doze+(booth?-dt/.8:on?dt/SLEEPY:-dt/2.2),0,1);if(doze>=1){nod=NOD;flipping=false;a.dropAim();sfx('down');toast('Flint nodded off');}}
      if(flipping){if(nearSwitch()&&nod<=0){V.flip+=dt/FLIP;if(V.flip>=1){flipping=false;V.flip=0;V.step++;sfx('unlock');sfx('clang');fx({shake:.35});toast('SWITCH '+V.step+' OF 3');if(V.step<3)chat('p'+V.step);else{chat('p3');begin(false);}}}else if(!nearSwitch()){flipping=false;V.flip=0;}}
      updBig(dt);
      const n=Math.max(1,Math.ceil(V.left)),h=on?'<span style="color:#ff8fd0">\u266A SONG '+n+'</span>':'<span style="color:#8ff3ff">QUIET '+n+'</span>';if(h!==hud)a.hud(hud=h);},
    use(){if(nearSwitch()&&!flipping){flipping=true;V.flip=.001;sfx('fuse');}},
    prompt:()=>nearSwitch()&&!flipping&&nod<=0?['USE: pull the switch',true]:['',false],
    bar:()=>flipping?V.flip:-1,
    targets:()=>V.boss&&big.root.visible&&B.st!=='drop'&&B.st!=='gone'?[big]:[],
    blast(x,z){if(!V.boss||!['walk','wind','roar','gloat','charge'].includes(B.st)||Math.hypot(x-big.x,z-big.z)>4.4)return;B.st='daze';B.tm=2.2;say(big,'bigwall',1.8);toast('That only made him dizzy');},
    bounce(){sfx('clang');toast('It bounced off! Chips don\u2019t work on him');},
    objective(common){if(V.broken){setObj('end','The song has stopped','');return;}if(nod>0){setObj('nod','Zzz...','');return;}
      if(doze>.45&&V.song&&!inBooth()){setObj('doze','You\u2019re getting sleepy','Get in a quiet booth');return;}if(common())return;
      if(flipping){setObj('f'+(V.flip*10|0),'Pulling the switch \u2014 '+(V.flip*100|0)+'%','Stay close');return;}
      if(!V.boss)setObj('s'+V.step+(inBooth()&&V.song?'b':''),inBooth()&&V.song?'Safe from the song in here':'Pull the lit switch \u2014 '+V.step+' of 3 done',inBooth()&&V.song?'Go when it stops':'Look for the column of light');
      else if(B.st==='wait'||B.st==='drop')setObj('bw','What was that?','');
      else if(B.st==='wind')setObj('bwind','HE\u2019S WINDING UP!','Get behind the music box');
      else if(B.st==='charge')setObj('bch','MOVE!','');
      else setObj('b'+V.cracks,'Make him charge into the music box',(V.cracks?'He\u2019s coming around it! Stay on the far side. ':'Keep it between you and him. ')+(HITS-V.cracks)+' to go');},
    animate(dt,time){pose(dt);const k=nod>0?1:doze;el.style.setProperty('--d',(a.playing()?k:0).toFixed(3));el.style.setProperty('--l',(a.playing()?(nod>0?.42:Math.max(0,k-.35)*.26*(1+.35*Math.sin(time*2.2))):0).toFixed(3));
      if(nod>0){fox.body.rotation.x+=.35;fox.head.rotation.x+=.6+.1*Math.sin(time*3);}zz.visible=nod>0;if(nod>0)zz.position.set(fox.x,fox.y+2.1+Math.sin(time*2)*.12,fox.z);}
  };
  function nearSwitch(){if(V.boss||V.step>2)return false;const L=LOCKS[V.step];return Math.hypot(fox.x-L.x,fox.z-L.z)<1.95&&fox.y<1.5;}
}
