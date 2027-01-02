// What stands along the walls of the Chapter 2 service corridor: lockers, closed office doors, a time clock, pajamas on hooks. Nothing here is a danger and only the lockers and the bench stick out.
import * as THREE from 'three';
import {PAINT,METAL,DARK} from './props.js';
const N=Math.PI,E=N/2,CY=new THREE.CylinderGeometry(1,1,1,16),S=new THREE.SphereGeometry(1,14,10);
const pic=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return new THREE.MeshBasicMaterial({map:t});};
const words=(x,t,X,Y,px,c,w)=>{x.fillStyle=c;x.textAlign='center';x.textBaseline='middle';x.font=`bold ${px}px sans-serif`;x.fillText(t,X,Y,w);};
// a frosted window with the light on behind it, and now and then the shape of somebody at a desk
const pane=(who)=>pic(192,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,who?'#9a7644':'#1b2a3a');g.addColorStop(1,who?'#5e4424':'#101a26');x.fillStyle=g;x.fillRect(0,0,w,h);if(who){x.filter='blur(5px)';x.fillStyle='#2a1c10';x.fillRect(0,196,w,60);x.beginPath();x.ellipse(92,178,40,26,-.15,0,7);x.fill();x.beginPath();x.ellipse(70,152,9,20,-.5,0,7);x.ellipse(104,150,9,20,.3,0,7);x.fill();x.beginPath();x.ellipse(140,196,46,20,0,0,7);x.fill();x.filter='none';}
  x.strokeStyle='rgba(255,255,255,.07)';for(let i=-h;i<w;i+=12){x.beginPath();x.moveTo(i,0);x.lineTo(i+h,h);x.stroke();}});
