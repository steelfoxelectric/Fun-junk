// The secret way up: a loose NOODLES sign that a grenade knocks down into a bridge, two rooftops, and Volt watching from a ledge.
import * as THREE from 'three';
const HX=-3.05,HY=2.1,HZ=9.9,LEN=5.6,W=1.8;               // sign hinge, length and width
const LEDGE={x:17.6,y:5.6,z:10.9},GIFT={x:12.4,y:4.7,z:10.4};
export function initRoof({scene,solids,solid,bx,mat,neonMat,signs,sign,emit,sfx,toast,getFox,nadeGeo,nadeM,quake,onGift}){
  const wall=mat(0x2b2f38),dark=mat(0x181b22),pink=neonMat(0xff2fa8,1.7),cyan=neonMat(0x19e0ff,1.7),warm=neonMat(0xffa040,1.1);
  // skip under the sign, noodle bar, second roof
  // `flat` things are stand-ins: alley.js hides them and draws the real thing
  const flat=o=>{o.userData.flat=1;return o;};flat(solid(-5.75,9.9,4.4,1.8,1,mat(0x3a4636)));flat(solid(1,10.6,8,3.2,3.2,wall));flat(solid(10.4,10.6,6,3.2,3.9,wall));
  bx(8.1,.1,.1,pink,1,3.12,8.98);bx(6.1,.1,.1,cyan,10.4,3.82,8.98);
  flat(bx(5,1.1,.06,warm,1.4,1.7,8.98));
  flat(bx(5.6,.08,.9,mat(0x7a2140),1.4,2.55,8.6)).rotation.x=.25;flat(bx(5.4,.1,.5,mat(0x5b4630),1.4,1.05,8.78));
  sign('NOODLE BAR','#ff8a3d',3.6,.55,1.4,2.86,8.95,Math.PI);
  // second roof is a toy repair shop: shutter, sign and two vending machines
  const many=(m,L)=>{const q=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),m,L.length),M=new THREE.Matrix4();L.forEach(([w,h,d,x,y,z],i)=>q.setMatrixAt(i,M.makeScale(w,h,d).setPosition(x,y,z)));scene.add(q);return q;}; // drawn in one go, easier on phones
  flat(many(mat(0x3a4250),[...Array(9)].map((_,i)=>[2.5,.2,.05,9.1,.3+i*.26,8.97])));const snacks=[];flat(many(dark,[...Array(6)].map((_,i)=>[.07,1.1,.1,-1.1+i,1.7,8.96])));flat(bx(2.7,.1,.12,dark,9.1,2.62,8.96));sign('HUGBOT REPAIR','#19e0ff',3.6,.55,9.4,3.1,8.95,Math.PI);
  [[11.3,cyan,0x14506a],[12.5,pink,0x6a1444]].forEach(([vx,n,c])=>{bx(1,2.1,.12,mat(c),vx,1.05,8.95);bx(.1,1.7,.04,n,vx-.38,1.15,8.88);for(let r=0;r<4;r++)for(let k=0;k<3;k++)snacks.push([.13,.2,.04,vx-.16+k*.22,.7+r*.34,8.88]);bx(.6,.12,.04,dark,vx+.05,.32,8.88);});many(warm,snacks);
  // posters on the wall behind the start
  const poster=(z,bg,f)=>{const c=document.createElement('canvas');c.width=256;c.height=352;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,256,352);x.textAlign='center';f(x);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshBasicMaterial({map:t});m.color.setScalar(.62);const o=new THREE.Mesh(new THREE.PlaneGeometry(1.6,2.2),m);o.position.set(-20.02,2.75,z);o.rotation.y=Math.PI/2;scene.add(o);};
  poster(4.4,'#d9c9a0',x=>{x.fillStyle='#b3201c';x.fillRect(0,0,256,62);x.fillStyle='#fff';x.font='900 40px sans-serif';x.fillText('RECALL',128,46);x.fillStyle='#7a4c2e';for(const[a,b,r]of[[76,112,26],[180,112,26],[128,164,68]]){x.beginPath();x.arc(a,b,r,0,7);x.fill();}
    x.fillStyle='#d0a878';x.beginPath();x.ellipse(128,190,30,22,0,0,7);x.fill();x.fillStyle='#1a1210';x.beginPath();x.arc(128,180,9,0,7);x.arc(102,150,9,0,7);x.fill();x.fillStyle='#ff3020';x.beginPath();x.arc(154,150,12,0,7);x.fill();x.fillStyle='#1a1210';x.font='900 30px sans-serif';x.fillText('HUGBOT 3000',128,272);x.font='700 23px sans-serif';x.fillText('DO NOT HUG BACK',128,310);});
  poster(2.2,'#3a2466',x=>{x.fillStyle='#ffb020';x.font='900 38px sans-serif';x.fillText('LOST',128,50);x.beginPath();x.ellipse(128,172,46,62,0,0,7);x.fill();x.strokeStyle='#a8620c';x.lineWidth=4;for(let i=-3;i<4;i++){x.beginPath();x.moveTo(128+i*24-34,235);x.lineTo(128+i*24+34,110);x.stroke();}
    x.fillStyle='#38b04a';for(let i=-2;i<3;i++){x.beginPath();x.moveTo(128-12+i*6,116);x.lineTo(128+i*24,66);x.lineTo(128+12+i*6,116);x.fill();}x.fillStyle='#ffe9c0';x.font='700 24px sans-serif';x.fillText('1 PINEAPPLE',128,282);x.fillText('(MAY EXPLODE)',128,314);});
  bx(1.8,.12,1.4,mat(0x2c3038),LEDGE.x,LEDGE.y-.06,LEDGE.z);
  bx(.05,2.1,1.25,neonMat(0x2a7fc0,.75),19.72,LEDGE.y+1.05,LEDGE.z-.1);bx(.05,.08,1.4,cyan,LEDGE.x-.92,LEDGE.y-.06,LEDGE.z); // lit doorway behind her
  // the sign stands on its hinge; after it falls it is a plank from the catwalk to the noodle bar
  const c=document.createElement('canvas');c.width=192;c.height=600;const x=c.getContext('2d');x.fillStyle='#12060f';x.fillRect(0,0,192,600);x.strokeStyle='#ff2fa8';x.lineWidth=8;x.strokeRect(10,10,172,580);
  x.font='bold 74px sans-serif';x.textAlign='center';x.textBaseline='middle';x.shadowColor=x.fillStyle='#ff9a4d';x.shadowBlur=14;[...'NOODLES'].forEach((l,i)=>x.fillText(l,96,62+i*79.5));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const face=new THREE.MeshBasicMaterial({map:t,toneMapped:false});signs.push(face);
  const sg=new THREE.Group();sg.position.set(HX,HY,HZ);scene.add(sg);bx(.16,LEN,W,dark,.09,LEN/2,0,sg);
  for(const s of[-1,1]){const f=new THREE.Mesh(new THREE.PlaneGeometry(W-.06,LEN-.06),face);f.position.set(s<0?-.005:.185,LEN/2,0);f.rotation.y=s*Math.PI/2;sg.add(f);bx(.1,LEN,.1,mat(0x2c3038),-.08,LEN/2,s*.7,sg);}
  const legs=new THREE.Group();scene.add(legs);for(const px of[-7.6,-5.75,-3.9])for(const s of[-1,1])bx(.1,1.15,.1,dark,px,1.5,HZ+s*.7,legs).rotation.z=s*.35; // the bent frame that holds it up
  const plank={x0:-8.7,x1:-3,z0:HZ-W/2,z1:HZ+W/2,top:HY};
  const gift=new THREE.Group();scene.add(gift);for(let i=0;i<3;i++){const m=new THREE.Mesh(nadeGeo,nadeM);m.scale.set(1.3,1.7,1.3);m.position.set(Math.cos(i*2.1)*.3,0,Math.sin(i*2.1)*.3);gift.add(m);}
  let up=true,a=0,va=0,spark=2,told=false,V=null,seen=0,gone=false,took=false;
  const R={get up(){return up;},get down(){return solids.includes(plank);},get gone(){return gone;},get volt(){return V;},HX,HZ,GIFT,
    reset(){up=true;a=va=0;told=gone=took=false;seen=0;sg.rotation.z=0;legs.visible=false;gift.visible=false;const i=solids.indexOf(plank);if(i>=0)solids.splice(i,1);},
    hit(px,pz){if(up&&Math.hypot(px-HX+.6,pz-HZ)<3.7){up=false;va=.5;sfx('creak');toast('Timber!');}},
    update(dt,time){const fox=getFox();
      if(up){if((spark-=dt)<0){spark=.5+Math.random()*1.6;for(let i=0;i<6;i++)emit('elec',HX,HY+.1,HZ+(Math.random()-.5)*1.6,-Math.random()*3,Math.random()*2.5,(Math.random()-.5)*2,.4,.09,9);}
        if(!told&&Math.hypot(fox.x+6,fox.z-HZ)<5.5){told=true;toast('That sign is hanging on by one bolt\u2026');}}
      else if(a<Math.PI/2||va){va+=5.2*Math.max(.12,Math.sin(a))*dt;a+=va*dt;
        if(a>=Math.PI/2){a=Math.PI/2;if(R.down)va=Math.abs(va)>.25?-va*.22:0;else{va*=-.22;solids.push(plank);legs.visible=true;sfx('thud');sfx('clang');quake(.6);
          if(fox.x>plank.x0-.38&&fox.x<plank.x1+.38&&fox.z>plank.z0-.38&&fox.z<plank.z1+.38&&fox.y<HY){fox.y=HY;fox.vy=4;fox.grounded=false;}
          for(let i=0;i<16;i++)emit('smoke',-8.4+Math.random()*5.2,HY,HZ+(Math.random()-.5)*2,(Math.random()-.5)*2,.6+Math.random(),(Math.random()-.5)*2,.9,.35);}}
        sg.rotation.z=a;}
      if(gift.visible){gift.rotation.y+=dt*2;gift.position.set(GIFT.x,GIFT.y+Math.sin(time*3)*.1,GIFT.z);if(!took&&Math.hypot(fox.x-GIFT.x,fox.z-GIFT.z)<1.2&&fox.y>3){took=true;gift.visible=false;onGift();}}
      const d=Math.hypot(fox.x-LEDGE.x,fox.y-LEDGE.y,fox.z-LEDGE.z);
      if(!gone&&d<8.6){gone=true;seen=.55;sfx('zap');gift.visible=true;toast('Who was that? She left you something');}
      seen=Math.max(0,seen-dt);
      if(V){const show=d<27&&(!gone||seen>0);V.root.visible=show;if(show){const w=Math.atan2(fox.x-LEDGE.x,fox.z-LEDGE.z);
          V.root.rotation.y=w+.45;V.parts.head.rotation.set(.22+Math.sin(time*.9)*.03,-.45+Math.sin(time*.6)*.05,0);V.parts.tail.rotation.set(Math.sin(time*1.1)*.06,Math.sin(time*1.4)*.16,0);
          V.parts.armL.rotation.z=-.05;V.parts.armR.rotation.z=.05;V.parts.body.scale.y=1+Math.sin(time*1.8)*.006;
          if(gone){const k=seen/.55,j=Math.sin(seen*90)>0?1:.55;V.root.scale.set(k*j+.02,2-k,k*j+.02);if(Math.random()<dt*70)emit('elec',LEDGE.x+(Math.random()-.5),LEDGE.y+Math.random()*1.6,LEDGE.z+(Math.random()-.5),0,2,0,.35,.13);}else V.root.scale.setScalar(1);V.update();}}
    },
    // her model is big, so it loads on its own while the title is up; the level plays fine without it
    load(renderer){import('./cast.js').then(m=>m.makeVolt(renderer)).then(v=>{v.root.position.set(LEDGE.x,LEDGE.y,LEDGE.z);v.root.traverse(o=>o.layers.set(1));v.root.visible=false;scene.add(v.root);V=v;}).catch(()=>{});}
  };return R;}
