// CYBERFOX Chapter 4, either side of the control room.
// West: product testing, where Fuzz Tech tries things out on its own staff. One danger at a time: inspector arms, then employee scanners with one way through, then the signal in short bursts, with booths and two guards.
// East: the roof. Past the door marked NO EXIT, out in the rain: dishes that put him under, lightning, and the last switch at the foot of the mast.
// Then back inside, both doors shut, and Number One drops (level4.js). Every stretch is a checkpoint. Add ?control to the address for the room alone, as it was.
import * as THREE from 'three';
import {Kit,PAINT,METAL,DARK} from './props.js';
import {posters,notice} from './signs.js';
import {D} from './hard.js';
import {makeCar} from './car.js';
const N=Math.PI,E=N/2;
export const X0=-101,X1=62.6,HW=6.6,GW=4.2,ROOMCP=3;                 // west end, east end, half widths of the hall and the gantry
const DW=-20.2,DE=20.1,TOP=8.2;
export const CP=[[-98,0],[-67.5,0],[-42.4,0],[-17,0],[23,0],[42.6,0]]; // where he starts again
const TICK=[[-90,1.9,0],[-83,2.25,1.3],[-76,2.1,2.4]],PIV=7.8,TL=6.8,TA=.68,TR=1.1,GAP=4.2; // GAP: half the way through under an arm. Each has 7 m of plain floor to itself
// inspector arms: x, speed, offset; pivot, length, swing, size of the head
const BARS=[-60,-44],BV=3.6,BT=2.6,SG=1.9,LANE=[-4.2,0,4.2],ORDER=[1,2,1,0,1,0,1,2];       // scanners, coming at him
const LIVE=BARS[1]+.4; // the signal only reaches him from here to the control room
export const NOOKS=[[-41.2,1],[-31,-1]];const TAKEN=[-36.4,1];            // the hall's quiet booths, and one somebody is in
const DISH=[[30,-1,.95,0],[37.6,1,1.15,2]],DR=10.5,DC=.19;                            // dishes: x, side, speed, offset; reach, half width of the beam
const FENCE=[[46.4,-GW,1.5],[49.9,-1.5,GW],[53.4,-GW,1.5]],STORM=[44,54.6],MATS=[[48.15,2.5],[51.65,-2.5]],MW=1.35,MD=1.45,BP=4.4,BD=1.5; // rails to run round; where lightning hits the wet steel, the rubber mats that are safe, half their size, seconds between strikes, how long the deck glows first
export function makeWings(o){
  const{scene,solids,fox,emit,sfx,toast,hurt,camera,lights,resolid}=o,V=o.rules().V;
  const W=new THREE.Group(),P=new THREE.Group(),B=new THREE.Group();scene.add(W,P,B);
  const add=(geo,m,p,x=0,y=0,z=0)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);p.add(q);return q;},BOX=new THREE.BoxGeometry(),CY=new THREE.CylinderGeometry(1,1,1,18),S=new THREE.SphereGeometry(1,14,10);
  const box=(p,m,w,h,d,x,y,z)=>{const q=add(BOX,m,p,x,y,z);q.scale.set(w,h,d);return q;};
  const block=(x0,x1,z0,z1,top,thin)=>{const s={x0,x1,z0,z1,top,thin};solids.push(s);return s;};
  const lam=c=>new THREE.MeshLambertMaterial({color:c}),glow=(c,a)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:a,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),lit=c=>new THREE.MeshBasicMaterial({color:c,toneMapped:false});
  const wall=lam(0x232838),cool=new THREE.MeshBasicMaterial({color:0xbfd4ff}),cue=lit(0xff2a1c),pale=lit(0x7fc4ff),mint=lit(0x40ffb0),back=new THREE.Group(),lk=new Kit(),pk=new Kit(),bk=new Kit(),brass=0x8492a4,lac=0x1a2232,iron=0x39434f;
  // staff asleep behind glass, all the way down both walls
  function pods(){const tex=[[14,212],[27,96],[31,340]].map(([no,days],v)=>{const c=document.createElement('canvas');c.width=256;c.height=320;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,320);g.addColorStop(0,'#1c4668');g.addColorStop(1,'#07131f');x.fillStyle=g;x.fillRect(0,0,256,320);const e=(a,b,p,q,r=0)=>{x.beginPath();x.ellipse(a,b,p,q,r,0,7);x.fill();};
      x.fillStyle='#061019';e(128,272,66,84);e(128,160,40,44);if(v===0)for(const s of[-1,1])e(128+s*42,170,13,36,s*-.25);if(v===1)for(const s of[-1,1])e(128+s*20,112,11,42,s*.18);if(v===2)for(const s of[-1,1]){x.beginPath();x.moveTo(128+s*8,122);x.lineTo(128+s*38,92);x.lineTo(128+s*38,146);x.fill();}
      x.strokeStyle='#8fd8ff';x.lineWidth=3;for(const s of[-1,1]){x.beginPath();x.arc(128+s*15,158,8,.3,2.8);x.stroke();}x.strokeStyle='rgba(255,60,44,.85)';x.beginPath();x.moveTo(128,116);x.bezierCurveTo(128,60,170,60,170,0);x.stroke();
      // the badge he came to work in
      x.strokeStyle='#e8ecef';x.lineWidth=5;x.beginPath();x.moveTo(100,196);x.lineTo(127,226);x.lineTo(156,196);x.stroke();x.save();x.translate(128,240);x.rotate([.08,-.12,.05][v]);x.fillStyle='#f2efe4';x.fillRect(-32,-14,64,42);x.fillStyle='#2f7bff';x.fillRect(-32,-14,64,10);x.fillStyle='#3a4452';x.fillRect(-26,1,17,20);x.fillStyle='#8a929c';for(const[a,b]of[[4,24],[11,16],[18,20]])x.fillRect(-3,a-1,b,4);x.restore();
      x.fillStyle='#d8ecff';x.textAlign='center';x.font='bold 21px sans-serif';x.fillText('STAFF 0'+no,128,292);x.font='17px sans-serif';x.fillText('ASLEEP '+days+' DAYS',128,313);x.fillStyle='rgba(160,220,255,.09)';x.beginPath();x.moveTo(20,0);x.lineTo(90,0);x.lineTo(30,320);x.lineTo(-40,320);x.fill();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;});
    const L=[[],[],[]];let n=0;for(let x=X0+2.4;x<DW-2;x+=4)for(const s of[-1,1]){n++;if([...TICK.map(q=>[q[0],0,1.8]),[-65,0,2.6],[-95.6,-1,2.4],[-26.5,1,2.6],...NOOKS.map(q=>[...q,2.8]),[...TAKEN,2.8]].some(([a,q,r])=>Math.abs(x-a)<r&&(!q||q===s)))continue;L[n%3].push([x,s]);lk.box(METAL,2.3,.12,.16,0x8492a4,x,4.35,s*(HW-.07));lk.box(METAL,2.3,.12,.16,0x8492a4,x,1.62,s*(HW-.07));}
    const m=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0);L.forEach((l,i)=>{const o=new THREE.InstancedMesh(new THREE.PlaneGeometry(2.1,2.62),new THREE.MeshBasicMaterial({map:tex[i]}),l.length);l.forEach(([x,s],j)=>o.setMatrixAt(j,m.compose(new THREE.Vector3(x,2.99,s*(HW-.06)),q.setFromAxisAngle(up,s<0?0:N),new THREE.Vector3(1,1,1))));o.frustumCulled=false;W.add(o);});}
  /* ---- walls that hold everything in ---- */
  for(const s of[-1,1]){const z=(a,b)=>s<0?[-b,-a]:[a,b];block(X0-2,DW-.3,...z(HW,13),9);block(DE+.5,X1+2,...z(GW,13),9,true);block(DW-.5,DW+.32,...z(1.5,13),9);block(DE-.5,DE+.5,...z(1.5,13),9);}
  const liftS=block(X0-2,X0+.6,-HW,HW,9,true);block(X1-.2,X1+2,-GW,GW,9,true);
  W.add(back);const over=[]; // things overhead: out of the way once they are between the camera and Fox
  const plate=(p,w,h,x,y,z,ry,a,b,bg='#0a0d18',fg='#dfe9ff',rim='#3a6a9a')=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d'),H=c.height;g.fillStyle=bg;g.fillRect(0,0,512,H);g.strokeStyle=rim;g.lineWidth=H*.05;g.strokeRect(0,0,512,H);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font=`bold ${H*.32}px sans-serif`;g.fillText(a,256,H*.38,470);g.font=`${H*.17}px sans-serif`;g.fillText(b,256,H*.74,470);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=add(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}),p,x,y,z);m.rotation.y=ry;return m;};
  /* ---- product testing: a clean corridor, and the staff who are being tested ---- */
  {const a=X0+.4,b=DW-.2,L=b-a,m=(a+b)/2;for(const s of[-1,1]){box(W,wall,L,TOP,.3,m,TOP/2,s*(HW+.15));lk.box(PAINT,L,1.1,.08,lac,m,.55,s*(HW-.03));lk.box(METAL,L,.07,.12,brass,m,1.13,s*(HW-.04));box(W,cue,L,.06,.05,m,.1,s*(HW-.09));
      for(let x=a+2;x<b-1;x+=4)lk.box(METAL,.1,TOP,.1,0x59636f,x+2,TOP/2,s*(HW-.05));}
    pods();
    box(W,wall,L,.3,HW*2+.6,m,TOP+.15,0);for(let x=a+4;x<b-1;x+=6){lk.box(DARK,.3,.4,HW*2,lac,x,TOP-.2,0);for(const z of[-2.3,2.3]){lk.box(METAL,1.5,.1,.5,brass,x+3,TOP-.3,z);box(W,cool,1.3,.05,.32,x+3,TOP-.37,z);}}
    for(const s of[-1,1])box(back,wall,.4,TOP,HW-1.36,X0+.5,TOP/2,s*(HW+1.66)/2);box(back,wall,.4,TOP-3.3,3.32,X0+.5,(TOP+3.3)/2,0);add(new THREE.PlaneGeometry(8,11).rotateX(-E),new THREE.MeshBasicMaterial({color:0x05060b}),W,X0-3.6,-.02,0);}
  // the elevator: he comes up in it, and at the end it comes back full
  const west=new THREE.Group();scene.add(west);const carW=makeCar(west,X0-5.1);carW.doors(0);carW.floor('58');let liftK=0,liftTo=0,liftT=0;
  {const k=new Kit();for(const s of[-1,1])k.box(METAL,.9,3.4,.18,brass,X0+.4,1.7,s*1.72);k.box(METAL,.9,.2,3.62,brass,X0+.4,3.38,0);k.build(back);}
  // the wall between the hall and the control room, from both sides
  for(const[p,k,x,c]of[[W,lk,DW-.42,wall],[B,bk,DW+.1,wall]]){const zz=p===W?HW:12.2,h=p===W?TOP:8;over.push([box(p,c,.14,h-3.7,3.2,x,(h+3.7)/2,0),x]);for(const s of[-1,1]){box(p,c,.14,h,zz-1.5,x,h/2,s*(zz+1.5)/2);k.box(METAL,.24,3.7,.22,brass,x,1.85,s*1.6);}k.box(METAL,.24,.22,3.4,brass,x,3.75,0);}
  for(const s of[-1,1]){bk.box(DARK,.1,1.1,10.5,lac,DW+.24,.55,s*6.9);bk.box(METAL,.14,.07,10.5,brass,DW+.26,1.13,s*6.9);}
  W.add(posters([[5,-95.6,2.9,-HW+.13,0,2.2],[3,-65,3,-HW+.13,0,2.2],[1,-65,3,HW-.13,N,2.2],[0,-26.5,3,HW-.13,N,2.4]],.32));
  const SY=5.6,rod=(x,z)=>lk.box(METAL,.05,TOP-SY-.5,.05,brass,x,(TOP+SY+.5)/2,z),hang=(x,a,b)=>{over.push([plate(W,4.4,1.25,x,SY,0,-E,a,b),x]);for(const z of[-1.8,1.8])rod(x+.05,z);};
  {const h=notice(4,3.6);h.position.set(-49.4,SY,0);h.rotation.y=-E;W.add(h);over.push([h,-49.4]);for(const z of[-1.6,1.6])rod(-49.35,z);}hang(-94,'PRODUCT TESTING','Testing is voluntary. You have volunteered.');hang(-63,'EMPLOYEE SCAN','Staff may pass through the gap.');hang(-42.2,'LIVE TRIAL','Earmuffs must be worn at all times.');
  /* ---- inspector arms: a white head with one eye on the end of a robot arm ---- */
  const ticks=TICK.map(([x,w,off])=>{for(const s of[-1,1]){const pz=s*(GAP+HW)/2,pw=HW-GAP;block(x-.55,x+.55,s<0?-HW:GAP,s<0?-GAP:HW,9);lk.box(PAINT,1.1,TOP,pw,0x6e7a8a,x,TOP/2,pz);lk.box(DARK,1.14,.5,pw+.04,0x14161c,x,.25,pz);for(let i=0;i<4;i++)lk.box(DARK,.03,.2,.34,0xc8921c,x-.58,.25,s*(GAP+.3+i*.55));lk.box(DARK,.04,1.5,1.1,0x101826,x-.55,2.1,pz);box(W,pale,.03,.05,.9,x-.58,2.7,pz);box(W,pale,.03,.05,.6,x-.58,2.5,pz+s*.15);}
    const hd=new THREE.Group(),hk=new Kit();W.add(hd);hk.box(PAINT,1.1,.8,GAP*2+.4,0x6e7a8a,x,TOP-.4,0);hk.box(DARK,1.2,.12,GAP*2+.4,0x14161c,x,TOP-.82,0);hk.build(hd);over.push([hd,x]);
    const g=new THREE.Group(),k=new Kit(),wh=0xa8b2be,eye=lit(0xffa040);k.box(PAINT,.3,2.9,.34,wh,0,-1.45,0);k.add(METAL,CY,0x59636f,0,-3.05,0,0,0,E,.27,.5,.27);k.box(PAINT,.24,2.9,.28,wh,0,-4.6,0);for(const a of[-1,1])k.box(DARK,.05,5.1,.05,0x14161c,.18,-3.05,a*.12);k.add(METAL,CY,0x59636f,0,-TL+.72,0,0,0,E,.2,.44,.2);
    k.add(PAINT,S,wh,0,-TL,0,0,0,0,.48,TR,TR);k.add(DARK,S,0x14161c,-.16,-TL,0,0,0,0,.42,.76,.76);for(const a of[-1,1]){k.add(PAINT,S,wh,0,-TL+.92,a*.78,0,0,0,.2,.38,.38);k.add(DARK,S,0x59636f,-.1,-TL+.92,a*.78,0,0,0,.14,.24,.24);}k.build(g);add(S,eye,g,-.46,-TL,0).scale.set(.16,.34,.34);g.position.set(x,PIV,0);W.add(g);over.push([g,x]);
    const sh=add(new THREE.CircleGeometry(TR,24).rotateX(-E),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.4,depthWrite:false}),W,x,.03,0);add(new THREE.PlaneGeometry(.12,GAP*2).rotateX(-E),glow(0xff5a40,.4),W,x-.9,.025,0);
    return{x,w,off,g,sh,eye,z:0,y:0,s:0};});
  /* ---- employee scanners: a sheet of red light with one green gap ---- */
  const nb=Math.ceil((BARS[1]-BARS[0])/(BV*BT))+1,scanT=(()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;for(let i=0;i<=16;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,256);x.stroke();if(i<=8){x.beginPath();x.moveTo(0,i*32);x.lineTo(512,i*32);x.stroke();}}x.strokeStyle='#fff';x.lineWidth=5;for(const[a,b,q,r]of[[60,50,1,1],[452,50,-1,1],[60,206,1,-1],[452,206,-1,-1]]){x.beginPath();x.moveTo(a,b+r*34);x.lineTo(a,b);x.lineTo(a+q*34,b);x.stroke();}x.fillStyle='#fff';x.textAlign='center';x.font='bold 46px sans-serif';x.fillText('SCANNING',256,128);x.font='bold 24px sans-serif';x.fillText('NOT ON STAFF',256,164);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})();
  const barM=glow(0xff3428,.3),scanM=new THREE.MeshBasicMaterial({map:scanT,color:0xff9a88,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),edgeM=lit(0x40ffb0);
  const bars=Array.from({length:nb},()=>{const g=new THREE.Group();W.add(g);const L=[-1,1].map(()=>[box(g,barM,.12,2,1,0,1,0),(()=>{const q=add(new THREE.PlaneGeometry(1,2),scanM,g,-.08,1,0);q.rotation.y=-E;return q;})()]),q=[-1,1].map(()=>box(g,edgeM,.16,2.1,.08,0,1.05,0));return{g,L,q,x:0,z:0,live:false};});
  for(const x of BARS){lk.box(METAL,.3,.06,HW*2,brass,x,.03,0);for(const s of[-1,1]){lk.box(PAINT,.5,2.4,.5,0x8a95a2,x,1.2,s*(HW-.3));lk.box(DARK,.52,.3,.52,0x14161c,x,2.1,s*(HW-.3));}}for(const s of[-1,1])lk.box(METAL,BARS[1]-BARS[0],.05,.14,0x59636f,(BARS[0]+BARS[1])/2,.025,s*(HW-.35)); // the rails the scanners ride on
  /* ---- quiet booths, and the one that is taken ---- */
  const glass=new THREE.MeshBasicMaterial({color:0x9fe8d8,transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide}),doors=[];
  for(const[x,s]of[...NOOKS,TAKEN]){const full=x===TAKEN[0],m=full?cue:mint;for(const q of[-1,1]){const z=[s*(HW-2.3),s*HW].sort((a,b)=>a-b);block(x+q*1.3-.07,x+q*1.3+.07,...z,2.6,true);box(W,glass,.06,2.3,2.2,x+q*1.3,1.35,s*(HW-1.15));lk.box(DARK,.16,.24,2.3,0x2b4a48,x+q*1.3,.12,s*(HW-1.15));lk.box(DARK,.18,2.7,.18,0x2b4a48,x+q*1.3,1.35,s*(HW-2.3));box(W,m,.05,2.6,.05,x+q*1.3,1.35,s*(HW-2.42));}
    lk.box(DARK,2.5,2.6,.1,0x2b4a48,x,1.3,s*(HW-.1));for(let i=0;i<4;i++)for(let j=0;j<4;j++)lk.box(DARK,.5,.5,.1,i+j&1?0x14181f:0x2b4a48,x-.93+i*.62,.45+j*.62,s*(HW-.18));lk.box(DARK,2.4,.03,2.2,0x1d5a4c,x,.015,s*(HW-1.15));
    const pl=[plate(W,2.6,.6,x-.02,3.1,s*(HW-2.32),s<0?0:N,full?'OCCUPIED':'QUIET BOOTH',full?'Since the 4th of May.':'One at a time, please.',full?'#1c0812':'#06201a',full?'#ff9a7a':'#7dffd0'),plate(W,1.9,.5,x-1.36,3,s*(HW-1.3),-E,full?'OCCUPIED':'QUIET BOOTH','',full?'#1c0812':'#06201a',full?'#ff9a7a':'#7dffd0')];over.push([pl[1],x-1.3]);
    const d=new THREE.Group();d.position.set(x,0,s*(HW-2.32));W.add(d);box(d,glow(full?0xff9a7a:0x8fffe0,.16),2.5,2.5,.06,0,1.27,0);for(const y of[.06,1.3])box(d,m,2.5,.07,.09,0,y,0);
    if(full){block(x-1.3,x+1.3,s*(HW-2.38)-.08,s*(HW-2.38)+.08,2.6,true); // somebody small, facing the wall
      for(const[a,b,c,p,q,r,h]of[[0,.55,0,.42,.46,.38,0x6e4a34],[0,1.12,0,.34,.31,.31,0x6e4a34],[-.26,1.38,0,.12,.12,.08,0x6e4a34],[.26,1.38,0,.12,.12,.08,0x6e4a34],[-.4,.5,.1,.14,.26,.14,0x5c3c2a],[.4,.5,.1,.14,.26,.14,0x5c3c2a]])lk.add(DARK,S,h,x+a,b,s*(HW-.8)+c,0,0,0,p,q,r);lk.box(DARK,.95,.42,.9,0x20303a,x,.2,s*(HW-.8));}
    else doors.push({d,x,s,k:0});}
  /* ---- crates to hide behind, by the two guards ---- */
  for(const[x,z,w,d,h]of[[-38.2,-1.2,1.4,1.5,1.7],[-33.4,1,1.5,1.3,1.7],[-27.4,-1.1,1.4,1.6,1.7],[-27.4,.5,1.4,1.3,1]]){block(x-w/2,x+w/2,z-d/2,z+d/2,h);lk.box(PAINT,w,h-.08,d,0x2c3448,x,(h-.08)/2,z);lk.box(METAL,w+.06,.08,d+.06,brass,x,h-.04,z);lk.box(METAL,w+.05,.06,d+.05,brass,x,.3,z);box(W,pale,.03,.06,d*.6,x-w/2-.02,h*.62,z);}
  /* ---- the two doors of the control room ---- */
  const leaf=(x,p)=>{const g=new THREE.Group(),k=new Kit();k.box(PAINT,.22,3.6,3,iron,0,1.8,0);k.box(METAL,.28,.1,2.6,brass,0,2.5,0);k.box(METAL,.28,.1,2.6,brass,0,1.1,0);for(let i=0;i<5;i++)k.box(DARK,.25,.22,.3,i%2?0x14161c:0xc8921c,0,.2,-1.2+i*.6);k.build(g);g.position.set(x,0,0);p.add(g);return g;};
  const outL=lit(0xff4030),outL_=box(B,outL,.06,.2,.5,DE-.35,4.02,0);{const g=new THREE.Group(),k=new Kit();B.add(g);k.box(METAL,.5,.2,3.5,brass,DE-.35,3.75,0);k.build(g);over.push([g,DE-.4],[box(B,o.wallM,.6,4.4,3,20.1,5.8,0),DE-.4],[outL_,DE-.4]);if(o.room.noExit)over.push([o.room.noExit,DE-.4]);for(const s of[-1,1])bk.box(METAL,.5,3.7,.2,brass,DE-.35,1.85,s*1.6);}
  const inD=leaf(DW,B),outD=leaf(DE,B),inS={x0:DW-.4,x1:DW+.3,z0:-1.5,z1:1.5,top:9},outS={x0:DE-.5,x1:DE+.5,z0:-1.5,z1:1.5,top:9};
  /* ---- the roof: a steel gantry over the city ---- */
  const deck=lam(0x2b3240),wet=glow(0x4f7fc0,.07),L=X1-DE,M=(X1+DE)/2;box(P,deck,L,.4,GW*2+.5,M,-.2,0);for(let x=DE+1;x<X1;x+=1.5)pk.box(METAL,.05,.012,GW*2,0x4a5568,x,.006,0);
  for(const s of[-1,1]){pk.box(METAL,L,.1,.12,0x7a8696,M,1.05,s*(GW+.05));pk.box(METAL,L,.06,.08,0x59636f,M,.55,s*(GW+.05));pk.box(DARK,L,.2,.06,0xc8921c,M,.1,s*(GW+.05));for(let x=DE+1;x<X1;x+=2.4)pk.box(METAL,.08,1.05,.08,0x59636f,x,.52,s*(GW+.05));
    pk.box(METAL,L,.3,.3,0x2c343e,M,-1.9,s*3.4);for(let x=DE+1.5;x<X1-3;x+=3.4){pk.box(METAL,.14,1.8,.14,0x2c343e,x,-1.1,s*3.4);pk.box(METAL,3.8,.1,.1,0x2c343e,x+1.7,-1.1,s*3.4,0,0,.46*(x*10%2>1?1:-1));}}
  pk.box(METAL,.1,1.05,GW*2,0x7a8696,X1+.05,.55,0);for(let i=0;i<9;i++)add(new THREE.CircleGeometry(.7+i%3*.35,20).rotateX(-E),wet,P,24+i*4.4,.02,(i%2?1:-1)*(1+i%3));
  const lampA=lit(0xffb45a);for(let x=24;x<X1;x+=7.5)for(const s of[-1,1]){pk.box(METAL,.1,2.4,.1,0x3a434e,x,1.2,s*(GW+.12));box(P,lampA,.3,.1,.16,x,2.42,s*(GW+.02));}
  // the outside of the tower, looking back
  const con=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#1b2440';x.fillRect(0,0,256,256);for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i*5+j*3)%7<2?'#c99a5a':(i+j*3)%5?'#111830':'#4a6aa8';x.fillRect(6+i*32,6+j*32,20,18);}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,color:0xb0b0b0});})();box(P,con,.3,10.5,11.2,DE+.42,5.2,-7.1);box(P,con,.3,10.5,11.2,DE+.42,5.2,7.1);over.push([box(P,con,.3,6.7,3,DE+.42,7.1,0),DE+.4]);box(P,con,.6,26,26,DE-.1,-13.4,0);pk.box(METAL,.5,.24,26,brass,DE+.45,10.4,0);for(const s of[-1,1]){pk.box(METAL,.2,3.7,.22,brass,DE+.6,1.85,s*1.6);for(let i=0;i<3;i++)box(P,cue,.05,.08,8,DE+.6,5+i*1.6,s*7);}
  over.push([plate(P,4,1.1,25.2,4.4,0,-E,'ROOF ACCESS','Staff who fall will be billed.','#12100a','#ffd27a','#c8921c'),25.2]);{const g=new THREE.Group(),k=new Kit();P.add(g);for(const s of[-1,1])k.box(METAL,.14,5,.14,0x59636f,25.3,2.5,s*(GW+.1));k.box(METAL,.12,.14,GW*2+.3,0x59636f,25.3,5,0);k.build(g);over.push([g,25.3]);}
  over.push([plate(P,4,1.1,43.4,4.4,0,-E,'LIVE DECK IN STORMS','Rubber mats are provided.','#12100a','#ffd27a','#c8921c'),43.4]);{const g=new THREE.Group(),k=new Kit();P.add(g);for(const s of[-1,1])k.box(METAL,.14,5,.14,0x59636f,43.5,2.5,s*(GW+.1));k.box(METAL,.12,.14,GW*2+.3,0x59636f,43.5,5,0);k.build(g);over.push([g,43.5]);}
  // cover: air conditioners
  for(const[x,z,w,d]of[[26.8,1.5,1.5,1.5],[30.4,-1.7,1.6,1.4],[33.6,1.6,1.5,1.5],[37,-1.4,1.5,1.5],[40.2,1.3,1.4,1.5]]){block(x-w/2,x+w/2,z-d/2,z+d/2,1.7);pk.box(PAINT,w,1.55,d,0x8a94a0,x,.85,z);pk.box(METAL,w+.05,.08,d+.05,0x59636f,x,1.66,z);pk.add(DARK,CY,0x14181f,x,1.71,z,0,0,0,.5,.03,.5);for(let i=0;i<4;i++)pk.box(DARK,.02,.06,d-.3,0x2c343e,x-w/2-.01,.5+i*.25,z);}
  // the dishes
  const bowl=new THREE.LatheGeometry([[0,0],[.7,.08],[1.3,.32],[1.75,.72],[1.8,.74]].map(p=>new THREE.Vector2(...p)),26),bowlM=new THREE.MeshLambertMaterial({color:0xaab4c2,side:THREE.DoubleSide});
  const fan=(()=>{const p=[0,0,0],n=16,ix=[];for(let i=0;i<=n;i++){const a=(i/n*2-1)*DC;p.push(Math.sin(a)*DR,0,Math.cos(a)*DR);if(i)ix.push(0,i,i+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);return g;})();
  const dishes=DISH.map(([x,s,w,off])=>{const z=s*6.6,g=new THREE.Group(),k=new Kit();pk.box(METAL,.5,6,.5,0x2c343e,x,-1.5,z);pk.box(METAL,1.2,.2,3.2,0x39434f,x,-.4,s*5.6);pk.add(METAL,CY,0x59636f,x,1.5,z,0,0,0,.4,.5,.4);g.position.set(x,2.5,z);P.add(g);
    const b=add(bowl,bowlM,g);b.rotation.x=E;b.position.z=-.3;k.box(METAL,.5,.6,.6,0x39434f,0,-.2,-.6);for(const q of[-1,1])k.box(METAL,.05,.05,1.5,0x8a95a2,q*.55,0,.75,0,-q*.36,0);k.add(METAL,S,0x8a95a2,0,0,1.4,0,0,0,.14,.14,.2);k.build(g);const eye=add(S,lit(0xff2a1c),g,0,0,1.55);eye.scale.setScalar(.12);
    const m=glow(0xff3a24,.2),fl=add(fan,m,P,x,.05,s*(GW+.9)),up=add(fan,glow(0xff3a24,.1),P,x,1.1,s*(GW+.9));return{x,s,z:s*(GW+.9),w,off,g,m,fl,up,eye,a:0,on:true};});
  // the rails to run round
  for(const[x,a,b]of FENCE){const m=(a+b)/2,w=b-a;block(x-.2,x+.2,a,b,2);for(const y of[.35,.95,1.55,1.95])pk.box(METAL,.1,.1,w,0x8a95a2,x,y,m);for(let z=a+.2;z<b;z+=.9)pk.box(METAL,.12,2,.08,0x59636f,x,1,z);pk.box(DARK,.05,.5,1.6,0xc8921c,x-.09,1.2,m);}
  // lightning: it hits the wet steel on a steady beat, and the deck glows before it does. Rubber does not conduct
  const [SA,SB]=STORM,liveM=glow(0x7fd0ff,0),liveD=add(new THREE.PlaneGeometry(SB-SA,GW*2).rotateX(-E),liveM,P,(SA+SB)/2,.035,0),edgeB=glow(0x7fd0ff,.5);for(const x of[SA,SB])add(new THREE.PlaneGeometry(.1,GW*2).rotateX(-E),edgeB,P,x,.04,0);
  for(const[x,z]of MATS){pk.box(DARK,MW*2,.07,MD*2,0x101114,x,.035,z);for(let i=0;i<7;i++)pk.box(DARK,MW*2-.3,.03,.06,0x2a2d33,x,.08,z-MD+.35+i*.37);for(const q of[-1,1]){pk.box(PAINT,MW*2,.03,.12,0xffc21a,x,.085,z+q*(MD-.06));pk.box(PAINT,.12,.03,MD*2,0xffc21a,x+q*(MW-.06),.085,z);}}
  const boltAt=[[45.2,-2.2],[47.6,-2.4],[49.6,3],[51.8,1.6],[53.9,-2.6]],bolts=boltAt.map(([bx,bz])=>{const g=new THREE.Group(),lm=lit(0xe8f8ff);let x=0,z=0;for(let i=0;i<9;i++){const nx=i===8?0:Math.sin(i*7.3+bx)*.7,nz=i===8?0:Math.cos(i*4.7+bz)*.7,y=11-i*1.22,h=Math.hypot(nx-x,nz-z,1.22),q=box(g,lm,.09,h,.09,(x+nx)/2,y-.61,(z+nz)/2);q.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(x-nx,1.22,z-nz).normalize());x=nx;z=nz;}P.add(g);g.position.set(bx,0,bz);g.visible=false;return g;});
  const onMat=()=>MATS.some(([x,z])=>Math.abs(fox.x-x)<MW+.2&&Math.abs(fox.z-z)<MD+.2);
  // the mast, and something to hide behind on the way to it
  block(55.4,56.5,-1.1,1.1,1.7);pk.box(PAINT,1.1,1.6,2.2,0x39434f,55.95,.8,0);pk.box(METAL,1.16,.08,2.26,brass,55.95,1.66,0);
  for(const a of[-1,1])for(const b of[-1,1])pk.box(METAL,.14,15,.14,0xa03a30,61.6+a*.45,7.5,b*.7);for(let i=0;i<10;i++){pk.box(METAL,1.1,.08,.08,0xb8c0c8,61.6,1+i*1.45,(i%2?1:-1)*.7);pk.box(METAL,.08,.08,1.5,0xb8c0c8,61.6+(i%2?.45:-.45),1+i*1.45,0);}
  const red=lit(0xff3020);add(S,red,P,61.6,15.2,0).scale.setScalar(.28);plate(P,2.2,.6,60.95,3.2,0,-E,'TRANSMITTER','To every bedroom.','#1c0812','#ff9a7a');
  // rain, only where there is no roof
  const RN=170,rain=new THREE.InstancedMesh(new THREE.BoxGeometry(.018,.8,.018),glow(0xa8c8f0,.35),RN),rs=Array.from({length:RN},(_,i)=>[(i*7.31%26)-9,(i*3.77%13)-1,(i*5.13%16)-8,13+i%7]);rain.frustumCulled=false;P.add(rain);
  lk.build(W);pk.build(P);bk.build(B);
  /* ---- state ---- */
  let walkIn=false,pt=0,cp=0,outOpen=false,outK=0,inK=1,beam=0,bt=0,zapT=0,home=true;
  const put=(s,on)=>{const i=solids.indexOf(s);if(on&&i<0)solids.push(s);else if(!on&&i>=0)solids.splice(i,1);else return;resolid();};
  const nook=()=>NOOKS.some(([x,s])=>Math.abs(fox.x-x)<1.2&&fox.z*s>HW-2.25);
  const inside=()=>fox.x>DW+1&&fox.x<DE-1.1,zone=()=>fox.x<LIVE?'pre':fox.x<DW-.2?'hall':fox.x>DE+.3?'out':'';
  // is there something tall between a dish and him?
  const hidden=(x,z,X,Z)=>{for(const s of solids){if(s.thin||s.top<1.5||s.x0<DE+1)continue;let t0=0,t1=1;for(const[o,d,lo,hi]of[[x,X-x,s.x0,s.x1],[z,Z-z,s.z0,s.z1]]){if(Math.abs(d)<1e-9){if(o<lo||o>hi){t0=2;break;}}else{let m=(lo-o)/d,n=(hi-o)/d;if(m>n)[m,n]=[n,m];t0=Math.max(t0,m);t1=Math.min(t1,n);}}if(t0<=t1)return true;}return false;};
  function shut(){put(inS,true);put(outS,true);outOpen=false;}
  function reset(full){walkIn=false;liftK=liftTo=0;pt=0;beam=0;bt=0;zapT=0;home=true;for(const q of doors)q.k=0;if(full){cp=0;for(const q of dishes)q.on=true;}if(V.boss){cp=ROOMCP;shut();outK=0;return;}put(inS,false);outOpen=V.step>=2;outK=outOpen?1:0;put(outS,!outOpen);}
  function checkpoint(){if(V.boss)return;for(let i=CP.length-1;i>cp;i--)if(fox.x>CP[i][0]&&fox.grounded&&fox.y<.3&&(i<4||outOpen)){cp=i;return;}}
  const at=(q,i)=>{const u=(pt+i*BT)%(nb*BT);q.x=BARS[1]-u*BV;q.live=q.x>BARS[0];const n=(Math.floor((pt+i*BT)/(nb*BT))*nb+nb-i)%ORDER.length;q.z=LANE[ORDER[(n+ORDER.length)%ORDER.length]];}; // the ways through never jump more than one lane at a time
  const aim=(q,t)=>Math.atan2((q.x>35?4.6:5.6)*Math.sin((pt+t)*q.w+q.off),GW+.9);
  const lit_=(x,z,t)=>x>DE+1&&x<41.9&&dishes.some(q=>{const dx=x-q.x,dz=(z-q.z)*-q.s,d=Math.hypot(dx,dz);return q.on&&d<DR&&dz>0&&Math.abs(Math.atan2(dx,dz)-aim(q,t))<DC+.3/d&&!hidden(q.x,q.z,x,z);});
  function update(dt){const f=fox;pt+=dt;checkpoint();if(walkIn&&f.x>X0+2.7)walkIn=false;put(liftS,!walkIn&&!o.cine.on);if(outOpen)outK=Math.min(1,outK+dt/1.1);else outK=Math.max(0,outK-dt/.5);
    const hit=()=>f.inv<=0&&!o.away();
    for(const q of ticks){const a=TA*Math.sin(pt*q.w+q.off),p=q.s;q.a=a;q.z=Math.sin(a)*TL;q.y=PIV-Math.cos(a)*TL;q.s=Math.sign(a);if(p&&p!==q.s&&Math.abs(f.x-q.x)<9)sfx('whoosh',.5);if(Math.abs(f.x-q.x)<.62&&Math.abs(f.z-q.z)<TR+.25&&q.y-TR<f.y+1.4&&hit())hurt(q.x+(f.x<q.x?1:-1),f.z,'tick');}
    bars.forEach((q,i)=>{at(q,i);if(q.live&&Math.abs(f.x-q.x)<.36&&Math.abs(f.z-q.z)>SG-.28&&f.y<2&&hit())hurt(f.x+1,f.z,'bars');});
    // the dishes: how deep in a beam he is, for level4.js to make him sleepy
    beam=0;const storm=!V.boss;for(const q of dishes)q.a=aim(q,0);if(storm&&!o.away()&&lit_(f.x,f.z,0))beam=1;
    // lightning: the beat runs from before he steps out, so he can watch it first
    zapT=Math.max(0,zapT-dt);if(storm&&f.x>36&&f.x<SB+3&&!o.away()){const per=BP*(.6+.4*D.gap);if((bt+=dt)>=per){bt=0;zapT=.24;const near=f.x>SA-3;sfx('zap',near?.45:.2);if(near)o.fx({shake:.2});for(const[x,z]of boltAt)for(let i=0;i<5;i++)emit('elec',x,.2,z,(Math.random()-.5)*7,Math.random()*4,(Math.random()-.5)*7,.4,.1,9);
        if(f.x>SA&&f.x<SB&&!onMat()&&hit())hurt(f.x+.5,f.z,'bolt');}}else bt=0;
    // once the last switch is off and he is back in the room, both doors shut behind him
    if(V.boss&&inside()&&(outOpen||solids.indexOf(inS)<0)){shut();cp=ROOMCP;sfx('door');sfx('clang',.5);o.fx({shake:.2});}
    home=!V.boss||inside();
  }
  const v=new THREE.Vector3(),mt=new THREE.Matrix4();
  function draw(T,f){const c=camera.position,V_=V,inShut=V_.boss||fox.x>-11;W.visible=c.x<DW+2||!inShut;P.visible=c.x>DE-1||outK>0;B.visible=c.x>-40;const on=V_.song&&!V_.boss,warn=V_.warn;
    cue.color.setHex(V_.broken?0x241614:on?0xff2a1c:warn&&Math.sin(T*16)>0?0xff7a20:0xffdca0).multiplyScalar(on||warn?1:.8);
    {const d=Math.min(.1,Math.max(0,T-liftT));liftT=T;liftK+=Math.max(-d/1.5,Math.min(d/1.5,liftTo-liftK));carW.doors(liftK*liftK*(3-2*liftK));west.visible=liftK>0||o.cine.on;const beh=c.x<X0+1.1&&fox.x>X0+.2;back.visible=!beh||liftK>.02&&o.cine.on;}
    for(const[m,x]of over)m.visible=!(c.x<x+.6&&fox.x>x-.3||c.x>x-.6&&fox.x<x+.3); // whichever way he is looking
    inK+=((inShut?0:1)-inK)*.14;inD.position.y=inK*3.65;inD.visible=inK<.97||c.x>DW;if(inK>.5&&(c.x<DW+.6&&fox.x>DW-.3||c.x>DW-.6&&fox.x<DW+.3))inD.visible=false;outD.position.y=outK*3.65;outD.visible=!(outK>.5&&(c.x<DE+.6&&fox.x>DE-.3||c.x>DE-.6&&fox.x<DE+.3));outL.color.setHex(outOpen?0x30ff80:0xff4030);
    if(W.visible){for(const q of ticks){q.g.rotation.x=-(q.a||0);q.eye.color.setHex(Math.abs(fox.x-q.x)<3?0xff4030:0xffa040);q.sh.position.z=q.z;q.sh.material.opacity=.16+.3*Math.max(0,1-(q.y-1)/2);}
      for(const q of bars){q.g.visible=q.live;if(!q.live)continue;q.g.position.x=q.x;const e=[-HW,q.z-SG,q.z+SG,HW];[0,1].forEach(i=>{const a=e[i*2],b=e[i*2+1],w=b-a;for(const m of q.L[i]){m.visible=w>.1;m.position.z=(a+b)/2;}q.L[i][0].scale.z=Math.max(.01,w);q.L[i][1].scale.x=Math.max(.01,w);q.q[i].position.z=i?q.z+SG:q.z-SG;q.q[i].visible=w>.1;});}
      barM.opacity=.24+.06*Math.sin(T*9);
      for(const q of doors){const s=Math.abs(fox.x-q.x)<1.2&&fox.z*q.s>HW-1.95;q.k+=((s?1:0)-q.k)*.2;q.d.position.y=(1-q.k)*-2.7;q.d.visible=q.k>.02;}}
    if(P.visible){for(const q of dishes){const on=q.on&&!V_.boss;q.g.rotation.set(0,q.s<0?q.a:N-q.a,0);if(!q.on)q.g.rotation.x=.5;q.fl.rotation.y=q.up.rotation.y=q.s<0?q.a:N-q.a;q.fl.visible=q.up.visible=on;q.m.opacity=.2+.05*Math.sin(T*10);q.eye.visible=on;}
      {const per=BP*(.6+.4*D.gap),k=Math.max(0,1-(per-bt)/BD),on=!V_.boss;liveD.visible=on;liveM.opacity=zapT>0?.5:k*(.38+.14*Math.sin(T*(18+k*30)));edgeB.opacity=on?.3+.4*k:0;for(const g of bolts)g.visible=on&&zapT>0;}
      red.color.setHex(V_.boss?0x301010:Math.sin(T*3)>0?0xff3020:0x501410);
      rain.visible=c.x>DE-1;if(rain.visible){rs.forEach(([x,y,z,s],i)=>{mt.makeTranslation(DE+1.2+((x+c.x+400-DE)%26+26)%26,((y-T*s)%13+13)%13-1.5,z);rain.setMatrixAt(i,mt);});rain.instanceMatrix.needsUpdate=true;}}
    const[a,b]=lights;if(fox.x<DW-1){a.color.setHex(0xa8bcff);a.position.set(fox.x+5,5,-1.5);b.color.setHex(on?0xff5a40:0x7f96e0);b.position.set(fox.x-6,4.6,2);a.intensity=64*f;b.intensity=48*f;}else if(fox.x>DE+.8){scene.background.setHex(0x0a1330);scene.fog.color.setHex(0x0a1330);const k=zapT>0?2.4:1;a.color.setHex(0x9fc0ff);a.position.set(fox.x+4,6,-2);b.color.setHex(0xffa860);b.position.set(fox.x-6,4,3);a.intensity=80*k;b.intensity=46;}else o.home();
  }
  function goal(){const x=fox.x;
    if(V.boss)return zone()==='out'||fox.x>=DE-1.1?['back','Get back inside','The machine is in the middle of the room']:null;
    if(x<TICK[2][0]+.8)return['h1','Get past the inspectors','Wait for each arm to swing past'];
    if(x<BARS[0]-.6)return['h2','Employee scan ahead','Go through the green gap'];
    if(x<BARS[1]+.4)return['h3','Find the green gap','It moves over, one place at a time'];
    if(x<DW-.2)return['h4','Get to the control room','Two guards. They can\u2019t follow you into a booth'];
    if(x>DE+.3){if(x<41.5)return['r1','Stay out of the beams','Keep something between you and the dishes'];if(x<54.6)return['r2','Lightning is hitting the deck','When the deck glows, be on a rubber mat'];return['r3','Pull the last switch','At the foot of the mast'];}
    if(V.step===2)return['r0','Out through the open door','The last switch is on the roof'];
    return null;}
  reset(true);
  return{reset,update,draw,goal,CP,x0:X0,car:carW,lift(k){if(k!==liftTo)sfx('door',.7);liftTo=k;},get walkIn(){return walkIn;},set walkIn(q){walkIn=q;},wind:0,bar:-1,ticks,bars,dishes,MATS,get beat(){return bt;},DISH,NOOKS,nook,zone,shut,at,TICK,lit:lit_,get clock(){return pt;},get beam(){return beam;},get home(){return home;},get cp(){return cp;},set cp(q){cp=q;},get inOpen(){return true;},get outOpen(){return outOpen;},
    openOut(){if(outOpen)return;outOpen=true;put(outS,false);sfx('door');},prompt:()=>null,use:()=>false,
    hall:()=>fox.x<DW-1||fox.x>DE+1,top:()=>fox.x>DE+1?8.5:6,axis:()=>fox.x<DW-1||fox.x>DE+1?(V.boss?-E:E):undefined,flip:()=>V.boss&&fox.x>DE+1,
    noBear:(x,z)=>[...NOOKS,TAKEN].some(([a,s])=>Math.abs(x-a)<1.75&&z*s>HW-2.7),
    dorm:g=>g.i<3?fox.x<-23:g.i<5?fox.x>-10&&g.x<DW-1:!outOpen,
    blast(x,z){for(const q of dishes)if(q.on&&Math.hypot(q.x-x,q.z-z)<3.4){q.on=false;toast('Dish down');sfx('down');for(let i=0;i<20;i++)emit('elec',q.x,2.4,q.s*6.2,(Math.random()-.5)*6,Math.random()*4,(Math.random()-.5)*6,.6,.12,9);}},
    WHY:{signal:'You passed out',beam:'You passed out',bolt:'Lightning',tick:'An inspector got you',bars:'You failed the employee scan',blast:'That was your own grenade',burn:'You caught fire'}};
}
