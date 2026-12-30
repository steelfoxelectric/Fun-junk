// The Fuzz Tech night sentry: a white bear head on a wall arm. One red eye is the searchlight, and sleep darts come out of its mouth.
// Once locked on it turns to follow you, even after you run underneath.
// It sweeps, and if the light finds you it locks on for about a second and then fires. Something solid between you breaks the lock. A grenade puts it out.
import * as THREE from 'three';
import {Kit,PAINT,METAL,DARK} from './props.js';
import {D} from './hard.js';
import {coneMat,coneTick} from './haze.js';
const R=2,E=Math.PI/2,LINES=['You should be in bed.','Please lie down.','It is past curfew.','This will not hurt.'];
export function makeTurret({g,at,dir,fox,solids,emit,sfx,hurt,camera,lead=0,aim=.8,forget=1.5}){ // lead: aims this much ahead of a running Fox; aim: seconds from lock to dart; forget: seconds behind cover until it gives up
  const add=(geo,m,p)=>{const o=new THREE.Mesh(geo,m);p.add(o);return o;},glow=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending});
  const root=new THREE.Group(),head=new THREE.Group(),jaw=new THREE.Group();root.position.set(...at);g.add(root);root.add(head);head.add(jaw);
  const S=new THREE.SphereGeometry(1,22,16),C=new THREE.CylinderGeometry(1,1,1,16),T=new THREE.TorusGeometry(1,.12,6,22),white=0x8b949e,grey=0x68727e,black=0x0d1016;
  {const k=new Kit();k.box(METAL,.16,.5,.16,0x6a7684,0,.62,-.02);k.box(METAL,.5,.12,.3,0x59636f,0,.86,0);k.add(METAL,C,0x3a434e,0,.4,0,0,0,0,.17,.12,.17);k.build(root);}
  {const k=new Kit();k.add(PAINT,S,white,0,0,0,0,0,0,.47,.42,.42);k.add(PAINT,S,white,0,-.1,.27,0,0,0,.25,.19,.24);k.add(DARK,S,black,0,.0,.49,0,0,0,.07,.05,.04);
    for(const s of[-1,1]){k.add(PAINT,S,white,s*.36,.35,-.03,0,0,0,.17,.17,.1);k.add(PAINT,S,0x6fd8d0,s*.36,.35,.045,0,0,0,.1,.1,.05);k.add(METAL,C,grey,s*.46,-.02,0,0,0,E,.13,.08,.13);}
    k.add(METAL,T,0x29313b,.19,.1,.345,0,.42,0,.125,.125,.12);k.add(METAL,T,grey,0,-.02,0,0,E,0,.43,.475,.12); // the eye socket, and the seam where the two halves meet
    for(let i=0;i<3;i++)k.box(DARK,.05,.018,.02,black,-.24+i*.055,.1-(i===1?.018:0),.375-i*-.012,0,-.4,0); // the other eye is always shut
    k.box(DARK,.16,.07,.01,black,0,-.3,.3,.7,0,0);k.build(head);}
  {const k=new Kit();k.add(METAL,C,0x2a323c,0,-.15,.46,E,0,0,.065,.26,.065);k.add(DARK,C,black,0,-.15,.592,E,0,0,.045,.01,.045);k.build(jaw);}
  const eyeM=new THREE.MeshBasicMaterial({color:0xff3a28,toneMapped:false}),eye=add(new THREE.SphereGeometry(.095,14,10),eyeM,head);eye.position.set(.19,.1,.36);
  const litM=glow(0xffffff,.4),rimM=glow(0xffffff,.8),lit=add(new THREE.CircleGeometry(R,32).rotateX(-E),litM,g),rim=add(new THREE.RingGeometry(R-.06,R,40).rotateX(-E),rimM,g);
  const beamM=coneMat(0xffffff,.07,{fall:.7,floor:.45});const beam=add(new THREE.CylinderGeometry(.05,R,1,24,1,true).translate(0,-.5,0).rotateX(-E),beamM,g);
  // what it says
  const sc=document.createElement('canvas');sc.width=512;sc.height=96;const st=new THREE.CanvasTexture(sc);st.colorSpace=THREE.SRGBColorSpace;const say=new THREE.Sprite(new THREE.SpriteMaterial({map:st,transparent:true,depthTest:false,toneMapped:false}));say.renderOrder=10;say.layers.set(1);say.visible=false;g.add(say);let sayT=0,line=0;
  const speak=s=>{const x=sc.getContext('2d');x.clearRect(0,0,512,96);x.font='bold 32px ui-monospace,Menlo,monospace';const w=Math.min(500,x.measureText(s).width+40);x.fillStyle='rgba(8,9,20,.9)';x.fillRect(256-w/2,14,w,60);x.strokeStyle='#6fd8d0';x.lineWidth=3;x.strokeRect(256-w/2,14,w,60);x.fillStyle='#dff6f4';x.textAlign='center';x.textBaseline='middle';x.fillText(s,256,45,460);st.needsUpdate=true;sayT=2.2;sfx('talk',.7);};
  // the darts
  const dartG=new THREE.Group();{const k=new Kit();k.add(PAINT,C,0x6fd8d0,0,0,0,E,0,0,.045,.3,.045);k.add(METAL,new THREE.ConeGeometry(1,1,8),0xdfe7ee,0,0,.26,E,0,0,.03,.24,.03);k.add(PAINT,new THREE.ConeGeometry(1,1,10,1,true),0xff5a9a,0,0,-.2,E,0,0,.1,.16,.1);k.build(dartG);}
  const tailM=glow(0x8ff0ff,.4),darts=Array.from({length:6},()=>{const m=dartG.clone();const q=add(new THREE.BoxGeometry(.05,.05,1.3).translate(0,0,-.8),tailM,m);q.layers.set(1);m.visible=false;g.add(m);return{m,p:m.position,v:new THREE.Vector3(),on:false};});
  const cold=new THREE.Color(0xbfe4ff),hot=new THREE.Color(0xff3020),p=new THREE.Vector3(at[0]+dir*4,.07,at[2]),e=new THREE.Vector3(),q=new THREE.Vector3();
  let mode='sleep',see=0,lock=0,lost=0,wait=0,kick=0,off=0,r=1;
  // is there anything solid between two points?
  const clear=(a,b)=>{for(const s of solids){if(s.top<.5)continue;let t0=0,t1=1;for(const[o,d,lo,hi]of[[a.x,b.x-a.x,s.x0,s.x1],[a.y,b.y-a.y,-1,s.top],[a.z,b.z-a.z,s.z0,s.z1]]){if(Math.abs(d)<1e-9){if(o<lo||o>hi){t0=2;break;}}else{let m=(lo-o)/d,n=(hi-o)/d;if(m>n)[m,n]=[n,m];t0=Math.max(t0,m);t1=Math.min(t1,n);}}if(t0<=t1)return false;}return true;};
  const side=()=>Math.sign(fox.x-at[0])||dir,mouth=()=>e.set(at[0]+side()*.55,at[1]-.12,at[2]),chest=()=>q.set(fox.x,fox.y+.75,fox.z);
  function fire(){const d=darts.find(d=>!d.on);if(!d)return;mouth();chest();d.on=true;d.p.copy(e);let far=e.distanceTo(q);if(lead){const t=far/(16+far*.25)*lead;q.x+=fox.vx*t;q.z+=fox.vz*t;far=e.distanceTo(q);}d.v.subVectors(q,e).normalize().multiplyScalar(16+far*.25);d.m.lookAt(q);d.m.visible=true;kick=1;sfx('pop',.8);sfx('throw',.8);emit('smoke',e.x+side()*.3,e.y,e.z,side(),.4,0,.35,.15);}
  const a=new THREE.Vector3(),api={
    get mode(){return mode;},get alive(){return mode!=='off';},get locked(){return mode==='lock';},light:p,darts,at,
    sleep(){mode='sleep';see=lock=lost=0;for(const d of darts){d.on=false;d.m.visible=false;}say.visible=false;sayT=0;},
    wake(t=0){if(mode==='off')return;mode='scan';wait=t;see=lost=0;},
    nap(){mode='sleep';see=lost=0;}, // you are out of its reach: darts already in the air keep going
    repair(){mode='sleep';this.sleep();},
    hit(x,z){if(mode==='off'||Math.hypot(x-at[0]-dir*.8,z-at[2])>3.1)return false;mode='off';off=0;speak('Good night.');sfx('ko',.7);for(let i=0;i<26;i++)emit('elec',at[0],at[1],at[2],(Math.random()-.5)*7,Math.random()*4,(Math.random()-.5)*7,.6,.12,9);return true;},
    // o: where the light should be when it has not found you {x,z}, how far it sees, and whether it needs the light to find you
    update(dt,o){sayT=Math.max(0,sayT-dt);kick*=Math.exp(-9*dt);
      for(const d of darts){if(!d.on)continue;a.copy(d.p);d.p.addScaledVector(d.v,dt);const t=Math.max(0,Math.min(1,((fox.x-a.x)*d.v.x+(fox.z-a.z)*d.v.z)/((d.v.x**2+d.v.z**2)*dt))),hx=a.x+d.v.x*dt*t,hy=a.y+d.v.y*dt*t,hz=a.z+d.v.z*dt*t;
        if(Math.hypot(fox.x-hx,fox.z-hz)<.5&&hy>fox.y&&hy<fox.y+1.5){d.on=d.m.visible=false;if(fox.inv<=0)hurt(d.v.x,d.v.z);}
        else if(d.p.y<.02||!clear(a,d.p)){d.on=d.m.visible=false;for(let i=0;i<5;i++)emit('elec',a.x,Math.max(.1,a.y),a.z,(Math.random()-.5)*3,Math.random()*2,(Math.random()-.5)*3,.3,.08,9);}}
      if(mode==='sleep')return;if(mode==='off'){off+=dt;if(Math.random()<dt*(off<3?9:1))emit('elec',at[0],at[1]-.1,at[2],(Math.random()-.5)*2,Math.random(),(Math.random()-.5)*2,.4,.09,9);return;}
      if(wait>0){wait-=dt;p.x+=(at[0]+dir*7-p.x)*Math.min(1,dt*3);return;}
      mouth();chest();const dx=(fox.x-at[0])*dir,ahead=dx>1.5||mode==='lock'&&dx<-.8,los=ahead&&e.distanceTo(q)<o.range&&clear(e,q);
      if(mode==='scan'){const k=1-Math.exp(-(o.fast||7)*dt);p.x+=(o.x-p.x)*k;p.z+=(o.z-p.z)*k;const inside=los&&(o.any||Math.hypot(fox.x-p.x,fox.z-p.z)<R+.12);see=inside?see+dt*D.see:0;if(see>.16){mode='lock';lock=aim/D.see;lost=0;sfx('alert');speak(LINES[line++%LINES.length]);}}
      else{const k=1-Math.exp(-9*dt);if(los){p.x+=(fox.x-p.x)*k;p.z+=(fox.z-p.z)*k;lost=0;lock-=dt;if(lock<=0){fire();lock=.95/Math.sqrt(D.see);}}else{lock=Math.max(lock,.35/D.see);if((lost+=dt)>forget){mode='scan';see=0;speak('Sleep well.');}}}},
    draw(show,t){const on=mode==='scan'||mode==='lock',cx=camera.position.x,near=Math.abs(cx-at[0])<1.7||Math.hypot(cx-at[0],camera.position.z-at[2])<5.5&&(fox.x-at[0])*(cx-at[0])<0;root.visible=show&&!near;lit.visible=rim.visible=beam.visible=show&&on;say.visible=show&&!near&&sayT>0;
      r+=((mode==='lock'?.55:1)-r)*.12;const blink=mode==='lock'&&Math.sin(t*(lock<.4?46:20))>0,c=mode==='lock'?hot:cold;
      eyeM.color.setHex(!on?0x2a0a08:blink?0xffffff:0xff3a28);eye.scale.setScalar(on?1+.12*Math.sin(t*5):.9);jaw.position.z=-.05+(mode==='lock'?.13:0)-kick*.14;
      if(on){q.set(p.x,mode==='lock'?fox.y+.7:.05,p.z);head.lookAt(q);head.rotateZ(mode==='lock'?0:.1*Math.sin(t*1.1));}else{head.rotation.set(mode==='off'?.75:.5,dir>0?E:-E,mode==='off'?.38:.0,'YXZ');}
      litM.color.copy(c);rimM.color.copy(c);beamM.color.copy(c);beamM.opacity=mode==='lock'?.3:.24;coneTick(beamM,t);litM.opacity=mode==='lock'?.24:.2;lit.position.set(p.x,.07,p.z);rim.position.set(p.x,.075,p.z);lit.scale.set(r,1,r);rim.scale.set(r,1,r);
      eye.getWorldPosition(beam.position);q.set(p.x,.05,p.z);beam.lookAt(q);beam.scale.set(r,r,beam.position.distanceTo(q));
      if(say.visible){const k=Math.max(1,Math.min(3.4,camera.position.distanceTo(root.position)*.19));say.scale.set(2.9*k,.54*k,1);say.position.set(at[0],at[1]-.62-.35*k,at[2]);}}};
  return api;}
