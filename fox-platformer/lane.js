// The first half of the lane into Chapter 1: a truck across the way, two steam pipes, a flooded stretch, and a camera that shuts the door ahead of you.
// Steam and water cost one health each; every obstacle you clear is a checkpoint (index.html). It teaches climbing, waiting, jumping and keeping out of a light, in that order, before the breaker boxes and the first bear.
import * as THREE from 'three';
import {Kit,METAL,DARK} from './props.js';
const N=Math.PI;
export function makeLane({scene,IN,fox,solids,emit,sfx,toast,jolt,camera}){
  const W=IN.water,S=IN.shut,g=new THREE.Group();scene.add(g);const near=x=>Math.abs(fox.x-x);
  const add=(geo,m,x,y,z,p=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o;},glow=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending});
  // the water: always live, so you go over it
  const wc=document.createElement('canvas');wc.width=1024;wc.height=300;{const x=wc.getContext('2d');x.fillStyle='#02070e';x.fillRect(0,0,1024,300);x.lineCap='round';for(let i=0;i<26;i++){let a=Math.random()*1024,b=Math.random()*300;x.strokeStyle=i%3?'rgba(70,150,255,.35)':'rgba(190,235,255,.75)';x.lineWidth=i%3?5:1.6;x.beginPath();x.moveTo(a,b);for(let j=0;j<9;j++)x.lineTo(a+=(Math.random()-.4)*52,b+=(Math.random()-.5)*46);x.stroke();}}
  const wetM=glow(0x9fd4ff,.5);wetM.map=new THREE.CanvasTexture(wc);add(new THREE.PlaneGeometry(W.x1-W.x0,IN.z1-IN.z0).rotateX(-N/2),wetM,(W.x0+W.x1)/2,.045,(IN.z0+IN.z1)/2);
  // steam: soft puffs that shoot in from both sides
  const pc=document.createElement('canvas');pc.width=pc.height=64;{const x=pc.getContext('2d'),q=x.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(.4,'rgba(255,255,255,.4)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,64,64);}
  const pt=new THREE.CanvasTexture(pc),jets=IN.steam.map(q=>{const m=new THREE.SpriteMaterial({map:pt,color:0xc4ccd8,transparent:true,opacity:0,depthWrite:false,fog:false}),L=[];for(let i=0;i<11;i++){const s=new THREE.Sprite(m);s.position.set(q.x,1.1,3);g.add(s);s.layers.set(1);L.push(s);}return{m,L,f:0};});
  // the shutter, rolled up over the lane until the camera sees you
  const sc=document.createElement('canvas');sc.width=64;sc.height=256;{const x=sc.getContext('2d');for(let y=0;y<256;y+=16){const q=x.createLinearGradient(0,y,0,y+16);q.addColorStop(0,'#171c22');q.addColorStop(.2,'#8792a0');q.addColorStop(.75,'#59636f');q.addColorStop(1,'#101318');x.fillStyle=q;x.fillRect(0,y,64,16);}}
  const st=new THREE.CanvasTexture(sc);st.colorSpace=THREE.SRGBColorSpace;const shG=new THREE.PlaneGeometry(4.7,3.1).rotateY(-N/2).translate(0,-1.55,0),sh=add(shG,new THREE.MeshLambertMaterial({map:st,side:THREE.DoubleSide}),S,3.1,3),lampM=new THREE.MeshBasicMaterial({color:0x30ff80});
  const bar=add(new THREE.BoxGeometry(.12,.14,3.4),lampM,S-.36,3.3,3);let top=null,truck=null;const shS={x0:S-.2,x1:S+.2,z0:IN.z0,z1:IN.z1,top:6};
  // the camera over it, its beam and the light it throws on the ground
  const head=new THREE.Group();head.position.set(S-.55,4.25,3);g.add(head);{const k=new Kit();k.box(METAL,.34,.34,.72,0x8a95a2,0,0,.05);k.box(DARK,.4,.05,.86,0x20262e,0,.2,.1);k.box(DARK,.26,.26,.06,0x0a0c10,0,0,.43);k.build(head);}
  const eye=new THREE.MeshBasicMaterial({color:0xffffff});add(new THREE.SphereGeometry(.09,10,8),eye,0,0,.47,head);
  const R=1.35,litM=glow(0xffffff,.4),rimM=glow(0xffffff,.8),lit=add(new THREE.CircleGeometry(R,32).rotateX(-N/2),litM,0,.07,3),rim=add(new THREE.RingGeometry(R-.06,R,40).rotateX(-N/2),rimM,0,.075,3);
  const bg=new THREE.CylinderGeometry(.05,R,1,24,1,true).translate(0,-.5,0).rotateX(-N/2),beamM=glow(0xffffff,.07);beamM.side=THREE.DoubleSide;const beam=add(bg,beamM,0,0,0);
  const cold=new THREE.Color(0xbfe4ff),hot=new THREE.Color(0xff3020);
  let t=0,al=0,see=0,k=0,on=false,fly=null,dry=null,bz=0,hiss=[],said=0;
  const drop=()=>{const i=solids.indexOf(shS);if(i>=0)solids.splice(i,1);on=false;};
  const steam=(q,T)=>{const p=(T+q.t)%q.per;return p<q.on?2:p>q.per-.55?1:0;};
  const place=()=>{const a=t*.62;lit.position.x=rim.position.x=S-8.3+5.2*Math.sin(a);lit.position.z=rim.position.z=3+1.15*Math.cos(a);};
  function reset(){t=al=see=k=0;fly=dry=null;drop();place();beam.position.copy(head.position);}
  function update(dt){
    if(fox.x>-66){if(on)drop();k=al=0;return;}t+=dt;
    // steam: a hiss and a wisp first, then the burst
    IN.steam.forEach((q,i)=>{const s=steam(q,t);if(near(q.x)<14){if(s===2){if(!hiss[i])sfx('steam',Math.max(.15,1-near(q.x)/12));}}hiss[i]=s===2;
      if(s===2&&near(q.x)<.72&&fox.y<2.6&&fox.inv<=0){toast('Wait for the steam to stop, then run');jolt(-1,0,'hurt');}});
    // the water: a miss throws you back to the last dry place you stood
    const inW=fox.x>W.x0&&fox.x<W.x1;wetM.opacity=.55+.3*Math.sin(t*39)*Math.sin(t*7);
    if(fox.x>W.x0-16&&fox.x<W.x1+6){for(let n=0;n<2;n++)if(Math.random()<dt*24)emit('elec',W.x0+Math.random()*(W.x1-W.x0),.1,IN.z0+.3+Math.random()*4.4,(Math.random()-.5)*2,1+Math.random()*2.5,(Math.random()-.5)*2,.3,.1,8);if((bz-=dt)<0&&(inW||near(W.x0)<5)){bz=.34;sfx('buzz',.6);}}
    if(fox.grounded&&!fly&&fox.x<W.x1&&(fox.y>.3||fox.x<W.x0-.2))dry=inW?[fox.x,fox.y,fox.z]:[Math.min(fox.x,W.x0-.9),0,fox.z];
    if(inW&&fox.y<.12&&!fly){const d=dry&&dry[0]>W.x0-3?dry:[W.x0-1.2,0,3];fly={p:0,a:[fox.x,fox.y,fox.z],b:d};fox.inv=.9;jolt(0,0,'zap',true);toast('The water is live. Jump from pallet to pallet');for(let n=0;n<14;n++)emit('elec',fox.x,.3,fox.z,(Math.random()-.5)*6,Math.random()*5,(Math.random()-.5)*6,.4,.12,9);}
    if(fly){fly.p=Math.min(1,fly.p+dt/.5);const p=fly.p,{a,b}=fly;fox.x=a[0]+(b[0]-a[0])*p;fox.z=a[2]+(b[2]-a[2])*p;fox.y=a[1]+(b[1]-a[1])*p+Math.sin(p*N)*1.3;fox.vx=fox.vz=fox.vy=0;fox.grounded=false;if(p===1){fly=null;fox.y=b[1];fox.grounded=true;}}
    // the camera's light goes round in a loop: down one side of the lane, back up the other
    place();const d=Math.hypot(fox.x-lit.position.x,fox.z-lit.position.z);
    see=d<R+.12&&fox.x<S-.5&&!fly?see+dt:0;if(see>.16){if(al<=0){sfx('alert');if(t-said>6){said=t;toast('The camera saw you. It opens again when it loses you');}}al=3;}else al=Math.max(0,al-dt);
    const shut=al>0&&(on||near(S)>.95),k0=k;k=Math.max(0,Math.min(1,k+(shut?dt/.3:-dt/.8)));if(shut&&k0===0)sfx('door');if(k===1&&k0<1)sfx('thud',.6);
    if(k>.3&&!on&&near(S)>.6){on=true;solids.push(shS);}else if(k<=.3&&on)drop();
  }
  const v=new THREE.Vector3(),puffs=()=>IN.steam.forEach((q,i)=>{const j=jets[i],s=steam(q,t),to=s===2?1:s===1?.16:0;j.f+=(to-j.f)*(to>j.f?.3:.09);const on=j.f>.02&&near(q.x)<16;j.m.opacity=Math.min(.62,j.f*.7);
    j.L.forEach((p,n)=>{p.visible=on;if(!on)return;const a=n%2?1:-1,k=(t*2.1+n*.37)%1,r=Math.max(.2,j.f);p.position.set(q.x+Math.sin(n*9.7+t*5)*.22*k,1.15+Math.sin(n*5.3)*.55*k+k*k*.7,3+a*(2.2-k*2.4*r));p.scale.setScalar((.25+k*1.5)*(.35+.65*r));});});
  function draw(crossed){g.visible=!crossed&&camera.position.x<-46;if(!g.visible)return;puffs();
    {const cx=camera.position.x-S,clear=cx*(fox.x-S+.4)>0&&Math.abs(cx)>1.1;top||(top=scene.getObjectByName('shutTop'));if(top)top.visible=clear;head.visible=bar.visible=beam.visible=clear;sh.visible=clear||k>0;
      truck||(truck=scene.getObjectByName('truck'));const T=camera.position.x-IN.truck,f=fox.x-IN.truck;if(truck)truck.visible=!(fox.y<1.8&&(f>1.1&&T<1.6||f<-1.1&&T>-1.6));}
    sh.scale.y=.07+.93*k;const c=al>0?hot:cold;litM.color.copy(c);rimM.color.copy(c);beamM.color.copy(c);eye.color.copy(c);lampM.color.setHex(k>0?0xff3020:0x30ff80);
    v.set(lit.position.x,.05,lit.position.z);head.lookAt(v);beam.position.copy(head.position);beam.lookAt(v);beam.scale.set(1,1,beam.position.distanceTo(v));}
  const goal=()=>fox.x<IN.truck-1?['laneA','Get to Fuzz Tech Tower','A truck is blocking the lane. Climb over it']:fox.x<IN.steam[IN.steam.length-1].x+1?['laneB','Get past the steam','Wait for it to stop, then run']:fox.x<W.x1?['laneC','Cross the water','A live cable is in it. Jump from pallet to pallet']:fox.x<S?['laneD','Get past the camera','Stay out of its light or the shutter comes down']:null;
  reset();return{reset,update,draw,goal,steam:i=>steam(IN.steam[i],t),light:lit.position,get t(){return t;},get shut(){return k;},get alarm(){return al;}};
}