export function dressCorridor(W,k,HW,block){
  const face=(w,h,m,x,y,s,d=.02)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y,s*(HW-d));q.rotation.y=s<0?0:N;W.add(q);return q;};
  const box=(m,w,h,d,c,x,y,s,o)=>k.box(m,w,h,d,c,x,y,s*(HW-o)); // o: how far its middle is from the wall
  const asleep=pane(true),dark=pane(false);
  const door=(x,s,a,b,on)=>{box(PAINT,1.34,2.62,.1,0x232c37,x,1.31,s,.05);box(PAINT,1.1,2.46,.08,0x4a5a6a,x,1.23,s,.11);box(PAINT,.94,.9,.02,0x3f4d5b,x,.62,s,.16);face(.62,.84,on?asleep:dark,x,1.78,s,.16);for(const e of[-1,1])box(METAL,.04,.92,.03,0x8a95a2,x+e*.33,1.78,s,.165);for(const e of[-1,1])box(METAL,.7,.04,.03,0x8a95a2,x,1.78+e*.44,s,.165);
    box(METAL,.05,.05,.1,0xc4ced8,x+.43,1.12,s,.19);box(METAL,.16,.04,.04,0xc4ced8,x+.37,1.12,s,.24);
    face(1.16,.36,pic(384,120,(c,w,h)=>{c.fillStyle='#e2dcc8';c.fillRect(0,0,w,h);c.fillStyle='#c2281c';c.fillRect(0,0,w,8);words(c,a,w/2,b?46:64,44,'#1a222c',w-24);if(b)words(c,b,w/2,92,24,'#5a6470',w-24);}),x,2.86,s,.03);};
  door(-88.2,-1,'RECORDS','',false);door(-79,-1,'MORE RECORDS','Please take a nap.',true);door(-71,-1,'COMPLAINTS','Closed since we opened.',false);door(-63.2,-1,'IDEAS','By appointment.',true);door(-56,1,'LOST SOCKS','Left feet only.',false);door(-64.4,1,'QUIET ROOM','The other quiet room.',true);door(-49.8,-1,'EXIT','Not an exit.',false);door(-31.6,1,'STAIRS','To more corridor.',false);
  // lockers, one of them not quite shut, slippers underneath
  const lockers=(x0,n,s)=>{const w=.46,L=n*w,m=x0+L/2;block(x0,x0+L,s<0?-HW:HW-.46,s<0?-HW+.46:HW,2.05);box(PAINT,L,.14,.4,0x1c232c,m,.07,s,.2);for(let i=0;i<n;i++){const x=x0+(i+.5)*w;box(PAINT,w-.02,1.86,.42,[0x53697c,0x4b6072,0x53697c][i%3],x,1.07,s,.21);for(let j=0;j<3;j++)box(DARK,.22,.02,.01,0x0e141b,x,1.78-j*.06,s,.425);box(METAL,.03,.14,.03,0xb8c2cc,x+.15,1.1,s,.43);box(PAINT,.18,.07,.01,0xe2dcc8,x,1.58,s,.424);}
    box(METAL,L+.04,.05,.48,0x303944,m,2.03,s,.23);for(let i=1;i<n;i+=2)for(const e of[-.07,.07])k.add(DARK,S,[0xc88a9a,0x7fa0c8,0xc9b27a][i%3],x0+(i+.5)*w+e,.05,s*(HW-.56),0,0,0,.055,.05,.12);};
  lockers(-79.3,5,1);lockers(-61.7,5,1);
  // the time clock: everybody clocks in, nobody clocks out
  box(PAINT,.56,.74,.2,0x39434f,-86.6,1.62,1,.1);k.add(METAL,CY,0xe8ecf0,-86.6,1.76,HW-.21,E,0,0,.19,.03,.19);box(DARK,.02,.14,.01,0x14181e,-86.6,1.82,1,.235);box(DARK,.09,.02,.01,0x14181e,-86.64,1.76,1,.235);box(DARK,.3,.03,.02,0x0a0d12,-86.6,1.42,1,.21);
  const rack=pic(256,300,(x,w,h)=>{x.fillStyle='#39434f';x.fillRect(0,0,w,h);for(const[i,t]of[[0,'IN'],[1,'OUT']]){words(x,t,64+i*128,22,24,'#e2dcc8',100);for(let j=0;j<8;j++){x.fillStyle='#171d25';x.fillRect(12+i*126,44+j*31,106,25);if(!i){x.fillStyle=j%3?'#e2dcc8':'#d9c79a';x.fillRect(18,36+j*31,94,22);x.fillStyle='#8a3a30';x.fillRect(26,44+j*31,40,3);x.fillStyle='#555';x.fillRect(26,50+j*31,64,2);}}}});
  box(PAINT,.9,1.04,.05,0x2c343e,-85.7,1.62,1,.025);face(.84,.98,rack,-85.7,1.62,1,.056);
  // pajamas on hooks, and a cap
  const robes=(x0,n,s)=>{const m=x0+(n-1)*.28;box(PAINT,n*.56+.1,.12,.05,0x6a4a30,m,1.9,s,.025);for(let i=0;i<n;i++){const x=x0+i*.56,c=[0x86a8d0,0xc894a4,0x93b89c,0xd0c08a][i%4];box(METAL,.03,.03,.14,0xb8c2cc,x,1.88,s,.1);if(i===n-1){k.add(DARK,new THREE.ConeGeometry(.13,.42,14),c,x,1.68,s*(HW-.13),N,0,.12);k.add(DARK,S,0xe8e4da,x-.03,1.46,s*(HW-.13),0,0,0,.05,.05,.05);continue;}
      k.add(DARK,new THREE.CylinderGeometry(.11,.24,1.02,14),c,x,1.32,s*(HW-.13),0,0,0,1,1,.5);for(const e of[-1,1])k.add(DARK,new THREE.CylinderGeometry(.05,.075,.62,10),c,x+e*.18,1.42,s*(HW-.13),0,0,e*.16,1,1,.8);k.add(DARK,S,c,x,1.84,s*(HW-.13),0,0,0,.14,.06,.08);for(let j=0;j<3;j++)k.add(METAL,S,0xe8ecf0,x,1.66-j*.2,s*(HW-.245),0,0,0,.018,.018,.018);box(DARK,.3,.05,.2,0xe8e4da,x,.85,s,.13);}};
  robes(-67.6,4,-1);robes(-52.4,4,1);
  // a bench nobody gets up from
  block(-75.6,-73.9,HW-.5,HW,.5);for(const x of[-75.4,-74.1])box(METAL,.06,.44,.36,0x59636f,x,.22,1,.25);for(let i=0;i<3;i++)box(PAINT,1.7,.05,.13,0x7a5636,-74.75,.47,1,.1+i*.15);
  k.add(DARK,S,0xe2dcc8,-75.15,.56,HW-.26,0,.3,0,.26,.08,.17);
}
